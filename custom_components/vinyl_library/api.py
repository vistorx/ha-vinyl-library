"""WebSocket API used by the panel."""

from __future__ import annotations

from typing import Any

import voluptuous as vol
from homeassistant.components import websocket_api
from homeassistant.config_entries import ConfigEntryState
from homeassistant.core import HomeAssistant, callback
from homeassistant.exceptions import HomeAssistantError, ServiceValidationError
from homeassistant.util import dt as dt_util

from .const import DOMAIN
from .daily import KINDS
from .filters import MAX_VALUES, Filters
from .library import ALL_ACCOUNTS, LIBRARY_KEY, Library
from .models import Record
from .shelving import MODES


@callback
def async_register_commands(hass: HomeAssistant) -> None:
    websocket_api.async_register_command(hass, ws_scopes)
    websocket_api.async_register_command(hass, ws_sync)
    websocket_api.async_register_command(hass, ws_records)
    websocket_api.async_register_command(hass, ws_record)
    websocket_api.async_register_command(hass, ws_facets)
    websocket_api.async_register_command(hass, ws_daily)
    websocket_api.async_register_command(hass, ws_daily_pick)
    websocket_api.async_register_command(hass, ws_daily_played)
    websocket_api.async_register_command(hass, ws_subscribe_daily)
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
    websocket_api.async_register_command(hass, ws_sort_artists)
    websocket_api.async_register_command(hass, ws_set_sort_override)
    websocket_api.async_register_command(hass, ws_update_record)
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


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/sync"})
@websocket_api.async_response
async def ws_sync(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict
) -> None:
    """Pull every Collection from Discogs now, and say what changed."""
    added = removed = 0
    failed = []
    for entry in hass.config_entries.async_entries(DOMAIN):
        if entry.state is not ConfigEntryState.LOADED:
            failed.append(entry.title)
            continue
        coordinator = entry.runtime_data
        before = {record.key for record in coordinator.data}
        await coordinator.async_refresh()
        if not coordinator.last_update_success:
            failed.append(entry.title)
            continue
        after = {record.key for record in coordinator.data}
        added += len(after - before)
        removed += len(before - after)
    connection.send_result(msg["id"], {"added": added, "removed": removed, "failed": failed})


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


def _values(kind):
    return vol.All([kind], vol.Length(max=MAX_VALUES))


FILTER_FIELDS = {
    vol.Optional("genres"): _values(str),
    vol.Optional("styles"): _values(str),
    vol.Optional("owners"): _values(str),
    vol.Optional("decades"): _values(int),
    vol.Optional("formats"): _values(str),
    # The single-value forms of panels older than 0.5 still work.
    vol.Optional("genre"): str,
    vol.Optional("style"): str,
    vol.Optional("decade"): int,
}


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/records",
        vol.Optional("scope"): str,
        vol.Optional("query"): str,
        vol.Optional("year"): int,
        **FILTER_FIELDS,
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
    filters = Filters.from_message(msg)
    matching = [record for record in library.records(scope_key) if filters.matches(record)]
    matching.sort(key=library.sorter().order)
    page = matching[msg["offset"] : msg["offset"] + msg["limit"]]
    ranks = library.shelf_ranks(scope_key)
    connection.send_result(
        msg["id"],
        {
            "total": len(matching),
            "records": [_record_payload(library, scope_key, r, ranks) for r in page],
        },
    )


DAILY_FIELDS = {vol.Required("kind"): vol.In(KINDS), vol.Optional("scope"): str}


def _daily_scope(hass: HomeAssistant, connection, msg: dict) -> tuple[Library, str] | None:
    library = _library(hass)
    scope_key = _scope_key(library, msg)
    if scope_key is None:
        connection.send_error(msg["id"], websocket_api.ERR_NOT_FOUND, "Unknown scope")
        return None
    return library, scope_key


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/daily", **DAILY_FIELDS})
@callback
def ws_daily(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict) -> None:
    if (found := _daily_scope(hass, connection, msg)) is not None:
        library, scope_key = found
        connection.send_result(msg["id"], library.daily_state(scope_key, msg["kind"]))


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/daily_pick", **DAILY_FIELDS})
@callback
def ws_daily_pick(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict
) -> None:
    if (found := _daily_scope(hass, connection, msg)) is not None:
        library, scope_key = found
        try:
            connection.send_result(msg["id"], library.daily_pick(scope_key, msg["kind"]))
        except ServiceValidationError as err:
            connection.send_error(msg["id"], err.translation_key or "invalid", str(err))


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/daily_played", **DAILY_FIELDS})
@callback
def ws_daily_played(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict
) -> None:
    if (found := _daily_scope(hass, connection, msg)) is not None:
        library, scope_key = found
        try:
            connection.send_result(msg["id"], library.daily_played(scope_key, msg["kind"]))
        except ServiceValidationError as err:
            connection.send_error(msg["id"], err.translation_key or "invalid", str(err))


@websocket_api.websocket_command(
    {vol.Required("type"): f"{DOMAIN}/subscribe_daily", **DAILY_FIELDS}
)
@callback
def ws_subscribe_daily(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict
) -> None:
    """A card follows its record: the current state first, then every change."""
    if (found := _daily_scope(hass, connection, msg)) is None:
        return
    library, scope_key = found

    @callback
    def send(state: dict) -> None:
        connection.send_message(websocket_api.event_message(msg["id"], state))

    connection.send_result(msg["id"])
    connection.subscriptions[msg["id"]] = library.subscribe_daily(scope_key, msg["kind"], send)


@websocket_api.websocket_command(
    {vol.Required("type"): f"{DOMAIN}/facets", vol.Optional("scope"): str}
)
@callback
def ws_facets(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict) -> None:
    library = _library(hass)
    scope_key = _scope_key(library, msg)
    if scope_key is None:
        connection.send_error(msg["id"], websocket_api.ERR_NOT_FOUND, "Unknown scope")
        return
    connection.send_result(msg["id"], library.facets(scope_key))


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
        **FILTER_FIELDS,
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
        filters=Filters.from_message(msg),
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


@websocket_api.websocket_command({vol.Required("type"): f"{DOMAIN}/sort_artists"})
@callback
def ws_sort_artists(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict
) -> None:
    connection.send_result(msg["id"], {"artists": _library(hass).sort_artists()})


@websocket_api.websocket_command(
    {
        vol.Required("type"): f"{DOMAIN}/set_sort_override",
        vol.Required("key"): str,
        vol.Optional("name"): vol.Any(str, None),
        vol.Optional("trigram"): vol.Any(str, None),
    }
)
@websocket_api.require_admin
@_guarded
def ws_set_sort_override(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict
) -> None:
    _library(hass).set_sort_override(msg["key"], msg.get("name"), msg.get("trigram"))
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
