"""Sensors: global figures about a scope's Collection."""

from __future__ import annotations

from homeassistant.components.sensor import SensorEntity, SensorStateClass
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback

from .coordinator import VinylLibraryConfigEntry
from .entity import ScopeEntity
from .library import LIBRARY_KEY

PARALLEL_UPDATES = 0


async def async_setup_entry(
    hass: HomeAssistant,
    entry: VinylLibraryConfigEntry,
    async_add_entities: AddConfigEntryEntitiesCallback,
) -> None:
    library = hass.data[LIBRARY_KEY]
    if not library.is_host(entry):
        return
    scope = library.scope_of(entry)
    async_add_entities([RecordCountSensor(library, scope)])


class RecordCountSensor(ScopeEntity, SensorEntity):
    """Number of Records in the scope."""

    _attr_translation_key = "record_count"
    _attr_state_class = SensorStateClass.MEASUREMENT

    def __init__(self, library, scope) -> None:
        super().__init__(library, scope, "record_count")

    @property
    def native_value(self) -> int:
        return len(self._library.records(self._scope_key))
