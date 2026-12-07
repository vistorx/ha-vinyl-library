"""WebSocket API used by the panel."""

from __future__ import annotations

from typing import Any

import voluptuous as vol
from homeassistant.components import websocket_api
from homeassistant.core import HomeAssistant, callback

from .const import DOMAIN
from .library import LIBRARY_KEY, Library
from .models import Record


@callback
def async_register_commands(hass: HomeAssistant) -> None:
    websocket_api.async_register_command(hass, ws_scopes)
    websocket_api.async_register_command(hass, ws_records)
    websocket_api.async_register_command(hass, ws_record)


def _library(hass: HomeAssistant) -> Library:
    return hass.data[LIBRARY_KEY]


def _scope_key(library: Library, msg: dict[str, Any]) -> str | None:
    key = msg.get("scope") or library.default_scope_key()
    return key if key in library.scopes() else None


def _record_payload(library: Library, record: Record) -> dict[str, Any]:
    return {**record.as_dict(), "owner": library.owner_name(record)}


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
        and (not genre or genre in {g.casefold() for g in record.genres})
        and (not style or style in {s.casefold() for s in record.styles})
        and (year is None or record.year == year)
    ]
    matching.sort(key=lambda r: (r.artist.casefold(), r.year, r.title.casefold()))
    page = matching[msg["offset"] : msg["offset"] + msg["limit"]]
    connection.send_result(
        msg["id"],
        {"total": len(matching), "records": [_record_payload(library, r) for r in page]},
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
    connection.send_result(msg["id"], _record_payload(library, record))
