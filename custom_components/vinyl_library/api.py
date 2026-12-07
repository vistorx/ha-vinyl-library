"""WebSocket API used by the panel."""

from __future__ import annotations

from typing import Any

import voluptuous as vol
from homeassistant.components import websocket_api
from homeassistant.core import HomeAssistant, callback
from homeassistant.exceptions import HomeAssistantError, ServiceValidationError
from homeassistant.util import dt as dt_util

from .const import DOMAIN
from .genres import genre_matches
from .library import ALL_ACCOUNTS, LIBRARY_KEY, Library, scope_key_of
from .models import Record
from .shelving import MODES


@callback
def async_register_commands(hass: HomeAssistant) -> None:
    websocket_api.async_register_command(hass, ws_scopes)
    websocket_api.async_register_command(hass, ws_records)
    websocket_api.async_register_command(hass, ws_record)
    websocket_api.async_register_command(hass, ws_pick)
    websocket_api.async_register_command(hass, ws_log_play)
    websocket_api.async_register_command(hass, ws_delete_play)
    websocket_api.async_register_command(hass, ws_plays)
    websocket_api.async_register_command(hass, ws_stats)
    websocket_api.async_register_command(hass, ws_shelving)
    websocket_api.async_register_command(hass, ws_set_setting)
    websocket_api.async_register_command(hass, ws_families)
    websocket_api.async_register_command(hass, ws_apply_preset)
    websocket_api.async_register_command(hass, ws_set_rayon)
    websocket_api.async_register_command(hass, ws_set_families)
    websocket_api.async_register_command(hass, ws_set_family_override)
    websocket_api.async_register_command(hass, ws_update_record)
    websocket_api.async_register_command(hass, ws_search_releases)
    websocket_api.async_register_command(hass, ws_add_record)
    websocket_api.async_register_command(hass, ws_remove_record)


def _library(hass: HomeAssistant) -> Library:
    return hass.data[LIBRARY_KEY]


def _scope_key(library: Library, msg: dict[str, Any]) -> str | None:
    key = msg.get("scope") or library.default_scope_key()
    return key if key in library.scopes() else None


def _record_payload(
    library: Library, scope_key: str, record: Record, ranks: dict[str, dict] | None = None
) -> dict[str, Any]:
    return library.record_details(scope_key, record, ranks)


def _scope_of_record(library: Library, record: Record) -> str:
    for scope in library.scopes().values():
        if record.account_id in library.account_ids(scope.key):
            return scope.key
    return library.default_scope_key() or ""


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/scopes"})
@callback
def ws_scopes(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict) -> None:
    library = _library(hass)
    connection.send_result(
        msg["id"],
        [
            {
                "key": scope.key,
                "name": scope.name,
                "is_group": scope.key.startswith("group:"),
                "accounts": [
                    {
                        "entry_id": entry.entry_id,
                        "account_id": entry.unique_id,
                        "username": entry.title,
                    }
                    for entry in scope.entries
                ],
                "shelving_mode": library.shelving_mode(scope.key),
                "rediscovery_share": library.rediscovery_share(scope.key),
            }
            for scope in library.scopes().values()
        ],
    )


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/records",
        vol.Optional("scope"): str,
        vol.Optional("query"): str,
        vol.Optional("genre"): str,
        vol.Optional("style"): str,
        vol.Optional("year"): int,
        vol.Optional("offset", default=0): vol.All(int, vol.Range(min=0)),
        vol.Optional("limit", default=50): vol.All(int, vol.Range(min=1, max=500)),
    }
)
@callback
def ws_records(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict) -> None:
    library = _library(hass)
    scope_key = _scope_key(library, msg)
    if scope_key is None:
        connection.send_error(msg["id"], websocket_api.ERR_NOT_FOUND, "Unknown scope")
        return
    query = msg.get("query", "").casefold()
    genre = msg.get("genre", "").casefold()
    style = msg.get("style", "").casefold()
    year = msg.get("year")
    matching = [
        record
        for record in library.records(scope_key)
        if (not query or query in record.title.casefold() or query in record.artist.casefold())
        and (not genre or genre_matches(record.genres, genre))
        and (not style or style in {s.casefold() for s in record.styles})
        and (year is None or record.year == year)
    ]
    matching.sort(key=lambda r: (r.artist.casefold(), r.year, r.title.casefold()))
    page = matching[msg["offset"] : msg["offset"] + msg["limit"]]
    ranks = library.shelf_ranks(scope_key)
    connection.send_result(
        msg["id"],
        {
            "total": len(matching),
            "records": [_record_payload(library, scope_key, r, ranks) for r in page],
        },
    )


