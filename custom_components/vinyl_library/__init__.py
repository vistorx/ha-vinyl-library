"""Vinyl Library: a Discogs vinyl Collection in Home Assistant."""

from __future__ import annotations

import voluptuous as vol
from homeassistant.config_entries import ConfigEntryState
from homeassistant.const import Platform
from homeassistant.core import HomeAssistant, ServiceCall, callback
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers.typing import ConfigType

from .api import async_register_commands
from .const import CONF_API_TOKEN, DOMAIN
from .coordinator import CollectionCoordinator, VinylLibraryConfigEntry
from .discogs import async_create_client
from .library import LIBRARY_KEY, Library, scope_key_of

PLATFORMS = [Platform.SENSOR]

CONFIG_SCHEMA = cv.config_entry_only_config_schema(DOMAIN)

SERVICE_SYNC_NOW = "sync_now"
SYNC_NOW_SCHEMA = vol.Schema({vol.Optional("config_entry_id"): cv.string})


async def async_setup(hass: HomeAssistant, config: ConfigType) -> bool:
    library = Library(hass)
    await library.async_load()
    hass.data[LIBRARY_KEY] = library
    async_register_commands(hass)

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
    library: Library = hass.data[LIBRARY_KEY]
    client = async_create_client(hass, entry.data[CONF_API_TOKEN])
    coordinator = CollectionCoordinator(hass, entry, client)
    await coordinator.async_config_entry_first_refresh()
    entry.runtime_data = coordinator
    entry.async_on_unload(coordinator.async_add_listener(library.notify))
    entry.async_on_unload(entry.add_update_listener(_reload_every_account))
    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    library.notify()
    return True


async def async_unload_entry(hass: HomeAssistant, entry: VinylLibraryConfigEntry) -> bool:
    unloaded = await hass.config_entries.async_unload_platforms(entry, PLATFORMS)
    hass.data[LIBRARY_KEY].notify()
    return unloaded


async def async_remove_entry(hass: HomeAssistant, entry: VinylLibraryConfigEntry) -> None:
    """The Group's entities may have been hosted by this Account: let the others take over."""
    _reload_others(hass, entry)


@callback
def _reload_others(hass: HomeAssistant, removed: VinylLibraryConfigEntry | None = None) -> None:
    for other in hass.config_entries.async_entries(DOMAIN):
        if removed is None or (
            other.entry_id != removed.entry_id and scope_key_of(other) == scope_key_of(removed)
        ):
            hass.config_entries.async_schedule_reload(other.entry_id)


async def _reload_every_account(hass: HomeAssistant, entry: VinylLibraryConfigEntry) -> None:
    """Options changed (for instance the Group): re-elect which Account hosts what."""
    _reload_others(hass)
