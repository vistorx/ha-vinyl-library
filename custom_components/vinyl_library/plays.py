"""The Play log: the one thing Discogs cannot hold, stored by the integration (ADR 0002)."""

from __future__ import annotations

import uuid
from collections import Counter
from dataclasses import dataclass
from datetime import datetime
from typing import Any

from homeassistant.core import HomeAssistant
from homeassistant.helpers.storage import Store
from homeassistant.util import dt as dt_util

from .const import DOMAIN
from .models import Record

STORAGE_VERSION = 1


@dataclass(frozen=True, slots=True)
class Play:
    """One listening of one Record, with a snapshot so it outlives the Record."""

    id: str
    record_key: str
    account_id: str
    title: str
    artist: str
    genres: tuple[str, ...]
    played_at: datetime

    def as_dict(self) -> dict[str, Any]:
        return {
            "id": self.id,
            "record_key": self.record_key,
            "title": self.title,
            "artist": self.artist,
            "played_at": self.played_at.isoformat(),
        }


class PlayLog:
    def __init__(self, hass: HomeAssistant) -> None:
        self._store: Store[dict[str, Any]] = Store(hass, STORAGE_VERSION, f"{DOMAIN}.plays")
        self._plays: list[Play] = []

    async def async_load(self) -> None:
        data = await self._store.async_load() or {"plays": []}
        self._plays = [
            Play(
                id=item["id"],
                record_key=item["record_key"],
                account_id=item["account_id"],
                title=item["title"],
                artist=item["artist"],
                genres=tuple(item["genres"]),
                played_at=dt_util.parse_datetime(item["played_at"]),
            )
            for item in data["plays"]
        ]

    def _save(self) -> None:
        self._store.async_delay_save(self._data, 1)

    def _data(self) -> dict[str, Any]:
        return {
            "plays": [
                {**play.as_dict(), "account_id": play.account_id, "genres": list(play.genres)}
                for play in self._plays
            ]
        }

    def add(self, record: Record, played_at: datetime) -> Play:
        play = Play(
            id=uuid.uuid4().hex,
            record_key=record.key,
            account_id=record.account_id,
            title=record.title,
            artist=record.artist,
            genres=record.genres,
            played_at=played_at,
        )
        self._plays.append(play)
        self._save()
        return play

    def delete(self, play_id: str) -> Play | None:
        for play in self._plays:
            if play.id == play_id:
                self._plays.remove(play)
                self._save()
                return play
        return None

    def for_accounts(self, account_ids: set[str]) -> list[Play]:
        return [play for play in self._plays if play.account_id in account_ids]

    def for_record(self, record_key: str) -> list[Play]:
        return sorted(
            (play for play in self._plays if play.record_key == record_key),
            key=lambda play: play.played_at,
            reverse=True,
        )

    def counts(self) -> Counter[str]:
        return Counter(play.record_key for play in self._plays)

    def last_played(self) -> dict[str, datetime]:
        last: dict[str, datetime] = {}
        for play in self._plays:
            if play.record_key not in last or play.played_at > last[play.record_key]:
                last[play.record_key] = play.played_at
        return last
