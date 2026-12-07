"""Sensors: global figures about a Collection."""

from __future__ import annotations

from homeassistant.components.sensor import SensorEntity, SensorStateClass
from homeassistant.core import HomeAssistant
from homeassistant.helpers.device_registry import DeviceEntryType, DeviceInfo
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback
from homeassistant.helpers.update_coordinator import CoordinatorEntity

from .const import DOMAIN
from .coordinator import CollectionCoordinator, VinylLibraryConfigEntry

PARALLEL_UPDATES = 0


async def async_setup_entry(
    hass: HomeAssistant,
    entry: VinylLibraryConfigEntry,
    async_add_entities: AddConfigEntryEntitiesCallback,
) -> None:
    async_add_entities([RecordCountSensor(entry.runtime_data, entry)])


class RecordCountSensor(CoordinatorEntity[CollectionCoordinator], SensorEntity):
    """Number of Records in the Collection."""

    _attr_has_entity_name = True
    _attr_translation_key = "record_count"
    _attr_state_class = SensorStateClass.MEASUREMENT

    def __init__(self, coordinator: CollectionCoordinator, entry: VinylLibraryConfigEntry) -> None:
        super().__init__(coordinator)
        self._attr_unique_id = f"{entry.entry_id}_record_count"
        self._attr_device_info = DeviceInfo(
            identifiers={(DOMAIN, entry.entry_id)},
            name=entry.title,
            manufacturer="Discogs",
            entry_type=DeviceEntryType.SERVICE,
        )

    @property
    def available(self) -> bool:
        # A failed refresh keeps serving the last good Collection.
        return self.coordinator.data is not None

    @property
    def native_value(self) -> int:
        return len(self.coordinator.data)
