"""The Library: every Collection the integration knows, grouped into scopes."""

from __future__ import annotations

import logging
import re
from dataclasses import dataclass, replace
from datetime import datetime
from typing import Any

from homeassistant.config_entries import ConfigEntryState
from homeassistant.core import HomeAssistant, callback
from homeassistant.exceptions import HomeAssistantError, ServiceValidationError
from homeassistant.helpers.dispatcher import async_dispatcher_send
from homeassistant.helpers.storage import Store
from homeassistant.util import dt as dt_util

from .const import CONF_FORMATS_OFF, CONF_GROUP, CONF_USERNAME, DOMAIN
from .coordinator import VinylLibraryConfigEntry, scope_key_of_entry
from .daily import (
    DEFAULT_TIME,
    KIND_REDISCOVERY,
    KINDS,
    DailySlots,
    Slot,
    last_due,
    valid_time,
)
from .discogs import DiscogsAuthError, DiscogsError, DiscogsNotFoundError, clean_name
from .families import (
    CUSTOM,
    DISCOGS_GENRES,
    FamilyConfig,
    classifier,
    config_from_data,
    default_config,
    parse_families,
    preset_config,
    presets,
)
from .filters import Filters, facets
from .models import (
    FIELD_MEDIA_CONDITION,
    FIELD_NOTES,
    FIELD_SLEEVE_CONDITION,
    MEDIA_GRADES,
    SLEEVE_GRADES,
    Record,
)
from .picking import pick_record
from .plays import Play, PlayLog
from .shelving import MODES, shelve
from .sortinfo import (
    KIND_GROUP,
    KIND_PERSON,
    KIND_UNKNOWN,
    VARIOUS_ID,
    Sorter,
    SortInfo,
)
from .stats import compute_stats

_LOGGER = logging.getLogger(__name__)
SIGNAL_CHANGED = f"{DOMAIN}_changed"
LIBRARY_KEY = f"{DOMAIN}_library"
STORAGE_VERSION = 1
ALL_ACCOUNTS = "all"
EVENT_PICK = f"{DOMAIN}_pick"
EVENT_PLAY_LOGGED = f"{DOMAIN}_play_logged"
DEFAULT_SHELVING_MODE = "artist"
DEFAULT_REDISCOVERY_SHARE = 10
STATS_FRESH_FOR = 1.0  # seconds: the sensors of one change all read the same figures


@dataclass(frozen=True, slots=True)
class Scope:
    """What picking, stats and shelving work on: a Group, or one Account on its own."""

    key: str
    name: str
    entries: tuple[VinylLibraryConfigEntry, ...]


def _group_of(entry: VinylLibraryConfigEntry) -> str:
    return str(entry.options.get(CONF_GROUP, "")).strip()


