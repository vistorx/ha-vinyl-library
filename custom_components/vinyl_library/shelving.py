"""Shelving modes: turn a Collection into ordered, labelled sections."""

from __future__ import annotations

from collections import Counter
from typing import Any

from .families import FamilyConfig, classify, default_config
from .genres import display_genre, is_shown_last
from .models import Record

MODES = ("artist", "genre", "style", "year")
UNKNOWN = "Unknown"
OTHER_NAMES = {"en": "Other", "fr": "Autre"}
SEPARATOR = " › "

# A genre holding more than this share of the library is split, so that a huge shelf still gets
# sections to sample from.
SPLIT_SHARE = 0.30
# Below this many Records a genre is not worth splitting, and a section smaller than this is merged.
MIN_SECTION_SIZE = 5
# A genre is never cut into more sections than this, the "other" section included.
MAX_SECTIONS_PER_GENRE = 6

# What the genre mode decided for a Record: (tier, position, label, group).
# Tier 0 sections (families that cross genres) come first; tier 1 follow the genres.
Plan = dict[str, tuple[int, int, str, str]]


def _sort_name(name: str) -> str:
    folded = name.casefold()
    return folded[4:] if folded.startswith("the ") else folded


def _genre_of(record: Record) -> str:
    return record.genres[0] if record.genres else UNKNOWN


def heavy_genres(records: list[Record], total: int | None = None) -> frozenset[str]:
    """Genres too big to be one section: over 30 % of the library (and big enough to split)."""
    total = total if total is not None else len(records)
    counts = Counter(_genre_of(record) for record in records)
    return frozenset(
        genre
        for genre, count in counts.items()
        if genre != UNKNOWN and count >= MIN_SECTION_SIZE and count > SPLIT_SHARE * total
    )


def _other(language: str) -> str:
    return OTHER_NAMES.get(language.split("-")[0], OTHER_NAMES["en"])


def _applies(config: FamilyConfig, genre: str) -> bool:
    return any(f.enabled and (not f.genres or genre in f.genres) for f in config.families)


def _split_by_families(
    genre: str, records: list[Record], config: FamilyConfig, language: str
) -> Plan:
    """Cut one heavy genre into the families that really separate it."""
    first_position: dict[str, int] = {}
    for position, family in enumerate(config.families):
        first_position.setdefault(family.label(language), position)
    chosen = {r.key: classify(r, config) for r in records}
    sizes = Counter(f.label(language) for f in chosen.values() if f is not None)
    big = {label for label, size in sizes.items() if size >= MIN_SECTION_SIZE}
    if len(big) < 2:
        return {}
    shown = display_genre(genre, language)
    other = f"{shown}{SEPARATOR}{_other(language)}"
    plan: Plan = {}
    for record in records:
        family = chosen[record.key]
        if family is not None and family.label(language) in big:
            plan[record.key] = (
                1,
                first_position[family.label(language)],
                family.label(language),
                shown,
            )
        else:
            plan[record.key] = (1, len(config.families), other, shown)
    return plan


def _split_by_styles(genre: str, records: list[Record], language: str) -> Plan:
    """Main styles become sections; small ones are merged, and the section count is capped."""
    sizes = Counter(r.styles[0] for r in records if r.styles)
    ranked = [s for s, n in sizes.most_common() if n >= MIN_SECTION_SIZE]
    kept = sorted(ranked[: MAX_SECTIONS_PER_GENRE - 1], key=str.casefold)
    leftover = [r for r in records if not r.styles or r.styles[0] not in kept]
    if len(kept) + (1 if leftover else 0) < 2:
        return {}
    shown = display_genre(genre, language)
    other = f"{shown}{SEPARATOR}{_other(language)}"
    plan: Plan = {}
    for record in records:
        style = record.styles[0] if record.styles else None
        if style in kept:
            plan[record.key] = (1, kept.index(style), f"{shown}{SEPARATOR}{style}", shown)
        else:
            plan[record.key] = (1, len(kept), other, shown)
    return plan


def _genre_plan(records: list[Record], language: str, config: FamilyConfig) -> Plan:
    """Families first, then the biggest genres no family covers are cut by style."""
    plan: Plan = {}
    total = len(records)
    covered: set[str] = set()
    if config.heavy_only:
        for genre in heavy_genres(records):
            if _applies(config, genre):
                covered.add(genre)
                members = [r for r in records if _genre_of(r) == genre]
                plan.update(_split_by_families(genre, members, config, language))
    else:
        order = {f.id: i for i, f in enumerate(config.families)}
        for record in records:
            family = classify(record, config)
            if family is not None:
                label = family.label(language)
                plan[record.key] = (0, order[family.id], label, label)
    remaining = [r for r in records if r.key not in plan]
    for genre in heavy_genres(remaining, total) - covered:
        members = [r for r in remaining if _genre_of(r) == genre]
        plan.update(_split_by_styles(genre, members, language))
    return plan


def _label(record: Record, mode: str, plan: Plan, language: str = "en") -> str:
    if mode == "artist":
        letter = _sort_name(record.artist)[:1].upper()
        return letter if letter.isalpha() else "#"
    if mode == "genre":
        if record.key in plan:
            return plan[record.key][2]
        return display_genre(_genre_of(record), language)
    if mode == "style":
        return (record.styles or record.genres or (UNKNOWN,))[0]
    return f"{record.year // 10 * 10}s" if record.year else UNKNOWN


def _order(record: Record, mode: str, plan: Plan, language: str) -> tuple:
    if mode == "year":
        return (record.year or 9999, _sort_name(record.artist), record.title.casefold())
    within = (_sort_name(record.artist), record.year, record.title.casefold())
    if mode == "genre":
        genre = _genre_of(record)
        tier, position = (
            (plan[record.key][0], plan[record.key][1]) if record.key in plan else (1, -1)
        )
        if tier == 0:
            return (0, False, False, "", position, *within)
        last = genre == UNKNOWN or is_shown_last(genre)
        return (1, last, genre == UNKNOWN, genre.casefold(), position, *within)
    label = _label(record, mode, plan, language)
    return (label == UNKNOWN, label.casefold(), *within)


def shelve(
    records: list[Record],
    mode: str,
    language: str = "en",
    config: FamilyConfig | None = None,
) -> dict[str, Any]:
    """Sections in storage order, each Record carrying its rank (N of M)."""
    plan = _genre_plan(records, language, config or default_config()) if mode == "genre" else {}
    ordered = sorted(records, key=lambda record: _order(record, mode, plan, language))
    total = len(ordered)
    sections: list[dict[str, Any]] = []
    for rank, record in enumerate(ordered, start=1):
        label = _label(record, mode, plan, language)
        if not sections or sections[-1]["label"] != label:
            if mode == "genre":
                group = (
                    plan[record.key][3]
                    if record.key in plan
                    else display_genre(_genre_of(record), language)
                )
            else:
                group = label
            sections.append(
                {"label": label, "group": group, "count": 0, "first_rank": rank, "records": []}
            )
        section = sections[-1]
        section["count"] += 1
        section["last_rank"] = rank
        section["records"].append(
            {
                "key": record.key,
                "account_id": record.account_id,
                "title": record.title,
                "artist": record.artist,
                "rank": rank,
                "of": total,
            }
        )
    return {"mode": mode, "total": total, "sections": sections}
