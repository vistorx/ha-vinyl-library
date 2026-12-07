"""Figures about how a scope's Collection is used."""

from __future__ import annotations

from collections import Counter
from datetime import datetime, timedelta
from typing import Any

from .genres import display_genre
from .models import Record
from .plays import Play

TOP_SIZE = 5
WINDOWS = {"week": 7, "month": 30, "year": 365}


def _top(counter: Counter[str]) -> list[dict[str, Any]]:
    return [{"name": name, "plays": count} for name, count in counter.most_common(TOP_SIZE)]


def compute_stats(
    records: list[Record], plays: list[Play], now: datetime, language: str = "en"
) -> dict[str, Any]:
    played_keys = {play.record_key for play in plays}
    never_played = sum(1 for record in records if record.key not in played_keys)
    stats: dict[str, Any] = {
        "records": len(records),
        "never_played_share": round(100 * never_played / len(records), 1) if records else 0.0,
        "plays_total": len(plays),
    }
    for name, days in WINDOWS.items():
        limit = now - timedelta(days=days)
        stats[f"plays_{name}"] = sum(1 for play in plays if play.played_at > limit)
    stats["top_records"] = _top(Counter(f"{play.artist} - {play.title}" for play in plays))
    stats["top_artists"] = _top(Counter(play.artist for play in plays))
    stats["top_genres"] = _top(
        Counter(display_genre(genre, language) for play in plays for genre in play.genres)
    )
    return stats
