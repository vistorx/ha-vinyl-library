"""The Library: every Collection the integration knows, grouped into scopes."""

from __future__ import annotations

from dataclasses import dataclass
from datetime import datetime
from typing import Any

from homeassistant.config_entries import ConfigEntryState
from homeassistant.core import HomeAssistant, callback
from homeassistant.exceptions import ServiceValidationError
from homeassistant.helpers.dispatcher import async_dispatcher_send
from homeassistant.helpers.storage import Store
from homeassistant.util import dt as dt_util

from .const import CONF_GROUP, DOMAIN
from .coordinator import VinylLibraryConfigEntry
from .models import Record
from .picking import pick_record
from .plays import Play, PlayLog
from .shelving import shelve
from .stats import compute_stats

SIGNAL_CHANGED = f"{DOMAIN}_changed"
LIBRARY_KEY = f"{DOMAIN}_library"
STORAGE_VERSION = 1
EVENT_PICK = f"{DOMAIN}_pick"
EVENT_PLAY_LOGGED = f"{DOMAIN}_play_logged"
DEFAULT_SHELVING_MODE = "artist"
DEFAULT_REDISCOVERY_SHARE = 10


@dataclass(frozen=True, slots=True)
class Scope:
    """What picking, stats and shelving work on: a Group, or one Account on its own."""

    key: str
    name: str
    entries: tuple[VinylLibraryConfigEntry, ...]


def _group_of(entry: VinylLibraryConfigEntry) -> str:
    return str(entry.options.get(CONF_GROUP, "")).strip()


def scope_key_of(entry: VinylLibraryConfigEntry) -> str:
    group = _group_of(entry)
    return f"group:{group.casefold()}" if group else f"account:{entry.entry_id}"


def _creation_order(entry: VinylLibraryConfigEntry) -> tuple:
    return (entry.created_at, entry.entry_id)


