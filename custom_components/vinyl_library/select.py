"""The active Shelving mode of a scope."""

from __future__ import annotations

from homeassistant.components.select import SelectEntity
from homeassistant.const import EntityCategory
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback

from .coordinator import VinylLibraryConfigEntry
from .entity import ScopeEntity
from .library import LIBRARY_KEY, Library, Scope
from .shelving import MODES

PARALLEL_UPDATES = 0


async def async_setup_entry(
    hass: HomeAssistant,
    entry: VinylLibraryConfigEntry,
    async_add_entities: AddConfigEntryEntitiesCallback,
) -> None:
    library: Library = hass.data[LIBRARY_KEY]
    if entry.runtime_data.hosts_scope:
        async_add_entities([ShelvingModeSelect(library, library.scope_of(entry))])


class ShelvingModeSelect(ScopeEntity, SelectEntity):
    _attr_translation_key = "shelving_mode"
    _attr_entity_category = EntityCategory.CONFIG
    _attr_options = list(MODES)

    def __init__(self, library: Library, scope: Scope) -> None:
        super().__init__(library, scope, "shelving_mode")

    @property
    def current_option(self) -> str:
        return self._library.shelving_mode(self._scope_key)

    async def async_select_option(self, option: str) -> None:
        self._library.set_setting(self._scope_key, "shelving_mode", option)
