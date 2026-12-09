"""The daily picks: one Record per kind (random, rediscovery) that a card shows all day.

A card shows the Record picked for its Collection, marks it as played, and asks for another one.
A new one is picked every night. The state survives a restart.
"""

import asyncio
from datetime import datetime, timedelta

import pytest
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import ServiceValidationError
from homeassistant.util import dt as dt_util
from pytest_homeassistant_custom_component.common import (
    async_capture_events,
    async_fire_time_changed,
)
from pytest_homeassistant_custom_component.test_util.aiohttp import AiohttpClientMocker

from custom_components.vinyl_library.library import LIBRARY_KEY

from .discogs_fixtures import release_item
from .helpers import add_account, call_ws, entity_id_of, mock_collection

KINDS = ("random", "rediscovery")


def _items(n: int) -> list[dict]:
    return [release_item(i, 100 + i, f"Album {i}", f"Artist {i}") for i in range(1, n + 1)]


async def _setup(hass, aioclient_mock, n=6):
    mock_collection(aioclient_mock, _items(n))
    await add_account(hass)
    return hass.data[LIBRARY_KEY]


async def _send(hass, ws, message):
    """`ws` is the fixture, or a client opened before the clock was moved (its token would expire)."""
    if hasattr(ws, "send_json_auto_id"):
        await ws.send_json_auto_id(message)
        return await ws.receive_json()
    return await call_ws(ws, hass, message)


async def _daily(hass, ws, kind="random", scope=None, **extra):
    msg = {"type": "vinyl_library/daily", "kind": kind, **extra}
    if scope:
        msg["scope"] = scope
    return await _send(hass, ws, msg)


async def _do(hass, ws, command, kind="random"):
    answer = await _send(hass, ws, {"type": f"vinyl_library/{command}", "kind": kind})
    assert answer["success"], answer
    return answer["result"]


def _local(hour: int, minute: int = 0, day: int = 8) -> datetime:
    return dt_util.as_utc(datetime(2026, 12, day, hour, minute, tzinfo=dt_util.DEFAULT_TIME_ZONE))


# ------------------------------------------------------------------ what a card reads


@pytest.mark.parametrize("kind", KINDS)
async def test_there_is_always_a_record_to_show_without_pressing_anything(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker, kind
) -> None:
    await _setup(hass, aioclient_mock)

    answer = await _daily(hass, hass_ws_client, kind)

    assert answer["success"], answer
    state = answer["result"]
    assert state["kind"] == kind
    assert state["record"]["title"].startswith("Album ")
    assert state["played"] is False
    assert state["picked_at"]


async def test_the_record_shown_does_not_change_until_asked(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker
) -> None:
    await _setup(hass, aioclient_mock, 12)

    first = (await _daily(hass, hass_ws_client))["result"]["record"]["key"]

    for _ in range(5):
        assert (await _daily(hass, hass_ws_client))["result"]["record"]["key"] == first


async def test_the_record_comes_with_its_shelf_and_how_often_it_was_played(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker
) -> None:
    library = await _setup(hass, aioclient_mock)

    record = (await _daily(hass, hass_ws_client))["result"]["record"]

    assert record["shelf"]["section"]
    assert 1 <= record["shelf"]["rank"] <= record["shelf"]["of"]
    assert record["play_count"] == 0
    assert record["last_played"] is None
    library.log_play(record["key"], dt_util.utcnow() - timedelta(days=200))
    again = (await _do(hass, hass_ws_client, "daily"))["record"]
    assert again["play_count"] == 1
    assert again["last_played"]


async def test_the_two_kinds_are_independent(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker
) -> None:
    await _setup(hass, aioclient_mock, 12)
    rediscovery = (await _daily(hass, hass_ws_client, "rediscovery"))["result"]["record"]["key"]
    random_key = (await _daily(hass, hass_ws_client, "random"))["result"]["record"]["key"]
    while random_key == rediscovery:  # one record shown twice would be played twice, rightly
        random_key = (await _do(hass, hass_ws_client, "daily_pick", "random"))["record"]["key"]

    await _do(hass, hass_ws_client, "daily_played", "rediscovery")

    state = (await _daily(hass, hass_ws_client, "random"))["result"]
    assert state["played"] is False
    assert state["record"]["key"] == random_key


