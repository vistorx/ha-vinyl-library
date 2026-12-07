"""Vinyl Library: a Discogs vinyl Collection in Home Assistant."""

from __future__ import annotations

import voluptuous as vol
from homeassistant.config_entries import ConfigEntryState
from homeassistant.const import Platform
from homeassistant.core import HomeAssistant, ServiceCall
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers.typing import ConfigType

from .const import CONF_API_TOKEN, DOMAIN
from .coordinator import CollectionCoordinator, VinylLibraryConfigEntry
from .discogs import async_create_client

PLATFORMS = [Platform.SENSOR]

CONFIG_SCHEMA = cv.config_entry_only_config_schema(DOMAIN)

SERVICE_SYNC_NOW = "sync_now"
SYNC_NOW_SCHEMA = vol.Schema({vol.Optional("config_entry_id"): cv.string})


async def async_setup(hass: HomeAssistant, config: ConfigType) -> bool:
    async def sync_now(call: ServiceCall) -> None:
        wanted = call.data.get("config_entry_id")
        entries = [
            entry
            for entry in hass.config_entries.async_entries(DOMAIN)
            if entry.state is ConfigEntryState.LOADED and wanted in (None, entry.entry_id)
        ]
        if wanted and not entries:
            raise HomeAssistantError(f"No loaded Vinyl Library account with id {wanted}")
        for entry in entries:
            await entry.runtime_data.async_request_refresh()

    hass.services.async_register(DOMAIN, SERVICE_SYNC_NOW, sync_now, schema=SYNC_NOW_SCHEMA)
    return True


async def async_setup_entry(hass: HomeAssistant, entry: VinylLibraryConfigEntry) -> bool:
    client = async_create_client(hass, entry.data[CONF_API_TOKEN])
    coordinator = CollectionCoordinator(hass, entry, client)
    await coordinator.async_config_entry_first_refresh()
    entry.runtime_data = coordinator
    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    return True


async def async_unload_entry(hass: HomeAssistant, entry: VinylLibraryConfigEntry) -> bool:
    return await hass.config_entries.async_unload_platforms(entry, PLATFORMS)
