from homeassistant.core import HomeAssistant
from pytest_homeassistant_custom_component.test_util.aiohttp import AiohttpClientMocker

from .discogs_fixtures import release_item
from .helpers import add_account, call_ws, mock_collection

SYNC = {"type": "vinyl_library/sync"}


def _records(*ids: int) -> list[dict]:
    return [release_item(i, 100 + i, f"Title {i}", "Artist") for i in ids]


async def test_sync_pulls_the_collection_and_says_what_changed(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker, hass_ws_client
) -> None:
    mock_collection(aioclient_mock, _records(1, 2))
    await add_account(hass)
    aioclient_mock.clear_requests()
    mock_collection(aioclient_mock, _records(2, 3, 4))

    answer = await call_ws(hass_ws_client, hass, SYNC)

    assert answer["result"] == {"added": 2, "removed": 1, "failed": []}
    assert hass.states.get("sensor.testuser_records").state == "3"


async def test_sync_names_the_account_that_could_not_be_read(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker, hass_ws_client
) -> None:
    mock_collection(aioclient_mock, _records(1))
    await add_account(hass)
    aioclient_mock.clear_requests()

    answer = await call_ws(hass_ws_client, hass, SYNC)

    assert answer["result"] == {"added": 0, "removed": 0, "failed": ["testuser"]}
