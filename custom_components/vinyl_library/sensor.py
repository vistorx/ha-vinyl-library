"""Sensors: global figures about a scope's Collection."""

from __future__ import annotations

from typing import Any

from homeassistant.components.sensor import SensorEntity, SensorStateClass
from homeassistant.const import PERCENTAGE
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback

from .coordinator import VinylLibraryConfigEntry
from .entity import ScopeEntity
from .library import LIBRARY_KEY, Library, Scope

PARALLEL_UPDATES = 0

STAT_SENSORS = ("never_played_share", "plays_week", "plays_month", "plays_year", "plays_total")
TOP_LISTS = ("top_records", "top_artists", "top_genres")


async def async_setup_entry(
    hass: HomeAssistant,
    entry: VinylLibraryConfigEntry,
    async_add_entities: AddConfigEntryEntitiesCallback,
) -> None:
    library: Library = hass.data[LIBRARY_KEY]
    if not entry.runtime_data.hosts_scope:
        return
    scope = library.scope_of(entry)
    async_add_entities(
        [
            RecordCountSensor(library, scope),
            *(StatSensor(library, scope, key) for key in STAT_SENSORS),
            LatestPickSensor(library, scope),
        ]
    )


class RecordCountSensor(ScopeEntity, SensorEntity):
    """Number of Records in the scope."""

    _attr_translation_key = "record_count"
    _attr_state_class = SensorStateClass.MEASUREMENT

    def __init__(self, library: Library, scope: Scope) -> None:
        super().__init__(library, scope, "record_count")

    @property
    def native_value(self) -> int:
        return len(self._library.records(self._scope_key))


class StatSensor(ScopeEntity, SensorEntity):
    """One figure of the statistics; the total also carries the top lists."""

    _attr_state_class = SensorStateClass.MEASUREMENT

    def __init__(self, library: Library, scope: Scope, key: str) -> None:
        super().__init__(library, scope, key)
        self._key = key
        self._attr_translation_key = key
        if key == "never_played_share":
            self._attr_native_unit_of_measurement = PERCENTAGE

    @property
    def native_value(self) -> float | int:
        return self._library.stats(self._scope_key)[self._key]

    @property
    def extra_state_attributes(self) -> dict[str, Any] | None:
        if self._key != "plays_total":
            return None
        stats = self._library.stats(self._scope_key)
        return {name: stats[name] for name in TOP_LISTS}


class LatestPickSensor(ScopeEntity, SensorEntity):
    """The latest Pick of the scope, until the next one."""

    _attr_translation_key = "latest_pick"

    def __init__(self, library: Library, scope: Scope) -> None:
        super().__init__(library, scope, "latest_pick")

    @property
    def native_value(self) -> str | None:
        record = self._library.latest_picks.get(self._scope_key)
        return record.title if record else None

    @property
    def extra_state_attributes(self) -> dict[str, Any] | None:
        record = self._library.latest_picks.get(self._scope_key)
        if record is None:
            return None
        return {
            "record": record.key,
            "artist": record.artist,
            "year": record.year,
            "genres": list(record.genres),
            "styles": list(record.styles),
        }
