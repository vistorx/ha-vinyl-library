"""Vinyl Library: a Discogs vinyl Collection in Home Assistant."""

from __future__ import annotations

from datetime import datetime, timedelta

from homeassistant.const import EVENT_HOMEASSISTANT_STOP, Platform
from homeassistant.core import Event, HomeAssistant, callback
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers import device_registry as dr
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.event import async_track_time_interval
from homeassistant.helpers.typing import ConfigType

from .api import async_register_commands
from .const import CONF_API_TOKEN, DOMAIN
from .coordinator import CollectionCoordinator, VinylLibraryConfigEntry
from .discogs import async_create_client
from .library import LIBRARY_KEY, Library, scope_key_of
from .panel import async_register_panel
from .services import async_register_services

PLATFORMS = [
    Platform.SENSOR,
    Platform.IMAGE,
    Platform.BUTTON,
    Platform.SELECT,
    Platform.NUMBER,
    Platform.TIME,
]

CONFIG_SCHEMA = cv.config_entry_only_config_schema(DOMAIN)


async def async_setup(hass: HomeAssistant, config: ConfigType) -> bool:
    library = Library(hass)
    await library.async_load()
    hass.data[LIBRARY_KEY] = library
    _schedule_night_picks(hass, library)
    async_register_commands(hass)

    async_register_services(hass)
    await async_register_panel(hass)
    return True


def _schedule_night_picks(hass: HomeAssistant, library: Library) -> None:
    """Look every minute whether a night pick is due (this also catches up after a restart)."""

    @callback
    def tick(now: datetime) -> None:
        library.daily_tick(now)

    cancel = async_track_time_interval(hass, tick, timedelta(minutes=1))

    @callback
    def learn(_now: datetime) -> None:
        """A few artists at a time, in the background: the screens never wait for Discogs."""
        hass.async_create_background_task(
            library.async_resolve_sort_info(), "vinyl_library_sort_info"
        )

    cancel_learning = async_track_time_interval(hass, learn, timedelta(minutes=2))

    @callback
    def stop(_event: Event) -> None:
        cancel()
        cancel_learning()

    hass.bus.async_listen_once(EVENT_HOMEASSISTANT_STOP, stop)


async def async_setup_entry(hass: HomeAssistant, entry: VinylLibraryConfigEntry) -> bool:
    library: Library = hass.data[LIBRARY_KEY]
    client = async_create_client(hass, entry.data[CONF_API_TOKEN])
    coordinator = CollectionCoordinator(hass, entry, client)
    await coordinator.async_config_entry_first_refresh()
    entry.runtime_data = coordinator
    coordinator.hosts_scope = library.claim_host(entry)
    entry.async_on_unload(coordinator.async_add_listener(library.notify))
    entry.async_on_unload(entry.add_update_listener(_options_changed))
    _remove_stale_entities(hass, entry, coordinator.scope_key)
    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    library.notify()
    library.reelect(coordinator.scope_key)
    return True


async def async_unload_entry(hass: HomeAssistant, entry: VinylLibraryConfigEntry) -> bool:
    library: Library = hass.data[LIBRARY_KEY]
    scope_key = entry.runtime_data.scope_key
    unloaded = await hass.config_entries.async_unload_platforms(entry, PLATFORMS)
    if unloaded:
        library.release_host(entry, scope_key)
        library.notify()
        library.reelect(scope_key)
    return unloaded


async def async_remove_entry(hass: HomeAssistant, entry: VinylLibraryConfigEntry) -> None:
    """The Group's entities may have been hosted by this Account: let the others take over."""
    hass.data[LIBRARY_KEY].reelect(scope_key_of(entry))


async def _options_changed(hass: HomeAssistant, entry: VinylLibraryConfigEntry) -> None:
    """A change of Group re-elects the hosts of the old and the new scope; formats just refresh."""
    old = entry.runtime_data.scope_key
    if scope_key_of(entry) == old:
        hass.data[LIBRARY_KEY].notify()  # the formats left out show or hide records at once
        return
    hass.config_entries.async_schedule_reload(entry.entry_id)
    for other in hass.config_entries.async_entries(DOMAIN):
        if other.entry_id != entry.entry_id and scope_key_of(other) in (old, scope_key_of(entry)):
            hass.config_entries.async_schedule_reload(other.entry_id)


@callback
def _remove_stale_entities(
    hass: HomeAssistant, entry: VinylLibraryConfigEntry, scope_key: str
) -> None:
    """Entities of a scope this Account no longer belongs to would linger as orphans."""
    entities = er.async_get(hass)
    for entity in er.async_entries_for_config_entry(entities, entry.entry_id):
        if not entity.unique_id.startswith(f"{scope_key}_"):
            entities.async_remove(entity.entity_id)
    devices = dr.async_get(hass)
    for device in dr.async_entries_for_config_entry(devices, entry.entry_id):
        if (DOMAIN, scope_key) not in device.identifiers:
            devices.async_update_device(device.id, remove_config_entry_id=entry.entry_id)