class Library:
    """Shared state of the integration, one instance per Home Assistant."""

    def __init__(self, hass: HomeAssistant) -> None:
        self.hass = hass
        self._settings_store: Store[dict[str, dict]] = Store(
            hass, STORAGE_VERSION, f"{DOMAIN}.settings"
        )
        self._settings: dict[str, dict] = {}
        self.latest_picks: dict[str, Record] = {}
        self.plays = PlayLog(hass)

    async def async_load(self) -> None:
        self._settings = await self._settings_store.async_load() or {}
        await self.plays.async_load()

    @callback
    def notify(self) -> None:
        async_dispatcher_send(self.hass, SIGNAL_CHANGED)

    # ----- scopes
    @callback
    def scopes(self) -> dict[str, Scope]:
        grouped: dict[str, list[VinylLibraryConfigEntry]] = {}
        for entry in self.hass.config_entries.async_entries(DOMAIN):
            grouped.setdefault(scope_key_of(entry), []).append(entry)
        scopes = {}
        for key, entries in grouped.items():
            entries.sort(key=_creation_order)
            name = _group_of(entries[0]) or entries[0].title
            scopes[key] = Scope(key=key, name=name, entries=tuple(entries))
        return scopes

    @callback
    def scope_of(self, entry: VinylLibraryConfigEntry) -> Scope:
        return self.scopes()[scope_key_of(entry)]

    @callback
    def is_host(self, entry: VinylLibraryConfigEntry) -> bool:
        """The first Account of a Group hosts the Group's entities."""
        return self.scope_of(entry).entries[0].entry_id == entry.entry_id

    @callback
    def default_scope_key(self) -> str | None:
        scopes = sorted(self.scopes().values(), key=lambda scope: scope.name.casefold())
        return scopes[0].key if scopes else None

    @callback
    def resolve_scope(self, config_entry_id: str | None = None) -> str:
        """The scope a service call targets; optional when only one scope exists."""
        if config_entry_id:
            entry = self.hass.config_entries.async_get_entry(config_entry_id)
            if entry is None or entry.domain != DOMAIN:
                raise ServiceValidationError(
                    translation_domain=DOMAIN, translation_key="unknown_scope"
                )
            return scope_key_of(entry)
        scopes = self.scopes()
        if len(scopes) == 1:
            return next(iter(scopes))
        raise ServiceValidationError(translation_domain=DOMAIN, translation_key="scope_required")

    # ----- records
    @staticmethod
    def _coordinator(entry: VinylLibraryConfigEntry):
        if entry.state not in (ConfigEntryState.LOADED, ConfigEntryState.SETUP_IN_PROGRESS):
            return None
        return getattr(entry, "runtime_data", None)

    @callback
    def records(self, scope_key: str) -> list[Record]:
        scope = self.scopes().get(scope_key)
        if scope is None:
            return []
        records: list[Record] = []
        for entry in scope.entries:
            coordinator = self._coordinator(entry)
            if coordinator is not None and coordinator.data is not None:
                records.extend(coordinator.data)
        return records

    @callback
    def has_data(self, scope_key: str) -> bool:
        scope = self.scopes().get(scope_key)
        return scope is not None and any(
            (c := self._coordinator(e)) is not None and c.data is not None for e in scope.entries
        )

    @callback
    def find_record(self, key: str) -> Record | None:
        for scope in self.scopes().values():
            for record in self.records(scope.key):
                if record.key == key:
                    return record
        return None

    @callback
    def owner_name(self, record: Record) -> str:
        for entry in self.hass.config_entries.async_entries(DOMAIN):
            if entry.unique_id == record.account_id:
                return entry.title
        return record.account_id

    # ----- settings stored once per scope
    @callback
    def shelving_mode(self, scope_key: str) -> str:
        return self._settings.get(scope_key, {}).get("shelving_mode", DEFAULT_SHELVING_MODE)

    @callback
    def rediscovery_share(self, scope_key: str) -> int:
        return self._settings.get(scope_key, {}).get("rediscovery_share", DEFAULT_REDISCOVERY_SHARE)

    @callback
    def set_setting(self, scope_key: str, name: str, value: str | int) -> None:
        self._settings.setdefault(scope_key, {})[name] = value
        self._settings_store.async_delay_save(lambda: self._settings, 1)
        self.notify()

    # ----- listening and picking
    @callback
    def account_ids(self, scope_key: str) -> set[str]:
        scope = self.scopes().get(scope_key)
        return {str(entry.unique_id) for entry in scope.entries} if scope else set()

    @callback
    def scope_plays(self, scope_key: str) -> list[Play]:
        return self.plays.for_accounts(self.account_ids(scope_key))

    @callback
    def pick(
        self,
        scope_key: str,
        *,
        genre: str | None = None,
        style: str | None = None,
        decade: int | None = None,
        not_played_days: int | None = None,
        rediscovery: bool = False,
    ) -> Record:
        """A Pick never creates a Play."""
        record = pick_record(
            self.records(scope_key),
            self.plays.last_played(),
            dt_util.utcnow(),
            genre=genre,
            style=style,
            decade=decade,
            not_played_days=not_played_days,
            rediscovery_share=self.rediscovery_share(scope_key) if rediscovery else None,
        )
        if record is None:
            raise ServiceValidationError(translation_domain=DOMAIN, translation_key="no_match")
        self.latest_picks[scope_key] = record
        self.hass.bus.async_fire(
            EVENT_PICK,
            {
                "scope": scope_key,
                "record": record.key,
                "title": record.title,
                "artist": record.artist,
                "rediscovery": rediscovery,
            },
        )
        self.notify()
        return record

    @callback
    def log_play(self, record_key: str, played_at: datetime | None = None) -> Play:
        record = self.find_record(record_key)
        if record is None:
            raise ServiceValidationError(
                translation_domain=DOMAIN, translation_key="unknown_record"
            )
        now = dt_util.utcnow()
        when = dt_util.as_utc(played_at) if played_at else now
        if when > now:
            raise ServiceValidationError(translation_domain=DOMAIN, translation_key="future_play")
        play = self.plays.add(record, when)
        self.hass.bus.async_fire(EVENT_PLAY_LOGGED, {"play_id": play.id, **play.as_dict()})
        self.notify()
        return play

    @callback
    def log_latest_pick(self, scope_key: str) -> Play:
        record = self.latest_picks.get(scope_key)
        if record is None:
            raise ServiceValidationError(translation_domain=DOMAIN, translation_key="no_pick_yet")
        return self.log_play(record.key)

    @callback
    def delete_play(self, play_id: str) -> None:
        if self.plays.delete(play_id) is None:
            raise ServiceValidationError(translation_domain=DOMAIN, translation_key="unknown_play")
        self.notify()

    # ----- figures and shelving
    @callback
    def stats(self, scope_key: str) -> dict[str, Any]:
        return compute_stats(self.records(scope_key), self.scope_plays(scope_key), dt_util.utcnow())

    @callback
    def shelving(self, scope_key: str) -> dict[str, Any]:
        return shelve(self.records(scope_key), self.shelving_mode(scope_key))

    @callback
    def record_details(
        self, scope_key: str, record: Record, shelf_ranks: dict[str, dict] | None = None
    ) -> dict[str, Any]:
        plays = self.plays.for_record(record.key)
        details = {
            **record.as_dict(),
            "owner": self.owner_name(record),
            "play_count": len(plays),
            "last_played": plays[0].played_at.isoformat() if plays else None,
        }
        if shelf_ranks and record.key in shelf_ranks:
            details["shelf"] = shelf_ranks[record.key]
        return details

    @callback
    def shelf_ranks(self, scope_key: str) -> dict[str, dict]:
        ranks: dict[str, dict] = {}
        for section in self.shelving(scope_key)["sections"]:
            for item in section["records"]:
                ranks[item["key"]] = {
                    "section": section["label"],
                    "rank": item["rank"],
                    "of": item["of"],
                }
        return ranks
