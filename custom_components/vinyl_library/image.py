"""The cover of the latest Pick."""

from __future__ import annotations

from datetime import datetime

from homeassistant.components.image import ImageEntity
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback
from homeassistant.util import dt as dt_util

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
        async_add_entities([PickCoverImage(hass, library, library.scope_of(entry))])


class PickCoverImage(ScopeEntity, ImageEntity):
    _attr_translation_key = "pick_cover"
    _attr_content_type = "image/jpeg"

    def __init__(self, hass: HomeAssistant, library: Library, scope: Scope) -> None:
        ScopeEntity.__init__(self, library, scope, "pick_cover")
        ImageEntity.__init__(self, hass)
        self._shown: str | None = None
        self._attr_image_last_updated: datetime | None = None

    @callback
    def _changed(self) -> None:
        record = self._library.latest_picks.get(self._scope_key)
        key = record.key if record else None
        if key != self._shown:
            self._shown = key
            self._attr_image_last_updated = dt_util.utcnow()
        super()._changed()

    @property
    def image_url(self) -> str | None:
        record = self._library.latest_picks.get(self._scope_key)
        return record.cover_url if record else None

    @property
    def available(self) -> bool:
        return True
