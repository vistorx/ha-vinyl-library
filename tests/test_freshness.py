from datetime import timedelta

import aiohttp
from homeassistant.config_entries import ConfigEntryState
from homeassistant.core import HomeAssistant
from homeassistant.data_entry_flow import FlowResultType
from pytest_homeassistant_custom_component.common import async_fire_time_changed
from pytest_homeassistant_custom_component.test_util.aiohttp import (
    AiohttpClientMocker,
    AiohttpClientMockResponse,
)

from custom_components.vinyl_library.const import DOMAIN

from .conftest import FakeClock
from .discogs_fixtures import API, TOKEN, USER_ID, USERNAME, collection_page, identity, release_item
from .helpers import add_account, mock_collection

RELEASES_URL = f"{API}/users/{USERNAME}/collection/folders/0/releases"
COUNT = "sensor.testuser_records"


def _records(count: int) -> list[dict]:
    return [release_item(i, 100 + i, f"Title {i}", "Artist") for i in range(count)]


async def test_the_collection_refreshes_by_itself_every_6_hours(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker, freezer
) -> None:
    mock_collection(aioclient_mock, _records(1))
    await add_account(hass)
    assert hass.states.get(COUNT).state == "1"

    aioclient_mock.clear_requests()
    mock_collection(aioclient_mock, _records(3))
    freezer.tick(timedelta(hours=5, minutes=59))
    async_fire_time_changed(hass)
    await hass.async_block_till_done()
    assert hass.states.get(COUNT).state == "1"

    freezer.tick(timedelta(minutes=2))
    async_fire_time_changed(hass)
    await hass.async_block_till_done()
    assert hass.states.get(COUNT).state == "3"


async def test_sync_now_refreshes_immediately(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker
) -> None:
    mock_collection(aioclient_mock, _records(1))
    await add_account(hass)
    aioclient_mock.clear_requests()
    mock_collection(aioclient_mock, _records(2))

    await hass.services.async_call(DOMAIN, "sync_now", {}, blocking=True)

    assert hass.states.get(COUNT).state == "2"


async def test_a_rate_limited_request_is_retried_after_waiting(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker, clock: FakeClock
) -> None:
    answers = iter([429, 200])

    async def respond(method, url, data):
        if next(answers) == 429:
            return AiohttpClientMockResponse(method, url, status=429, headers={"Retry-After": "30"})
        return AiohttpClientMockResponse(
            method, url, json=collection_page(_records(2), page=1, pages=1, total=2)
        )

    aioclient_mock.get(RELEASES_URL, side_effect=respond)

    entry = await add_account(hass)

    assert entry.state is ConfigEntryState.LOADED
    assert hass.states.get(COUNT).state == "2"
    assert clock.now >= 30


async def test_a_failed_refresh_keeps_serving_the_last_good_collection(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker, freezer
) -> None:
    mock_collection(aioclient_mock, _records(2))
    await add_account(hass)

    aioclient_mock.clear_requests()
    aioclient_mock.get(RELEASES_URL, exc=aiohttp.ClientConnectionError())
    freezer.tick(timedelta(hours=6, minutes=1))
    async_fire_time_changed(hass)
    await hass.async_block_till_done()

    assert hass.states.get(COUNT).state == "2"


async def test_a_rejected_token_starts_reauthentication_and_a_new_token_restores_it(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker
) -> None:
    aioclient_mock.get(RELEASES_URL, status=401, json={"message": "Invalid token"})
    entry = await add_account(hass)
    assert entry.state is ConfigEntryState.SETUP_ERROR
    [flow] = hass.config_entries.flow.async_progress_by_handler(DOMAIN)
    assert flow["context"]["source"] == "reauth"

    aioclient_mock.clear_requests()
    aioclient_mock.get(f"{API}/oauth/identity", json=identity())
    mock_collection(aioclient_mock, _records(4))
    result = await hass.config_entries.flow.async_configure(
        flow["flow_id"], {"api_token": "fresh-token"}
    )
    await hass.async_block_till_done()

    assert result["type"] is FlowResultType.ABORT
    assert result["reason"] == "reauth_successful"
    assert entry.data["api_token"] == "fresh-token"
    assert entry.state is ConfigEntryState.LOADED
    assert hass.states.get(COUNT).state == "4"


async def test_reauthentication_refuses_a_token_of_another_account(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker
) -> None:
    aioclient_mock.get(RELEASES_URL, status=401, json={})
    entry = await add_account(hass)
    [flow] = hass.config_entries.flow.async_progress_by_handler(DOMAIN)

    aioclient_mock.clear_requests()
    aioclient_mock.get(
        f"{API}/oauth/identity", json=identity(user_id=USER_ID + 1, username="other")
    )
    result = await hass.config_entries.flow.async_configure(flow["flow_id"], {"api_token": "x"})

    assert result["type"] is FlowResultType.ABORT
    assert result["reason"] == "wrong_account"
    assert entry.data["api_token"] == TOKEN