async def test_the_same_record_shown_by_both_kinds_is_played_in_both(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker
) -> None:
    await _setup(hass, aioclient_mock, 1)
    await _daily(hass, hass_ws_client, "random")
    await _daily(hass, hass_ws_client, "rediscovery")

    await _do(hass, hass_ws_client, "daily_played", "random")

    assert (await _daily(hass, hass_ws_client, "rediscovery"))["result"]["played"] is True


# ------------------------------------------------------------------ asking for another one


async def test_asking_for_another_one_never_gives_the_same_record_when_there_is_a_choice(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker
) -> None:
    await _setup(hass, aioclient_mock, 3)
    current = (await _daily(hass, hass_ws_client))["result"]["record"]["key"]

    for _ in range(15):
        new = (await _do(hass, hass_ws_client, "daily_pick"))["record"]["key"]
        assert new != current
        current = new


async def test_a_collection_of_one_record_gives_that_record_again(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker
) -> None:
    await _setup(hass, aioclient_mock, 1)

    first = (await _daily(hass, hass_ws_client))["result"]["record"]["key"]
    again = (await _do(hass, hass_ws_client, "daily_pick"))["record"]["key"]

    assert again == first


async def test_the_rediscovery_kind_only_picks_records_never_played_or_played_longest_ago(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker
) -> None:
    library = await _setup(hass, aioclient_mock, 10)
    keys = [r.key for r in library.records(library.default_scope_key())]
    now = dt_util.utcnow()
    for age, key in enumerate(keys[1:], start=1):  # keys[0] is never played; keys[1] is the oldest
        library.log_play(key, now - timedelta(days=1000 - age * 50 if age > 1 else 5000))
    allowed = {keys[0], keys[1]}

    for _ in range(20):
        picked = (await _do(hass, hass_ws_client, "daily_pick", "rediscovery"))["record"]["key"]
        assert picked in allowed


async def test_asking_for_another_one_clears_the_played_mark(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker
) -> None:
    await _setup(hass, aioclient_mock)
    await _do(hass, hass_ws_client, "daily_played")

    state = await _do(hass, hass_ws_client, "daily_pick")

    assert state["played"] is False


# ------------------------------------------------------------------ marking as played


async def test_marking_as_played_logs_a_play_of_that_record_and_remembers_it(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker
) -> None:
    library = await _setup(hass, aioclient_mock)
    key = (await _daily(hass, hass_ws_client))["result"]["record"]["key"]

    state = await _do(hass, hass_ws_client, "daily_played")

    assert state["played"] is True
    assert state["record"]["key"] == key
    assert state["record"]["play_count"] == 1
    assert [p.record_key for p in library.plays._plays] == [key]
    assert (await _daily(hass, hass_ws_client))["result"]["played"] is True


async def test_marking_as_played_twice_logs_only_one_play(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker
) -> None:
    library = await _setup(hass, aioclient_mock)
    await _daily(hass, hass_ws_client)

    await _do(hass, hass_ws_client, "daily_played")
    state = await _do(hass, hass_ws_client, "daily_played")

    assert state["played"] is True
    assert len(library.plays._plays) == 1


async def test_a_play_logged_some_other_way_marks_the_record_as_played_too(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker
) -> None:
    library = await _setup(hass, aioclient_mock, 6)
    shown = (await _daily(hass, hass_ws_client))["result"]["record"]["key"]
    other = next(r.key for r in library.records(library.default_scope_key()) if r.key != shown)

    library.log_play(other)
    assert (await _daily(hass, hass_ws_client))["result"]["played"] is False

    await hass.services.async_call("vinyl_library", "log_play", {"record": shown}, blocking=True)
    assert (await _daily(hass, hass_ws_client))["result"]["played"] is True


async def test_a_past_play_of_the_record_does_not_count_as_played_today(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker
) -> None:
    library = await _setup(hass, aioclient_mock)
    shown = (await _daily(hass, hass_ws_client))["result"]["record"]["key"]

    library.log_play(shown, dt_util.utcnow() - timedelta(days=30))

    assert (await _daily(hass, hass_ws_client))["result"]["played"] is False


# ------------------------------------------------------------------ the night
# These tests move the clock, so they talk to the library directly: a WebSocket token does not
# survive time travel.


def _state(library, kind="random"):
    return library.daily_state(library.default_scope_key(), kind)


