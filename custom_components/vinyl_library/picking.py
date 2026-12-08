"""Picking a Record: random choice, filters and the Rediscovery pool."""

from __future__ import annotations

import math
import random
from datetime import datetime, timedelta

from .filters import Filters
from .models import Record


def rediscovery_pool(
    records: list[Record], last_played: dict[str, datetime], share: int
) -> list[Record]:
    """Records never played, plus the oldest-played ones (a share of the library size)."""
    never_played = [record for record in records if record.key not in last_played]
    played = sorted(
        (record for record in records if record.key in last_played),
        key=lambda record: last_played[record.key],
    )
    oldest = played[: math.ceil(len(records) * share / 100)]
    return never_played + oldest


def pick_record(
    records: list[Record],
    last_played: dict[str, datetime],
    now: datetime,
    *,
    filters: Filters | None = None,
    not_played_days: int | None = None,
    rediscovery_share: int | None = None,
    exclude: str | None = None,
) -> Record | None:
    """One random Record among those matching, or None."""
    candidates = (
        rediscovery_pool(records, last_played, rediscovery_share)
        if rediscovery_share is not None
        else list(records)
    )
    if filters is not None:
        candidates = [r for r in candidates if filters.matches(r)]
    if not_played_days is not None:
        limit = now - timedelta(days=not_played_days)
        candidates = [
            r
            for r in candidates
            if last_played.get(r.key, datetime.min.replace(tzinfo=limit.tzinfo)) <= limit
        ]
    if exclude is not None and len(candidates) > 1:
        candidates = [r for r in candidates if r.key != exclude]
    return random.choice(candidates) if candidates else None
