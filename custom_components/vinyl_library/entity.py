"""Base class of the entities that belong to a scope (a Group or a single Account)."""

from __future__ import annotations

from homeassistant.core import callback
from homeassistant.helpers.device_registry import DeviceEntryType, DeviceInfo
from homeassistant.helpers.dispatcher import async_dispatcher_connect
from homeassistant.helpers.entity import Entity

from .const import DOMAIN
from .library import SIGNAL_CHANGED, Library, Scope


class ScopeEntity(Entity):
    """Re-reads the Library whenever anything in it changes."""

    _attr_has_entity_name = True
    _attr_should_poll = False

    def __init__(self, library: Library, scope: Scope, suffix: str) -> None:
        self._library = library
        self._scope_key = scope.key
        self._attr_unique_id = f"{scope.key}_{suffix}"
        self._attr_device_info = DeviceInfo(
            identifiers={(DOMAIN, scope.key)},
            name=scope.name,
            manufacturer="Discogs",
            entry_type=DeviceEntryType.SERVICE,
        )

    async def async_added_to_hass(self) -> None:
        self.async_on_remove(async_dispatcher_connect(self.hass, SIGNAL_CHANGED, self._changed))

    @callback
    def _changed(self) -> None:
        self.async_write_ha_state()

    @property
    def available(self) -> bool:
        # A failed refresh keeps serving the last good Collection.
        return self._library.has_data(self._scope_key)
