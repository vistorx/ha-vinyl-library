"""The daily picks: the Record a card shows, one per kind, kept until another is asked for.

A kind is `random` (any Record) or `rediscovery` (the Rediscovery pool). Each Collection has one
Record per kind. It changes when someone asks for another one and every night.
"""

from __future__ import annotations

import re
from collections.abc import Callable
from dataclasses import dataclass
from datetime import datetime, time, timedelta
from typing import Any

from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.storage import Store
from homeassistant.util import dt as dt_util

from .const import DOMAIN

STORAGE_VERSION = 1
KIND_RANDOM = "random"
KIND_REDISCOVERY = "rediscovery"
KINDS = (KIND_RANDOM, KIND_REDISCOVERY)
DEFAULT_TIME = "04:00"
_TIME = re.compile(r"^([01]\d|2[0-3]):([0-5]\d)$")


def valid_time(value: object) -> bool:
    return isinstance(value, str) and _TIME.match(value) is not None


def last_due(now: datetime, at: str) -> datetime:
    """The latest moment, not after `now`, at which the night pick was due."""
    local = dt_util.as_local(now)
    hour, minute = (int(part) for part in at.split(":"))
    today = datetime.combine(local.date(), time(hour, minute), tzinfo=local.tzinfo)
    return today if today <= local else today - timedelta(days=1)


@dataclass(slots=True)
class Slot:
    record: str
    played: bool
    picked_at: datetime


class DailySlots:
    """What each Collection shows today, saved so that a restart changes nothing."""

    def __init__(self, hass: HomeAssistant) -> None:
        self._store: Store[dict[str, Any]] = Store(hass, STORAGE_VERSION, f"{DOMAIN}.daily")
        self._slots: dict[str, dict[str, Slot]] = {}
        self._listeners: dict[tuple[str, str], list[Callable[[], None]]] = {}

    async def async_load(self) -> None:
        for scope, kinds in (await self._store.async_load() or {}).items():
            for kind, item in kinds.items():
                picked_at = dt_util.parse_datetime(item.get("picked_at", ""))
                if kind in KINDS and picked_at is not None:
                    slot = Slot(item["record"], bool(item.get("played")), picked_at)
                    self._slots.setdefault(scope, {})[kind] = slot

    def get(self, scope: str, kind: str) -> Slot | None:
        return self._slots.get(scope, {}).get(kind)

    @callback
    def put(self, scope: str, kind: str, slot: Slot) -> None:
        self._slots.setdefault(scope, {})[kind] = slot
        self.changed(scope, kind)

    @callback
    def changed(self, scope: str, kind: str) -> None:
        self._store.async_delay_save(self._as_data, 1)
        for listener in list(self._listeners.get((scope, kind), ())):
            listener()

    def _as_data(self) -> dict[str, Any]:
        return {
            scope: {
                kind: {
                    "record": slot.record,
                    "played": slot.played,
                    "picked_at": slot.picked_at.isoformat(),
                }
                for kind, slot in kinds.items()
            }
            for scope, kinds in self._slots.items()
        }

    def scopes_showing(self, record_key: str) -> list[tuple[str, str, Slot]]:
        return [
            (scope, kind, slot)
            for scope, kinds in self._slots.items()
            for kind, slot in kinds.items()
            if slot.record == record_key
        ]

    @callback
    def listen(self, scope: str, kind: str, listener: Callable[[], None]) -> Callable[[], None]:
        self._listeners.setdefault((scope, kind), []).append(listener)

        def remove() -> None:
            self._listeners[(scope, kind)].remove(listener)

        return remove
