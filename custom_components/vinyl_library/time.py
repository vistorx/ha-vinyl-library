"""When the daily picks change every night."""

from __future__ import annotations

from datetime import time

from homeassistant.components.time import TimeEntity
from homeassistant.const import EntityCategory
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback

from .coordinator import VinylLibraryConfigEntry
from .entity import ScopeEntity
from .library import LIBRARY_KEY, Library, Scope

PARALLEL_UPDATES = 0


async def async_setup_entry(
    hass: HomeAssistant,
    entry: VinylLibraryConfigEntry,
    async_add_entities: AddConfigEntryEntitiesCallback,
) -> None:
    library: Library = hass.data[LIBRARY_KEY]
    if entry.runtime_data.hosts_scope:
        async_add_entities([DailyPickTime(library, library.scope_of(entry))])


class DailyPickTime(ScopeEntity, TimeEntity):
    _attr_translation_key = "daily_pick_time"
    _attr_entity_category = EntityCategory.CONFIG

    def __init__(self, library: Library, scope: Scope) -> None:
        super().__init__(library, scope, "daily_pick_time")

    @property
    def native_value(self) -> time:
        return time.fromisoformat(self._library.daily_pick_time(self._scope_key))

    async def async_set_value(self, value: time) -> None:
        self._library.set_setting(self._scope_key, "daily_pick_time", f"{value:%H:%M}")
