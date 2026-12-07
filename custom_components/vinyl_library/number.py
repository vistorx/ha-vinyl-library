"""The size of the "oldest played" slice of the Rediscovery pool."""

from __future__ import annotations

from homeassistant.components.number import NumberEntity, NumberMode
from homeassistant.const import PERCENTAGE, EntityCategory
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
        async_add_entities([RediscoveryShareNumber(library, library.scope_of(entry))])


class RediscoveryShareNumber(ScopeEntity, NumberEntity):
    _attr_translation_key = "rediscovery_share"
    _attr_entity_category = EntityCategory.CONFIG
    _attr_native_min_value = 1
    _attr_native_max_value = 100
    _attr_native_step = 1
    _attr_native_unit_of_measurement = PERCENTAGE
    _attr_mode = NumberMode.BOX

    def __init__(self, library: Library, scope: Scope) -> None:
        super().__init__(library, scope, "rediscovery_share")

    @property
    def native_value(self) -> int:
        return self._library.rediscovery_share(self._scope_key)

    async def async_set_native_value(self, value: float) -> None:
        self._library.set_setting(self._scope_key, "rediscovery_share", int(value))
