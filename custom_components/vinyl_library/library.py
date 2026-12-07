"""The Library: every Collection the integration knows, grouped into scopes."""

from __future__ import annotations

from dataclasses import dataclass

from homeassistant.config_entries import ConfigEntryState
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.dispatcher import async_dispatcher_send
from homeassistant.helpers.storage import Store

from .const import CONF_GROUP, DOMAIN
from .coordinator import VinylLibraryConfigEntry
from .models import Record

SIGNAL_CHANGED = f"{DOMAIN}_changed"
LIBRARY_KEY = f"{DOMAIN}_library"
STORAGE_VERSION = 1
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

    async def async_load(self) -> None:
        self._settings = await self._settings_store.async_load() or {}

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
