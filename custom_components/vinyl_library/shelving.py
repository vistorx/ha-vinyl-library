"""Shelving modes: turn a Collection into ordered, labelled sections."""

from __future__ import annotations

from typing import Any

from .models import Record

MODES = ("artist", "genre", "style", "year")
UNKNOWN = "Unknown"


def _sort_name(name: str) -> str:
    folded = name.casefold()
    return folded[4:] if folded.startswith("the ") else folded


def _label(record: Record, mode: str) -> str:
    if mode == "artist":
        letter = _sort_name(record.artist)[:1].upper()
        return letter if letter.isalpha() else "#"
    if mode == "genre":
        return record.genres[0] if record.genres else UNKNOWN
    if mode == "style":
        return (record.styles or record.genres or (UNKNOWN,))[0]
    return f"{record.year // 10 * 10}s" if record.year else UNKNOWN


def _order(record: Record, mode: str) -> tuple:
    label = _label(record, mode)
    within = (_sort_name(record.artist), record.year, record.title.casefold())
    if mode == "year":
        return (record.year or 9999, _sort_name(record.artist), record.title.casefold())
    return (label == UNKNOWN, label.casefold(), *within)


def shelve(records: list[Record], mode: str) -> dict[str, Any]:
    """Sections in storage order, each Record carrying its rank (N of M)."""
    ordered = sorted(records, key=lambda record: _order(record, mode))
    total = len(ordered)
    sections: list[dict[str, Any]] = []
    for rank, record in enumerate(ordered, start=1):
        label = _label(record, mode)
        if not sections or sections[-1]["label"] != label:
            sections.append({"label": label, "count": 0, "first_rank": rank, "records": []})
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
