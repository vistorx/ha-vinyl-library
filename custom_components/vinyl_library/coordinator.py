"""Per-Account cache of the Collection."""

from __future__ import annotations

import logging

from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.helpers.update_coordinator import DataUpdateCoordinator, UpdateFailed

from .const import CONF_USERNAME
from .discogs import DiscogsClient, DiscogsError
from .models import Record

_LOGGER = logging.getLogger(__name__)

type VinylLibraryConfigEntry = ConfigEntry[CollectionCoordinator]


class CollectionCoordinator(DataUpdateCoordinator[list[Record]]):
    """Holds the Records of one Account."""

    config_entry: VinylLibraryConfigEntry

    def __init__(
        self, hass: HomeAssistant, entry: VinylLibraryConfigEntry, client: DiscogsClient
    ) -> None:
        super().__init__(hass, _LOGGER, config_entry=entry, name=entry.title, update_interval=None)
        self.client = client

    async def _async_update_data(self) -> list[Record]:
        try:
            return await self.client.async_get_collection(self.config_entry.data[CONF_USERNAME])
        except DiscogsError as err:
            raise UpdateFailed(str(err)) from err