async def test_a_new_record_is_picked_every_night_at_the_chosen_time(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker, freezer
) -> None:
    freezer.move_to(_local(1, 0))
    library = await _setup(hass, aioclient_mock, 40)
    scope = library.default_scope_key()
    first = _state(library)
    library.daily_played(scope, "random")

    freezer.move_to(_local(3, 59))
    library.daily_tick()
    assert _state(library)["picked_at"] == first["picked_at"]
    assert _state(library)["played"] is True

    freezer.move_to(_local(4, 1))
    library.daily_tick()
    night = _state(library)
    assert night["picked_at"] != first["picked_at"]
    assert night["played"] is False

    freezer.move_to(_local(9, 30))
    library.daily_tick()  # once is enough for a day
    assert _state(library) == night


async def test_the_night_pick_is_announced_as_automatic_with_its_kind(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker, freezer
) -> None:
    freezer.move_to(_local(1, 0))
    library = await _setup(hass, aioclient_mock)
    _state(library, "random")
    _state(library, "rediscovery")
    events = async_capture_events(hass, "vinyl_library_pick")

    freezer.move_to(_local(4, 5))
    library.daily_tick()
    await hass.async_block_till_done()

    assert sorted(e.data["kind"] for e in events) == ["random", "rediscovery"]
    assert all(e.data["automatic"] is True and e.data["title"] for e in events)
    assert {e.data["rediscovery"] for e in events} == {True, False}


async def test_a_pick_asked_by_hand_is_not_announced_as_automatic(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker
) -> None:
    await _setup(hass, aioclient_mock)
    await _daily(hass, hass_ws_client)
    events = async_capture_events(hass, "vinyl_library_pick")

    await _do(hass, hass_ws_client, "daily_pick", "rediscovery")
    await hass.async_block_till_done()

    assert [(e.data["kind"], e.data["automatic"]) for e in events] == [("rediscovery", False)]


async def test_a_morning_start_after_the_night_picks_again(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker, freezer
) -> None:
    """Home Assistant was off at 04:00: the new record comes as soon as it is back."""
    freezer.move_to(_local(22, 0, day=7))
    library = await _setup(hass, aioclient_mock, 40)
    before = _state(library)

    freezer.move_to(_local(7, 0, day=8))
    library.daily_tick()

    assert _state(library)["picked_at"] != before["picked_at"]


async def test_a_record_picked_by_hand_after_the_time_is_not_replaced_the_same_day(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker, freezer
) -> None:
    freezer.move_to(_local(22, 0, day=7))
    library = await _setup(hass, aioclient_mock, 40)
    scope = library.default_scope_key()
    _state(library)
    freezer.move_to(_local(5, 0, day=8))
    chosen = library.daily_pick(scope, "random")

    freezer.move_to(_local(6, 0, day=8))
    library.daily_tick()

    assert _state(library) == chosen


async def test_the_clock_of_home_assistant_triggers_the_night_pick(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker, freezer
) -> None:
    freezer.move_to(_local(3, 0))
    library = await _setup(hass, aioclient_mock, 40)
    before = _state(library)["picked_at"]

    freezer.move_to(_local(4, 1))
    async_fire_time_changed(hass, _local(4, 1))
    await hass.async_block_till_done()

    assert _state(library)["picked_at"] != before


async def test_the_time_of_the_night_pick_is_a_setting_with_a_time_entity(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker, freezer
) -> None:
    freezer.move_to(_local(1, 0))
    library = await _setup(hass, aioclient_mock, 40)
    entity = entity_id_of(hass, "time", "daily_pick_time")
    assert hass.states.get(entity).state == "04:00:00"
    before = _state(library)["picked_at"]

    await hass.services.async_call(
        "time", "set_value", {"entity_id": entity, "time": "06:30:00"}, blocking=True
    )
    freezer.move_to(_local(5, 0))
    library.daily_tick()
    assert _state(library)["picked_at"] == before  # not yet 06:30
    freezer.move_to(_local(6, 31))
    library.daily_tick()

    assert hass.states.get(entity).state == "06:30:00"
    assert _state(library)["picked_at"] != before


@pytest.mark.parametrize("bad", ["25:00", "4h", "", 4, "04:60"])
async def test_a_bad_time_is_refused(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker, bad
) -> None:
    library = await _setup(hass, aioclient_mock)

    with pytest.raises(ServiceValidationError):
        library.set_setting(library.default_scope_key(), "daily_pick_time", bad)


# ------------------------------------------------------------------ surviving a restart


