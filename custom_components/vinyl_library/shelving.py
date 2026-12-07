"""Shelving modes: turn a Collection into ordered, labelled sections."""

from __future__ import annotations

from collections import Counter
from typing import Any

from .models import Record

MODES = ("artist", "genre", "style", "year")
UNKNOWN = "Unknown"
OTHER = "Other"
SEPARATOR = " › "

# A genre holding more than this share of the library is split into its styles,
# so that a huge shelf still gets sections to sample from.
SPLIT_SHARE = 0.30
# Below this many Records a genre is not worth splitting.
MIN_SPLIT_SIZE = 5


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
        if genre != UNKNOWN and count >= MIN_SPLIT_SIZE and count > SPLIT_SHARE * len(records)
    )


def _group(record: Record, mode: str) -> str:
    """The top-level label, which sub-sections of a split genre share."""
    return _genre_of(record) if mode == "genre" else _label(record, mode, frozenset())


def _label(record: Record, mode: str, heavy: frozenset[str]) -> str:
    if mode == "artist":
        letter = _sort_name(record.artist)[:1].upper()
        return letter if letter.isalpha() else "#"
    if mode == "genre":
        genre = _genre_of(record)
        if genre in heavy:
            return f"{genre}{SEPARATOR}{record.styles[0] if record.styles else OTHER}"
        return genre
    if mode == "style":
        return (record.styles or record.genres or (UNKNOWN,))[0]
    return f"{record.year // 10 * 10}s" if record.year else UNKNOWN


def _order(record: Record, mode: str, heavy: frozenset[str]) -> tuple:
    if mode == "year":
        return (record.year or 9999, _sort_name(record.artist), record.title.casefold())
    label = _label(record, mode, heavy)
    within = (_sort_name(record.artist), record.year, record.title.casefold())
    if mode == "genre":
        group = _genre_of(record)
        sub = label.removeprefix(f"{group}{SEPARATOR}") if label != group else ""
        # Unknown last, then genre; inside a split genre the styles, "Other" last.
        return (group == UNKNOWN, group.casefold(), sub == OTHER, sub.casefold(), *within)
    return (label == UNKNOWN, label.casefold(), *within)


def shelve(records: list[Record], mode: str) -> dict[str, Any]:
    """Sections in storage order, each Record carrying its rank (N of M)."""
    heavy = heavy_genres(records) if mode == "genre" else frozenset()
    ordered = sorted(records, key=lambda record: _order(record, mode, heavy))
    total = len(ordered)
    sections: list[dict[str, Any]] = []
    for rank, record in enumerate(ordered, start=1):
        label = _label(record, mode, heavy)
        if not sections or sections[-1]["label"] != label:
            sections.append(
                {
                    "label": label,
                    "group": _group(record, mode),
                    "count": 0,
                    "first_rank": rank,
                    "records": [],
                }
            )
        section = sections[-1]
        section["count"] += 1
        section["last_rank"] = rank
        section["records"].append(
            {
                "key": record.key,
                "title": record.title,
                "artist": record.artist,
                "rank": rank,
                "of": total,
            }
        )
    return {"mode": mode, "total": total, "sections": sections}