scope_key_of = scope_key_of_entry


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
        self.daily = DailySlots(hass)
        self.sort_info = SortInfo(hass)
        self._resolving = False
        self.plays = PlayLog(hass)
        self._families_store: Store[dict[str, Any]] = Store(
            hass, STORAGE_VERSION, f"{DOMAIN}.families"
        )
        self.families: FamilyConfig = default_config()
        self._hosts: dict[str, str] = {}
        self._stats: dict[str, tuple[float, dict[str, Any]]] = {}

    async def async_load(self) -> None:
        self._settings = await self._settings_store.async_load() or {}
        await self.plays.async_load()
        await self.daily.async_load()
        await self.sort_info.async_load()
        stored = await self._families_store.async_load()
        if stored:
            self.families = config_from_data(stored)

    @callback
    def notify(self) -> None:
        self._stats.clear()  # whatever changed, the figures are worked out again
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
    def loaded_entries(self, scope: Scope) -> list[VinylLibraryConfigEntry]:
        """The Accounts of a scope that are up, oldest first."""
        return [e for e in scope.entries if self._coordinator(e) is not None]

    @callback
    def claim_host(self, entry: VinylLibraryConfigEntry) -> bool:
        """The first Account up claims the scope's entities and keeps them while it lives.

        Synchronous on purpose: two Accounts setting up at once cannot both win.
        """
        scope_key = scope_key_of(entry)
        holder_id = self._hosts.get(scope_key)
        holder = self.hass.config_entries.async_get_entry(holder_id) if holder_id else None
        if holder is None or holder.entry_id == entry.entry_id or self._coordinator(holder) is None:
            self._hosts[scope_key] = entry.entry_id
            return True
        return False

    @callback
    def release_host(self, entry: VinylLibraryConfigEntry, scope_key: str) -> None:
        if self._hosts.get(scope_key) == entry.entry_id:
            del self._hosts[scope_key]

    @callback
    def reelect(self, scope_key: str) -> None:
        """If nobody hosts a scope that has a live Account, reload that Account so it does."""
        holder_id = self._hosts.get(scope_key)
        holder = self.hass.config_entries.async_get_entry(holder_id) if holder_id else None
        if holder is not None and self._coordinator(holder) is not None:
            return
        self._hosts.pop(scope_key, None)
        scope = self.scopes().get(scope_key)
        up = self.loaded_entries(scope) if scope else []
        if up:
            self.hass.config_entries.async_schedule_reload(up[0].entry_id)

    @callback
    def first_loaded_entry(self, scope_key: str) -> VinylLibraryConfigEntry:
        scope = self.scopes().get(scope_key)
        up = self.loaded_entries(scope) if scope else []
        if not up:
            raise ServiceValidationError(
                translation_domain=DOMAIN, translation_key="account_unavailable"
            )
        return up[0]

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
                off = {f.casefold() for f in entry.options.get(CONF_FORMATS_OFF, ())}
                records.extend(
                    r
                    for r in coordinator.data
                    if not (
                        off and r.format_names and {f.casefold() for f in r.format_names} <= off
                    )
                )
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
    def facets(self, scope_key: str) -> dict[str, list[dict]]:
        return facets(self.records(scope_key), self.owner_name)

    @callback
    def owner_ids(self, scope_key: str, names_or_ids: list[str]) -> tuple[str, ...]:
        """Discogs account ids from account names or ids, for the accounts of a scope."""
        scope = self.scopes().get(scope_key)
        known = {}
        for entry in scope.entries if scope else ():
            known[str(entry.unique_id)] = str(entry.unique_id)
            known[str(entry.title).casefold()] = str(entry.unique_id)
        try:
            return tuple(known[str(wanted).casefold()] for wanted in names_or_ids)
        except KeyError as err:
            raise ServiceValidationError(
                translation_domain=DOMAIN, translation_key="unknown_owner"
            ) from err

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
    def daily_pick_time(self, scope_key: str) -> str:
        return self._settings.get(scope_key, {}).get("daily_pick_time", DEFAULT_TIME)

    @callback
    def set_setting(self, scope_key: str, name: str, value: str | int) -> None:
        if name == "shelving_mode":
            if value not in MODES:
                raise ServiceValidationError(
                    translation_domain=DOMAIN, translation_key="invalid_setting"
                )
        elif name == "rediscovery_share":
            if isinstance(value, bool) or not isinstance(value, int) or not 1 <= value <= 100:
                raise ServiceValidationError(
                    translation_domain=DOMAIN, translation_key="invalid_setting"
                )
        elif name == "daily_pick_time":
            if not valid_time(value):
                raise ServiceValidationError(
                    translation_domain=DOMAIN, translation_key="invalid_setting"
                )
        else:
            raise ServiceValidationError(
                translation_domain=DOMAIN, translation_key="invalid_setting"
            )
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
        filters: Filters | None = None,
        not_played_days: int | None = None,
        rediscovery: bool = False,
    ) -> Record:
        """A Pick never creates a Play."""
        record = pick_record(
            self.records(scope_key),
            self.plays.last_played(),
            dt_util.utcnow(),
            filters=filters,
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
        self._daily_played_elsewhere(record.key, when)
        self.hass.bus.async_fire(EVENT_PLAY_LOGGED, {"play_id": play.id, **play.as_dict()})
        self.notify()
        return play

    # ----- the daily picks a card shows
    @callback
    def _check_kind(self, scope_key: str, kind: str) -> None:
        if scope_key not in self.scopes() or kind not in KINDS:
            raise ServiceValidationError(translation_domain=DOMAIN, translation_key="unknown_scope")

    @callback
    def _daily_record(self, scope_key: str, slot: Slot | None) -> Record | None:
        if slot is None:
            return None
        return next((r for r in self.records(scope_key) if r.key == slot.record), None)

    @callback
    def daily_state(self, scope_key: str, kind: str) -> dict[str, Any]:
        """What a card shows. A Record is picked on the spot when there is none yet."""
        self._check_kind(scope_key, kind)
        slot = self.daily.get(scope_key, kind)
        record = self._daily_record(scope_key, slot)
        if record is None and self.records(scope_key):
            self._daily_pick(scope_key, kind, automatic=True, announce=False)
            slot = self.daily.get(scope_key, kind)
            record = self._daily_record(scope_key, slot)
        if record is None or slot is None:
            return {
                "kind": kind,
                "scope": scope_key,
                "record": None,
                "played": False,
                "picked_at": None,
            }
        return {
            "kind": kind,
            "scope": scope_key,
            "record": self.record_details(scope_key, record, self.shelf_ranks(scope_key)),
            "played": slot.played,
            "picked_at": slot.picked_at.isoformat(),
        }

    @callback
    def daily_pick(self, scope_key: str, kind: str) -> dict[str, Any]:
        """Another Record, asked for by someone."""
        self._check_kind(scope_key, kind)
        self._daily_pick(scope_key, kind, automatic=False, announce=True)
        return self.daily_state(scope_key, kind)

    @callback
    def _daily_pick(self, scope_key: str, kind: str, *, automatic: bool, announce: bool) -> None:
        current = self.daily.get(scope_key, kind)
        rediscovery = kind == KIND_REDISCOVERY
        record = pick_record(
            self.records(scope_key),
            self.plays.last_played(),
            dt_util.utcnow(),
            rediscovery_share=self.rediscovery_share(scope_key) if rediscovery else None,
            exclude=current.record if current else None,
        )
        if record is None:
            raise ServiceValidationError(translation_domain=DOMAIN, translation_key="no_match")
        self.daily.put(scope_key, kind, Slot(record.key, False, dt_util.utcnow()))
        if announce:
            self.hass.bus.async_fire(
                EVENT_PICK,
                {
                    "scope": scope_key,
                    "record": record.key,
                    "title": record.title,
                    "artist": record.artist,
                    "rediscovery": rediscovery,
                    "kind": kind,
                    "automatic": automatic,
                },
            )
        self.notify()

    @callback
    def daily_played(self, scope_key: str, kind: str) -> dict[str, Any]:
        """Log a Play of the Record shown, once, and remember that it was heard."""
        state = self.daily_state(scope_key, kind)
        slot = self.daily.get(scope_key, kind)
        if state["record"] is None or slot is None:
            raise ServiceValidationError(translation_domain=DOMAIN, translation_key="no_pick_yet")
        if not slot.played:
            self.log_play(slot.record)  # marks the slot too, see _daily_played_elsewhere
            if not slot.played:
                slot.played = True
                self.daily.changed(scope_key, kind)
        return self.daily_state(scope_key, kind)

    @callback
    def _daily_played_elsewhere(self, record_key: str, when: datetime) -> None:
        for scope_key, kind, slot in self.daily.scopes_showing(record_key):
            if not slot.played and when >= slot.picked_at:
                slot.played = True
                self.daily.changed(scope_key, kind)

    @callback
    def daily_tick(self, now: datetime | None = None) -> None:
        """Every minute: pick again where the night pick is due and has not happened yet."""
        now = now or dt_util.utcnow()
        for scope_key in list(self.scopes()):
            if not self.has_data(scope_key) or not self.records(scope_key):
                continue
            due = last_due(now, self.daily_pick_time(scope_key))
            for kind in KINDS:
                slot = self.daily.get(scope_key, kind)
                if slot is None or self._daily_record(scope_key, slot) is None:
                    self.daily_state(scope_key, kind)  # first time: nothing to announce
                elif slot.picked_at < due:
                    self._daily_pick(scope_key, kind, automatic=True, announce=True)

    @callback
    def subscribe_daily(self, scope_key: str, kind: str, send) -> Any:
        self._check_kind(scope_key, kind)
        first = self.daily_state(scope_key, kind)  # may pick one: before listening
        unsubscribe = self.daily.listen(
            scope_key, kind, lambda: send(self.daily_state(scope_key, kind))
        )
        send(first)
        return unsubscribe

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
        """The figures of a scope. One change makes every sensor read them: worked out once."""
        now = self.hass.loop.time()
        cached = self._stats.get(scope_key)
        if cached is not None and now - cached[0] < STATS_FRESH_FOR:
            return cached[1]
        stats = compute_stats(
            self.records(scope_key),
            self.scope_plays(scope_key),
            dt_util.utcnow(),
            self.hass.config.language,
        )
        self._stats[scope_key] = (now, stats)
        return stats

    @callback
    def shelving(self, scope_key: str, mode: str | None = None) -> dict[str, Any]:
        """The scope's shelving; `mode` is for one view and is not saved."""
        return shelve(
            self.records(scope_key),
            mode or self.shelving_mode(scope_key),
            self.hass.config.language,
            self.families,
            self.sorter(),
        )

    @callback
    def shelving_everything(self, mode: str) -> dict[str, Any]:
        """Every Account's Records on one set of shelves, whatever the Groups."""
        records = [r for scope in self.scopes() for r in self.records(scope)]
        return shelve(records, mode, self.hass.config.language, self.families, self.sorter())

    @callback
    def _any_client(self):
        for entry in self.hass.config_entries.async_entries(DOMAIN):
            if (coordinator := self._coordinator(entry)) is not None:
                return coordinator.client
        return None

    async def async_resolve_sort_info(self, limit: int = 25) -> int:
        """Ask Discogs, a few at a time, who is a person and who composed a classical record.

        Each answer is kept for good. Returns how many were learned. A Discogs that is down
        stops the run quietly: it is tried again later.
        """
        if self._resolving:
            return 0
        client = self._any_client()
        if client is None:
            return 0
        self._resolving = True
        learned = 0
        try:
            records = [r for scope in self.scopes() for r in self.records(scope)]
            artists = dict.fromkeys(
                r.artist_ids[0]
                for r in records
                if r.artist_ids
                and r.artist_ids[0] != VARIOUS_ID
                and str(r.artist_ids[0]) not in self.sort_info.kinds
            )
            releases = dict.fromkeys(
                r.release_id
                for r in records
                if any(g.casefold() == "classical" for g in r.genres)
                and str(r.release_id) not in self.sort_info.composers
            )
            try:
                for artist_id in list(artists)[:limit]:
                    self.sort_info.set_kind(artist_id, await self._artist_kind(client, artist_id))
                    learned += 1
                for release_id in list(releases)[: max(0, limit - learned)]:
                    self.sort_info.set_composer(
                        release_id, await self._composer(client, release_id)
                    )
                    learned += 1
            except DiscogsError as err:
                _LOGGER.debug("Discogs could not answer, will try again later: %s", err)
            except Exception:  # noqa: BLE001 - a background lookup must never take anything down
                _LOGGER.debug("Looking up sorting data failed", exc_info=True)
        finally:
            self._resolving = False
        if learned:
            self.notify()
        return learned

    @staticmethod
    async def _artist_kind(client, artist_id: int) -> str:
        try:
            data = await client.async_get_artist(artist_id)
        except DiscogsNotFoundError:
            return KIND_UNKNOWN
        if data.get("members"):
            return KIND_GROUP
        if data.get("realname") or data.get("groups"):
            return KIND_PERSON
        return KIND_UNKNOWN

    @staticmethod
    async def _composer(client, release_id: int) -> str:
        try:
            data = await client.async_get_release(release_id)
        except DiscogsNotFoundError:
            return ""
        for credit in data.get("extraartists", []):
            if "composed by" in str(credit.get("role", "")).casefold() and credit.get("name"):
                return clean_name(credit["name"])
        return ""

    @callback
    def sorter(self) -> Sorter:
        return Sorter(self.sort_info, self.hass.config.language)

    @callback
    def trigram_of(self, record: Record) -> str:
        return self.sorter().place(record).trigram

    @callback
    def all_accounts_key(self) -> str:
        return ALL_ACCOUNTS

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
            "family_override": self.families.overrides.get(record.key),
            **self._sort_details(record),
        }
        if shelf_ranks and record.key in shelf_ranks:
            details["shelf"] = shelf_ranks[record.key]
        return details

    @callback
    def _sort_details(self, record: Record) -> dict[str, Any]:
        place = self.sorter().place(record)
        return {
            "trigram": place.trigram,
            "sort_name": place.name,
            "sort_key": place.key or None,
            "sort_overridden": place.overridden,
        }

    @callback
    def shelf_ranks(self, scope_key: str) -> dict[str, dict]:
        """Where each Record is kept: its category and its place inside it (7 of 38)."""
        ranks: dict[str, dict] = {}
        for section in self.shelving(scope_key)["sections"]:
            size = len(section["records"])
            for place, item in enumerate(section["records"], start=1):
                ranks[item["key"]] = {"section": section["label"], "rank": place, "of": size}
                if section["format"]:  # only a collection of several formats shows them
                    ranks[item["key"]]["format"] = section["format"]
        return ranks

    # ----- writes to Discogs (administrators only, enforced by the callers)
    @callback
    def _entry_of(self, account_id: str) -> VinylLibraryConfigEntry:
        for entry in self.hass.config_entries.async_entries(DOMAIN):
            if entry.unique_id == account_id and self._coordinator(entry) is not None:
                return entry
        raise ServiceValidationError(
            translation_domain=DOMAIN, translation_key="account_unavailable"
        )

    def _owned(self, record_key: str) -> tuple[Record, VinylLibraryConfigEntry]:
        record = self.find_record(record_key)
        if record is None:
            raise ServiceValidationError(
                translation_domain=DOMAIN, translation_key="unknown_record"
            )
        return record, self._entry_of(record.account_id)

    @staticmethod
    def _check_grade(value: str | None, allowed: tuple[str, ...]) -> None:
        if value is not None and value not in allowed:
            raise ServiceValidationError(translation_domain=DOMAIN, translation_key="invalid_grade")

    @callback
    def _failed(self, entry: VinylLibraryConfigEntry, err: DiscogsError) -> HomeAssistantError:
        """A write failed: a rejected token starts re-authentication right away."""
        if isinstance(err, DiscogsAuthError):
            entry.async_start_reauth(self.hass)
        return HomeAssistantError(str(err))

    async def _write_fields(
        self,
        entry: VinylLibraryConfigEntry,
        record: Record,
        media_condition: str | None,
        sleeve_condition: str | None,
        notes: str | None,
    ) -> None:
        coordinator = entry.runtime_data
        username = entry.data[CONF_USERNAME]
        for field_id, value in (
            (FIELD_MEDIA_CONDITION, media_condition),
            (FIELD_SLEEVE_CONDITION, sleeve_condition),
            (FIELD_NOTES, notes),
        ):
            if value is not None:
                await coordinator.client.async_set_field(username, record, field_id, value)

    async def update_record(
        self,
        record_key: str,
        media_condition: str | None = None,
        sleeve_condition: str | None = None,
        notes: str | None = None,
    ) -> Record:
        self._check_grade(media_condition, MEDIA_GRADES)
        self._check_grade(sleeve_condition, SLEEVE_GRADES)
        record, entry = self._owned(record_key)
        try:
            await self._write_fields(entry, record, media_condition, sleeve_condition, notes)
        except DiscogsError as err:
            # Some fields may already be written: show what Discogs really holds.
            await entry.runtime_data.async_request_refresh()
            raise self._failed(entry, err) from err
        updated = replace(
            record,
            media_condition=media_condition
            if media_condition is not None
            else record.media_condition,
            sleeve_condition=sleeve_condition
            if sleeve_condition is not None
            else record.sleeve_condition,
            notes=notes if notes is not None else record.notes,
        )
        coordinator = entry.runtime_data
        coordinator.async_set_updated_data(
            [updated if r.key == record.key else r for r in coordinator.data]
        )
        return updated

    async def remove_record(self, record_key: str, confirm: bool) -> None:
        """Delete a Record on Discogs. Its Plays are kept."""
        if confirm is not True:
            raise ServiceValidationError(
                translation_domain=DOMAIN, translation_key="confirm_required"
            )
        record, entry = self._owned(record_key)
        try:
            await entry.runtime_data.client.async_remove_record(entry.data[CONF_USERNAME], record)
        except DiscogsError as err:
            raise self._failed(entry, err) from err
        await entry.runtime_data.async_refresh()

    # ----- families (one list for the whole installation)
    @callback
    def _save_families(self) -> None:
        self._families_store.async_delay_save(self.families.to_storage, 1)
        self.notify()

    @callback
    def apply_preset(self, preset: str) -> None:
        """Back to the shelves as they come out of the box (the record choices are kept)."""
        if preset not in {p["id"] for p in presets()}:
            raise ServiceValidationError(
                translation_domain=DOMAIN, translation_key="invalid_setting"
            )
        self.families = replace(preset_config(), overrides=dict(self.families.overrides))
        self._save_families()

    @callback
    def set_rayon(self, rayon_id: str, enabled: bool) -> None:
        family = self.families.by_id().get(rayon_id)
        if family is None or not family.optional:
            raise ServiceValidationError(
                translation_domain=DOMAIN, translation_key="invalid_setting"
            )
        self.families = replace(self.families, toggles={**self.families.toggles, rayon_id: enabled})
        self._save_families()

    @callback
    def set_families(self, raw_families: list) -> None:
        try:
            families = parse_families(raw_families, self.families.by_id())
        except ValueError as err:
            raise ServiceValidationError(
                translation_domain=DOMAIN,
                translation_key="invalid_families",
                translation_placeholders={"reason": str(err)},
            ) from err
        ids = {f.id for f in families}
        overrides = {k: v for k, v in self.families.overrides.items() if v in ids}
        self.families = FamilyConfig(CUSTOM, families, overrides)
        self._save_families()

    @callback
    def set_sort_override(self, key: str, name: str | None, letters: str | None) -> None:
        """Correct where an artist (or composer) is filed: the name, the trigram, or both."""
        letters = (letters or "").strip().upper()
        if letters and not re.fullmatch(r"[A-Z0-9]{1,3}", letters):
            raise ServiceValidationError(
                translation_domain=DOMAIN, translation_key="invalid_format"
            )
        name = (name or "").strip()
        if (name or letters) and key not in self.sort_keys():
            raise ServiceValidationError(translation_domain=DOMAIN, translation_key="not_found")
        self.sort_info.set_override(key, name=name or None, letters=letters or None)
        self.sorter().forget()
        self.notify()

    @callback
    def sort_keys(self) -> dict[str, list[Record]]:
        """Every artist (or composer) a correction can target, with its records."""
        sorter = self.sorter()
        found: dict[str, list[Record]] = {}
        for scope in self.scopes():
            for record in self.records(scope):
                if key := sorter.place(record).key:
                    found.setdefault(key, []).append(record)
        return found

    @callback
    def sort_artists(self) -> list[dict[str, Any]]:
        """All artists in the order of the shelves, ready to be read and corrected."""
        sorter = self.sorter()
        rows = []
        for key, records in self.sort_keys().items():
            place = sorter.place(records[0])
            rows.append(
                (
                    sorter.order(records[0]),
                    {
                        "key": key,
                        "artist": place.subject,
                        "name": place.name,
                        "trigram": place.trigram,
                        "overridden": place.overridden,
                        "records": len(records),
                    },
                )
            )
        return [row for _order, row in sorted(rows, key=lambda r: r[0])]

    def set_family_override(self, record_key: str, family_id: str | None) -> None:
        if self.find_record(record_key) is None:
            raise ServiceValidationError(
                translation_domain=DOMAIN, translation_key="unknown_record"
            )
        overrides = dict(self.families.overrides)
        if family_id is None:
            overrides.pop(record_key, None)
        elif family_id in self.families.by_id():
            overrides[record_key] = family_id
        else:
            raise ServiceValidationError(
                translation_domain=DOMAIN, translation_key="invalid_setting"
            )
        self.families = replace(self.families, overrides=overrides)
        self._save_families()

    @callback
    def families_overview(self) -> dict[str, Any]:
        """The shelves, how many records each holds (or would take, if off), what no shelf has."""
        everything = [r for scope in self.scopes() for r in self.records(scope)]
        counts: dict[str, int] = {f.id: 0 for f in self.families.families}
        unclassified: dict[str, int] = {}
        classify = classifier(self.families)
        for record in everything:
            family = classify(record)
            if family is not None:
                counts[family.id] += 1
                continue
            for style in record.styles:
                unclassified[style] = unclassified.get(style, 0) + 1
        for family in self.families.families:
            if family.optional and not self.families.is_on(family):
                counts[family.id] = sum(
                    1
                    for r in everything
                    if family.styles & set(r.styles) or family.genres & set(r.genres)
                )
        return {
            **self.families.as_dict(),
            "families": [
                {**f.as_dict(self.families.is_on(f)), "count": counts[f.id]}
                for f in self.families.families
            ],
            "unclassified": [
                {"style": style, "count": count}
                for style, count in sorted(unclassified.items(), key=lambda kv: (-kv[1], kv[0]))
            ],
            "presets": presets(),
            "discogs_genres": list(DISCOGS_GENRES),
            "records": len(everything),
        }
