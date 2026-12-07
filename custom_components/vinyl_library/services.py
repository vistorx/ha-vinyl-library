"""Home Assistant services."""

from __future__ import annotations

import voluptuous as vol
from homeassistant.config_entries import ConfigEntryState
from homeassistant.core import HomeAssistant, ServiceCall, ServiceResponse, SupportsResponse
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers import config_validation as cv

from .const import DOMAIN
from .library import LIBRARY_KEY, Library

SCOPE = {vol.Optional("config_entry_id"): cv.string}


def _library(hass: HomeAssistant) -> Library:
    return hass.data[LIBRARY_KEY]


def async_register_services(hass: HomeAssistant) -> None:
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

    async def pick(call: ServiceCall) -> ServiceResponse:
        library = _library(hass)
        scope = library.resolve_scope(call.data.get("config_entry_id"))
        record = library.pick(
            scope,
            genre=call.data.get("genre"),
            style=call.data.get("style"),
            decade=call.data.get("decade"),
            not_played_days=call.data.get("not_played_days"),
            rediscovery=call.data["rediscovery"],
        )
        return {"record": library.record_details(scope, record)}

    async def log_play(call: ServiceCall) -> ServiceResponse:
        play = _library(hass).log_play(call.data["record"], call.data.get("timestamp"))
        return {"play": play.as_dict()}

    async def delete_play(call: ServiceCall) -> None:
        _library(hass).delete_play(call.data["play_id"])

    async def get_shelving(call: ServiceCall) -> ServiceResponse:
        library = _library(hass)
        return library.shelving(library.resolve_scope(call.data.get("config_entry_id")))

    hass.services.async_register(DOMAIN, "sync_now", sync_now, schema=vol.Schema(SCOPE))
    hass.services.async_register(
        DOMAIN,
        "pick",
        pick,
        schema=vol.Schema(
            {
                **SCOPE,
                vol.Optional("genre"): cv.string,
                vol.Optional("style"): cv.string,
                vol.Optional("decade"): vol.All(int, vol.Range(min=1900, max=2100)),
                vol.Optional("not_played_days"): vol.All(int, vol.Range(min=0)),
                vol.Optional("rediscovery", default=False): cv.boolean,
            }
        ),
        supports_response=SupportsResponse.OPTIONAL,
    )
    hass.services.async_register(
        DOMAIN,
        "log_play",
        log_play,
        schema=vol.Schema(
            {vol.Required("record"): cv.string, vol.Optional("timestamp"): cv.datetime}
        ),
        supports_response=SupportsResponse.OPTIONAL,
    )
    hass.services.async_register(
        DOMAIN, "delete_play", delete_play, schema=vol.Schema({vol.Required("play_id"): cv.string})
    )
    hass.services.async_register(
        DOMAIN,
        "get_shelving",
        get_shelving,
        schema=vol.Schema(SCOPE),
        supports_response=SupportsResponse.ONLY,
    )
