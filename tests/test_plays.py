from datetime import timedelta

import pytest
from homeassistant.components.button import SERVICE_PRESS
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import ServiceValidationError
from homeassistant.util import dt as dt_util
from pytest_homeassistant_custom_component.common import async_capture_events
from pytest_homeassistant_custom_component.test_util.aiohttp import AiohttpClientMocker

from custom_components.vinyl_library.const import DOMAIN

from .discogs_fixtures import USER_ID, release_item
from .helpers import add_account, call_ws, mock_collection

KEY = f"{USER_ID}:1"
TOTAL = "sensor.testuser_plays_in_total"


async def _setup(hass, aioclient_mock):
    mock_collection(
        aioclient_mock,
        [
            release_item(1, 10, "Kind of Blue", "Miles Davis"),
            release_item(2, 20, "Other", "Someone"),
        ],
    )
    return await add_account(hass)


async def _log(hass: HomeAssistant, **data) -> dict:
    return await hass.services.async_call(
        DOMAIN, "log_play", {"record": KEY, **data}, blocking=True, return_response=True
    )


async def test_a_play_is_logged_with_a_timestamp_and_an_event(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker
) -> None:
    await _setup(hass, aioclient_mock)
    events = async_capture_events(hass, "vinyl_library_play_logged")

    answer = await _log(hass)

    assert answer["play"]["title"] == "Kind of Blue"
    assert hass.states.get(TOTAL).state == "1"
    assert len(events) == 1


async def test_a_play_can_be_logged_in_the_past_but_not_in_the_future(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker
) -> None:
    await _setup(hass, aioclient_mock)
    yesterday = dt_util.utcnow() - timedelta(days=1)

    answer = await _log(hass, timestamp=yesterday)
    assert answer["play"]["played_at"].startswith(yesterday.date().isoformat())

    with pytest.raises(ServiceValidationError) as error:
        await _log(hass, timestamp=dt_util.utcnow() + timedelta(days=1))
    assert error.value.translation_key == "future_play"


async def test_a_play_can_be_deleted(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker
) -> None:
    await _setup(hass, aioclient_mock)
    play = (await _log(hass))["play"]

    await hass.services.async_call(DOMAIN, "delete_play", {"play_id": play["id"]}, blocking=True)

    assert hass.states.get(TOTAL).state == "0"
    with pytest.raises(ServiceValidationError):
        await hass.services.async_call(
            DOMAIN, "delete_play", {"play_id": play["id"]}, blocking=True
        )


async def test_an_unknown_record_cannot_be_played(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker
) -> None:
    await _setup(hass, aioclient_mock)

    with pytest.raises(ServiceValidationError) as error:
        await _log(hass, record="1234:999")

    assert error.value.translation_key == "unknown_record"


async def test_was_played_logs_a_play_for_the_latest_pick(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker
) -> None:
    await _setup(hass, aioclient_mock)
    press = {"entity_id": "button.testuser_was_played"}

    with pytest.raises(ServiceValidationError):
        await hass.services.async_call("button", SERVICE_PRESS, press, blocking=True)

    picked = (
        await hass.services.async_call(DOMAIN, "pick", {}, blocking=True, return_response=True)
    )["record"]
    await hass.services.async_call("button", SERVICE_PRESS, press, blocking=True)

    assert hass.states.get(TOTAL).state == "1"
    history = await hass.services.async_call(
        DOMAIN, "log_play", {"record": picked["key"]}, blocking=True, return_response=True
    )
    assert history["play"]["record_key"] == picked["key"]


async def test_the_history_of_a_record_is_listed_with_its_last_play(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker
) -> None:
    await _setup(hass, aioclient_mock)
    await _log(hass, timestamp=dt_util.utcnow() - timedelta(days=3))
    await _log(hass)

    plays = await call_ws(hass_ws_client, hass, {"type": "vinyl_library/plays", "record": KEY})
    detail = await call_ws(hass_ws_client, hass, {"type": "vinyl_library/record", "key": KEY})

    assert len(plays["result"]) == 2
    assert detail["result"]["play_count"] == 2
    assert detail["result"]["last_played"] == plays["result"][0]["played_at"]


async def test_plays_survive_a_restart_and_removed_records_keep_theirs(
    hass: HomeAssistant, hass_storage, aioclient_mock: AiohttpClientMocker
) -> None:
    hass_storage["vinyl_library.plays"] = {
        "version": 1,
        "minor_version": 1,
        "key": "vinyl_library.plays",
        "data": {
            "plays": [
                {
                    "id": "a",
                    "record_key": f"{USER_ID}:1",
                    "account_id": str(USER_ID),
                    "title": "Kind of Blue",
                    "artist": "Miles Davis",
                    "genres": ["Jazz"],
                    "played_at": "2026-12-01T10:00:00+00:00",
                },
                {
                    "id": "b",
                    "record_key": f"{USER_ID}:99",
                    "account_id": str(USER_ID),
                    "title": "Sold Long Ago",
                    "artist": "Gone",
                    "genres": ["Rock"],
                    "played_at": "2026-12-02T10:00:00+00:00",
                },
            ]
        },
    }

    await _setup(hass, aioclient_mock)

    assert hass.states.get(TOTAL).state == "2"
    assert hass.states.get(TOTAL).attributes["top_artists"][0]["plays"] == 1