async def test_the_state_is_saved(
    hass: HomeAssistant, hass_ws_client, hass_storage, aioclient_mock: AiohttpClientMocker, freezer
) -> None:
    await _setup(hass, aioclient_mock)
    key = (await _daily(hass, hass_ws_client))["result"]["record"]["key"]
    await _do(hass, hass_ws_client, "daily_played")

    freezer.tick(timedelta(seconds=10))
    async_fire_time_changed(hass)
    await hass.async_block_till_done()

    slot = next(iter(hass_storage["vinyl_library.daily"]["data"].values()))["random"]
    assert slot["record"] == key
    assert slot["played"] is True


async def test_the_state_comes_back_after_a_restart(
    hass: HomeAssistant, hass_ws_client, hass_storage, aioclient_mock: AiohttpClientMocker
) -> None:
    mock_collection(aioclient_mock, _items(6))
    now = dt_util.utcnow().isoformat()
    hass_storage["vinyl_library.daily"] = {
        "version": 1,
        "minor_version": 1,
        "key": "vinyl_library.daily",
        "data": {"group:home": {"random": {"record": "1234:4", "played": True, "picked_at": now}}},
    }
    await add_account(hass, group="Home")

    state = (await _daily(hass, hass_ws_client))["result"]

    assert state["record"]["key"] == "1234:4"
    assert state["played"] is True
    assert state["picked_at"] == now


async def test_a_saved_record_that_left_the_collection_is_replaced(
    hass: HomeAssistant, hass_ws_client, hass_storage, aioclient_mock: AiohttpClientMocker
) -> None:
    mock_collection(aioclient_mock, _items(6))
    hass_storage["vinyl_library.daily"] = {
        "version": 1,
        "minor_version": 1,
        "key": "vinyl_library.daily",
        "data": {
            "group:home": {
                "random": {
                    "record": "1234:999",
                    "played": True,
                    "picked_at": dt_util.utcnow().isoformat(),
                }
            }
        },
    }
    await add_account(hass, group="Home")

    state = (await _daily(hass, hass_ws_client))["result"]

    assert state["record"]["key"] != "1234:999"
    assert state["played"] is False


# ------------------------------------------------------------------ errors and live updates


async def test_an_unknown_kind_or_collection_is_refused(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker
) -> None:
    await _setup(hass, aioclient_mock)

    assert (await _daily(hass, hass_ws_client, "loud"))["success"] is False
    assert (await _daily(hass, hass_ws_client, "random", scope="nope"))["success"] is False


async def test_an_empty_collection_has_nothing_to_show_instead_of_an_error(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker
) -> None:
    await _setup(hass, aioclient_mock, 0)

    answer = await _daily(hass, hass_ws_client)

    assert answer["success"] is True
    assert answer["result"]["record"] is None
    assert answer["result"]["played"] is False


async def test_a_card_is_told_when_the_record_changes(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker
) -> None:
    await _setup(hass, aioclient_mock, 12)
    client = await hass_ws_client(hass)
    await client.send_json_auto_id({"type": "vinyl_library/subscribe_daily", "kind": "random"})
    confirmation = await client.receive_json()
    assert confirmation["success"] is True
    first = await client.receive_json()
    assert first["event"]["record"]["title"]

    other = await hass_ws_client(hass)
    await other.send_json_auto_id({"type": "vinyl_library/daily_played", "kind": "random"})
    await other.receive_json()
    updated = await client.receive_json()

    assert updated["event"]["played"] is True
    assert updated["event"]["record"]["key"] == first["event"]["record"]["key"]


async def test_a_card_is_not_told_about_the_other_kind(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker
) -> None:
    await _setup(hass, aioclient_mock, 12)
    client = await hass_ws_client(hass)
    await client.send_json_auto_id({"type": "vinyl_library/subscribe_daily", "kind": "random"})
    await client.receive_json()
    first = await client.receive_json()

    # Marking a record as played marks every pick of it: make sure the other kind shows another one.
    scope = hass.data[LIBRARY_KEY].default_scope_key()
    while (
        hass.data[LIBRARY_KEY].daily_state(scope, "rediscovery")["record"]["key"]
        == (first["event"]["record"]["key"])
    ):
        hass.data[LIBRARY_KEY].daily_pick(scope, "rediscovery")

    other = await hass_ws_client(hass)
    await other.send_json_auto_id({"type": "vinyl_library/daily_played", "kind": "rediscovery"})
    await other.receive_json()
    await hass.async_block_till_done()

    with pytest.raises(TimeoutError):
        async with asyncio.timeout(0.3):
            await client.receive_json()