@websocket_api.websocket_command(
    {vol.Required("type"): f"{DOMAIN}/record", vol.Required("key"): str}
)
@callback
def ws_record(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict) -> None:
    library = _library(hass)
    record = library.find_record(msg["key"])
    if record is None:
        connection.send_error(msg["id"], websocket_api.ERR_NOT_FOUND, "Unknown record")
        return
    scope_key = _scope_of_record(library, record)
    connection.send_result(
        msg["id"], _record_payload(library, scope_key, record, library.shelf_ranks(scope_key))
    )


def _guarded(func):
    """Turn a failure of the Library into a WebSocket error instead of a crash."""

    @callback
    def wrapper(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict) -> None:
        try:
            func(hass, connection, msg)
        except ServiceValidationError as err:
            connection.send_error(msg["id"], err.translation_key or "invalid", str(err))

    return wrapper


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/pick",
        vol.Optional("scope"): str,
        vol.Optional("genre"): str,
        vol.Optional("style"): str,
        vol.Optional("decade"): int,
        vol.Optional("not_played_days"): vol.All(int, vol.Range(min=0)),
        vol.Optional("rediscovery", default=False): bool,
    }
)
@_guarded
def ws_pick(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict) -> None:
    library = _library(hass)
    scope_key = _scope_key(library, msg)
    if scope_key is None:
        raise ServiceValidationError(translation_domain=DOMAIN, translation_key="unknown_scope")
    record = library.pick(
        scope_key,
        genre=msg.get("genre"),
        style=msg.get("style"),
        decade=msg.get("decade"),
        not_played_days=msg.get("not_played_days"),
        rediscovery=msg["rediscovery"],
    )
    connection.send_result(msg["id"], _record_payload(library, scope_key, record))


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/log_play",
        vol.Required("record"): str,
        vol.Optional("timestamp"): str,
    }
)
@_guarded
def ws_log_play(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict) -> None:
    when = None
    if msg.get("timestamp"):
        when = dt_util.parse_datetime(msg["timestamp"])
        if when is None:
            raise ServiceValidationError(
                translation_domain=DOMAIN, translation_key="invalid_timestamp"
            )
    play = _library(hass).log_play(msg["record"], when)
    connection.send_result(msg["id"], play.as_dict())


@websocket_api.websocket_command(
    {vol.Required("type"): f"{DOMAIN}/delete_play", vol.Required("play_id"): str}
)
@_guarded
def ws_delete_play(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict
) -> None:
    _library(hass).delete_play(msg["play_id"])
    connection.send_result(msg["id"], {})


@websocket_api.websocket_command(
    {vol.Required("type"): f"{DOMAIN}/plays", vol.Required("record"): str}
)
@callback
def ws_plays(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict) -> None:
    plays = _library(hass).plays.for_record(msg["record"])
    connection.send_result(msg["id"], [play.as_dict() for play in plays])


@websocket_api.websocket_command(
    {vol.Required("type"): f"{DOMAIN}/stats", vol.Optional("scope"): str}
)
@callback
def ws_stats(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict) -> None:
    library = _library(hass)
    scope_key = _scope_key(library, msg)
    if scope_key is None:
        connection.send_error(msg["id"], websocket_api.ERR_NOT_FOUND, "Unknown scope")
        return
    connection.send_result(msg["id"], library.stats(scope_key))


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/shelving",
        vol.Optional("scope"): str,
        vol.Optional("mode"): vol.In(MODES),
    }
)
@callback
def ws_shelving(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict) -> None:
    library = _library(hass)
    if msg.get("scope") == ALL_ACCOUNTS:
        first = library.default_scope_key()
        mode = msg.get("mode") or (library.shelving_mode(first) if first else "artist")
        connection.send_result(msg["id"], library.shelving_everything(mode))
        return
    scope_key = _scope_key(library, msg)
    if scope_key is None:
        connection.send_error(msg["id"], websocket_api.ERR_NOT_FOUND, "Unknown scope")
        return
    connection.send_result(msg["id"], library.shelving(scope_key, msg.get("mode")))


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/set_setting",
        vol.Required("scope"): str,
        vol.Required("name"): vol.In(["shelving_mode", "rediscovery_share"]),
        vol.Required("value"): vol.Any(str, int),
    }
)
@websocket_api.require_admin
@_guarded
def ws_set_setting(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict
) -> None:
    library = _library(hass)
    if msg["scope"] not in library.scopes():
        connection.send_error(msg["id"], websocket_api.ERR_NOT_FOUND, "Unknown scope")
        return
    library.set_setting(msg["scope"], msg["name"], msg["value"])
    connection.send_result(msg["id"], {})


