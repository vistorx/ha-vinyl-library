"""Per-Account cache of the Collection."""

from __future__ import annotations

import logging

from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import ConfigEntryAuthFailed
from homeassistant.helpers.update_coordinator import DataUpdateCoordinator, UpdateFailed

from .const import CONF_GROUP, CONF_USERNAME, UPDATE_INTERVAL
from .discogs import DiscogsAuthError, DiscogsClient, DiscogsError
from .models import Record

_LOGGER = logging.getLogger(__name__)


def scope_key_of_entry(entry: ConfigEntry) -> str:
    group = str(entry.options.get(CONF_GROUP, "")).strip()
    return f"group:{group.casefold()}" if group else f"account:{entry.entry_id}"


type VinylLibraryConfigEntry = ConfigEntry[CollectionCoordinator]


class CollectionCoordinator(DataUpdateCoordinator[list[Record]]):
    """Holds the Records of one Account."""

    config_entry: VinylLibraryConfigEntry

    def __init__(
        self, hass: HomeAssistant, entry: VinylLibraryConfigEntry, client: DiscogsClient
    ) -> None:
        super().__init__(
            hass, _LOGGER, config_entry=entry, name=entry.title, update_interval=UPDATE_INTERVAL
        )
        self.client = client
        self.hosts_scope = False
        self.scope_key = scope_key_of_entry(entry)

    async def _async_update_data(self) -> list[Record]:
        try:
            return await self.client.async_get_collection(
                self.config_entry.data[CONF_USERNAME], str(self.config_entry.unique_id)
            )
        except DiscogsAuthError as err:
            raise ConfigEntryAuthFailed(str(err)) from err
        except DiscogsError as err:
            raise UpdateFailed(str(err)) from err
