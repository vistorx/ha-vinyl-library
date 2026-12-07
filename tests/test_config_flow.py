import aiohttp
from homeassistant.config_entries import SOURCE_USER
from homeassistant.core import HomeAssistant
from homeassistant.data_entry_flow import FlowResultType
from pytest_homeassistant_custom_component.test_util.aiohttp import AiohttpClientMocker

from custom_components.vinyl_library.const import DOMAIN

from .discogs_fixtures import API, TOKEN, USER_ID, USERNAME, collection_page, identity, release_item
from .helpers import add_account, mock_collection


async def _start_flow(hass: HomeAssistant, token: str = TOKEN):
    result = await hass.config_entries.flow.async_init(DOMAIN, context={"source": SOURCE_USER})
    assert result["type"] is FlowResultType.FORM
    return await hass.config_entries.flow.async_configure(result["flow_id"], {"api_token": token})


async def test_user_can_add_an_account_and_sees_the_record_count(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker
) -> None:
    aioclient_mock.get(f"{API}/oauth/identity", json=identity())
    aioclient_mock.get(
        f"{API}/users/{USERNAME}/collection/folders/0/releases",
        json=collection_page(
            [release_item(1, 10, "Chapter Two", "Gato Barbieri")], page=1, pages=1, total=1
        ),
    )

    result = await _start_flow(hass)
    await hass.async_block_till_done()

    assert result["type"] is FlowResultType.CREATE_ENTRY
    assert result["title"] == USERNAME
    assert result["result"].unique_id == str(USER_ID)
    state = hass.states.get("sensor.testuser_records")
    assert state is not None
    assert state.state == "1"


async def test_requests_are_authenticated_and_identify_the_integration(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker
) -> None:
    aioclient_mock.get(f"{API}/oauth/identity", json=identity())
    mock_collection(aioclient_mock)

    await _start_flow(hass)
    await hass.async_block_till_done()

    assert aioclient_mock.mock_calls
    for _method, _url, _data, headers in aioclient_mock.mock_calls:
        assert headers["Authorization"] == f"Discogs token={TOKEN}"
        assert "ha-vinyl-library" in headers["User-Agent"]


async def test_a_rejected_token_shows_an_error_and_creates_nothing(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker
) -> None:
    aioclient_mock.get(f"{API}/oauth/identity", status=401, json={"message": "Invalid token"})

    result = await _start_flow(hass, token="wrong")

    assert result["type"] is FlowResultType.FORM
    assert result["errors"] == {"base": "invalid_auth"}
    assert hass.config_entries.async_entries(DOMAIN) == []


async def test_an_unreachable_discogs_shows_an_error(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker
) -> None:
    aioclient_mock.get(f"{API}/oauth/identity", exc=aiohttp.ClientConnectionError())

    result = await _start_flow(hass)

    assert result["type"] is FlowResultType.FORM
    assert result["errors"] == {"base": "cannot_connect"}


async def test_the_same_account_cannot_be_added_twice(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker
) -> None:
    aioclient_mock.get(f"{API}/oauth/identity", json=identity())
    mock_collection(aioclient_mock)
    await add_account(hass)

    result = await _start_flow(hass)

    assert result["type"] is FlowResultType.ABORT
    assert result["reason"] == "already_configured"


async def test_an_unusable_identity_answer_shows_an_error(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker
) -> None:
    aioclient_mock.get(f"{API}/oauth/identity", json={"unexpected": "shape"})

    result = await _start_flow(hass)

    assert result["type"] is FlowResultType.FORM
    assert result["errors"] == {"base": "cannot_connect"}
