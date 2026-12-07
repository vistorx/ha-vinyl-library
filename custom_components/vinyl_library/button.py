"""Buttons: pick a Record, confirm it was played."""

from __future__ import annotations

from homeassistant.components.button import ButtonEntity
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
    if not entry.runtime_data.hosts_scope:
        return
    scope = library.scope_of(entry)
    async_add_entities(
        [
            PickButton(library, scope, "pick", rediscovery=False),
            PickButton(library, scope, "pick_rediscovery", rediscovery=True),
            WasPlayedButton(library, scope),
        ]
    )


class PickButton(ScopeEntity, ButtonEntity):
    def __init__(self, library: Library, scope: Scope, key: str, *, rediscovery: bool) -> None:
        super().__init__(library, scope, key)
        self._attr_translation_key = key
        self._rediscovery = rediscovery

    async def async_press(self) -> None:
        self._library.pick(self._scope_key, rediscovery=self._rediscovery)


class WasPlayedButton(ScopeEntity, ButtonEntity):
    """Logs a Play for the latest Pick."""

    _attr_translation_key = "was_played"

    def __init__(self, library: Library, scope: Scope) -> None:
        super().__init__(library, scope, "was_played")

    async def async_press(self) -> None:
        self._library.log_latest_pick(self._scope_key)