def _failing(func):
    """Async handlers: report Library failures as WebSocket errors."""

    async def wrapper(
        hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict
    ) -> None:
        try:
            await func(hass, connection, msg)
        except ServiceValidationError as err:
            connection.send_error(msg["id"], err.translation_key or "invalid", str(err))
        except HomeAssistantError as err:
            connection.send_error(msg["id"], "unknown_error", str(err))

    return websocket_api.async_response(wrapper)


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/update_record",
        vol.Required("record"): str,
        vol.Optional("media_condition"): str,
        vol.Optional("sleeve_condition"): str,
        vol.Optional("notes"): str,
    }
)
@websocket_api.require_admin
@_failing
async def ws_update_record(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict
) -> None:
    record = await _library(hass).update_record(
        msg["record"], msg.get("media_condition"), msg.get("sleeve_condition"), msg.get("notes")
    )
    connection.send_result(msg["id"], record.as_dict())


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/search_releases",
        vol.Optional("scope"): str,
        vol.Optional("query"): str,
        vol.Optional("barcode"): str,
        vol.Optional("catno"): str,
    }
)
@websocket_api.require_admin
@_failing
async def ws_search_releases(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict
) -> None:
    library = _library(hass)
    scope_key = _scope_key(library, msg)
    if scope_key is None:
        raise ServiceValidationError(translation_domain=DOMAIN, translation_key="unknown_scope")
    results = await library.search_releases(
        scope_key, query=msg.get("query"), barcode=msg.get("barcode"), catno=msg.get("catno")
    )
    connection.send_result(msg["id"], results)


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/add_record",
        vol.Optional("scope"): str,
        vol.Optional("config_entry_id"): str,
        vol.Required("release_id"): vol.All(int, vol.Range(min=1)),
        vol.Optional("media_condition"): str,
        vol.Optional("sleeve_condition"): str,
        vol.Optional("notes"): str,
    }
)
@websocket_api.require_admin
@_failing
async def ws_add_record(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict
) -> None:
    library = _library(hass)
    if msg.get("config_entry_id") and not msg.get("scope"):
        entry = hass.config_entries.async_get_entry(msg["config_entry_id"])
        msg = {**msg, "scope": scope_key_of(entry)} if entry and entry.domain == DOMAIN else msg
    scope_key = _scope_key(library, msg)
    if scope_key is None:
        raise ServiceValidationError(translation_domain=DOMAIN, translation_key="unknown_scope")
    record = await library.add_record(
        msg["release_id"],
        scope_key,
        msg.get("config_entry_id"),
        msg.get("media_condition"),
        msg.get("sleeve_condition"),
        msg.get("notes"),
    )
    connection.send_result(msg["id"], record.as_dict() if record else None)


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/remove_record",
        vol.Required("record"): str,
        vol.Required("confirm"): bool,
    }
)
@websocket_api.require_admin
@_failing
async def ws_remove_record(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict
) -> None:
    await _library(hass).remove_record(msg["record"], msg["confirm"])
    connection.send_result(msg["id"], {})


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/families"})
@callback
def ws_families(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict) -> None:
    connection.send_result(msg["id"], _library(hass).families_overview())


@websocket_api.websocket_command(
    {vol.Required("type"): f"{DOMAIN}/apply_preset", vol.Required("preset"): str}
)
@websocket_api.require_admin
@_guarded
def ws_apply_preset(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict
) -> None:
    library = _library(hass)
    library.apply_preset(msg["preset"])
    connection.send_result(msg["id"], library.families_overview())


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/set_families",
        vol.Required("families"): list,
        vol.Optional("heavy_only"): bool,  # sent by panels older than 0.3; ignored
    }
)
@websocket_api.require_admin
@_guarded
def ws_set_families(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict
) -> None:
    library = _library(hass)
    library.set_families(msg["families"])
    connection.send_result(msg["id"], library.families_overview())


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/set_family_override",
        vol.Required("record"): str,
        vol.Required("family"): vol.Any(str, None),
    }
)
@websocket_api.require_admin
@_guarded
def ws_set_family_override(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict
) -> None:
    library = _library(hass)
    library.set_family_override(msg["record"], msg["family"])
    connection.send_result(msg["id"], {})


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/set_rayon",
        vol.Required("rayon"): str,
        vol.Required("enabled"): bool,
    }
)
@websocket_api.require_admin
@_guarded
def ws_set_rayon(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict
) -> None:
    library = _library(hass)
    library.set_rayon(msg["rayon"], msg["enabled"])
    connection.send_result(msg["id"], library.families_overview())
