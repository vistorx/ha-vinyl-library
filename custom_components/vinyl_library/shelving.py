"""Shelving modes: turn a Collection into ordered, labelled sections."""

from __future__ import annotations

from collections import Counter
from typing import Any

from .families import FAMILIES, family_of, label_of, shelf_order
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


def _sort_name(name: str) -> str:
    folded = name.casefold()
    return folded[4:] if folded.startswith("the ") else folded


def _genre_of(record: Record) -> str:
    return record.genres[0] if record.genres else UNKNOWN


def heavy_genres(records: list[Record]) -> frozenset[str]:
    """Genres too big to be one section: over 30 % of the library (and big enough to split)."""
    counts = Counter(_genre_of(record) for record in records)
    return frozenset(
        genre
        for genre, count in counts.items()
        if genre != UNKNOWN and count >= MIN_SECTION_SIZE and count > SPLIT_SHARE * len(records)
    )


def _other(language: str) -> str:
    return OTHER_NAMES.get(language.split("-")[0], OTHER_NAMES["en"])


def _split_by_families(genre: str, records: list[Record], language: str) -> dict[str, tuple]:
    """record key -> (position, label) when the genre has families that actually separate it."""
    chosen = {r.key: family_of(genre, r.styles) for r in records}
    sizes = Counter(f.key for f in chosen.values() if f is not None)
    big = {key for key, size in sizes.items() if size >= MIN_SECTION_SIZE}
    if len(big) < 2:
        return {}
    other = f"{display_genre(genre, language)}{SEPARATOR}{_other(language)}"
    plan: dict[str, tuple] = {}
    for record in records:
        family = chosen[record.key]
        if family is not None and family.key in big:
            plan[record.key] = (shelf_order(genre, family), label_of(family, language))
        else:
            plan[record.key] = (len(FAMILIES[genre][1]), other)
    return plan


def _split_by_styles(genre: str, records: list[Record], language: str) -> dict[str, tuple]:
    """Main styles become sections; small ones are merged, and the section count is capped."""
    sizes = Counter(r.styles[0] for r in records if r.styles)
    ranked = [s for s, n in sizes.most_common() if n >= MIN_SECTION_SIZE]
    kept = sorted(ranked[: MAX_SECTIONS_PER_GENRE - 1], key=str.casefold)
    # A style that is not an own section, and a Record with no style, go to "other".
    # An untouched "other" (no leftover) simply does not appear.
    leftover = [r for r in records if not r.styles or r.styles[0] not in kept]
    if len(kept) + (1 if leftover else 0) < 2:
        return {}
    other = f"{genre}{SEPARATOR}{_other(language)}"
    plan: dict[str, tuple] = {}
    for record in records:
        style = record.styles[0] if record.styles else None
        if style in kept:
            plan[record.key] = (kept.index(style), f"{genre}{SEPARATOR}{style}")
        else:
            plan[record.key] = (len(kept), other)
    return plan


def _genre_plan(records: list[Record], language: str) -> dict[str, tuple]:
    """For every Record of a heavy genre that is cut: its position and section label."""
    plan: dict[str, tuple] = {}
    for genre in heavy_genres(records):
        members = [r for r in records if _genre_of(r) == genre]
        cut = (
            _split_by_families(genre, members, language)
            if genre in FAMILIES
            else _split_by_styles(genre, members, language)
        )
        plan.update(cut)
    return plan


def _label(record: Record, mode: str, plan: dict[str, tuple], language: str = "en") -> str:
    if mode == "artist":
        letter = _sort_name(record.artist)[:1].upper()
        return letter if letter.isalpha() else "#"
    if mode == "genre":
        if record.key in plan:
            return plan[record.key][1]
        return display_genre(_genre_of(record), language)
    if mode == "style":
        return (record.styles or record.genres or (UNKNOWN,))[0]
    return f"{record.year // 10 * 10}s" if record.year else UNKNOWN


def _order(record: Record, mode: str, plan: dict[str, tuple], language: str) -> tuple:
    if mode == "year":
        return (record.year or 9999, _sort_name(record.artist), record.title.casefold())
    within = (_sort_name(record.artist), record.year, record.title.casefold())
    if mode == "genre":
        genre = _genre_of(record)
        position = plan[record.key][0] if record.key in plan else -1
        last = genre == UNKNOWN or is_shown_last(genre)
        return (last, genre == UNKNOWN, genre.casefold(), position, *within)
    label = _label(record, mode, plan, language)
    return (label == UNKNOWN, label.casefold(), *within)


def shelve(records: list[Record], mode: str, language: str = "en") -> dict[str, Any]:
    """Sections in storage order, each Record carrying its rank (N of M)."""
    plan = _genre_plan(records, language) if mode == "genre" else {}
    ordered = sorted(records, key=lambda record: _order(record, mode, plan, language))
    total = len(ordered)
    sections: list[dict[str, Any]] = []
    for rank, record in enumerate(ordered, start=1):
        label = _label(record, mode, plan, language)
        if not sections or sections[-1]["label"] != label:
            group = display_genre(_genre_of(record), language) if mode == "genre" else label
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
