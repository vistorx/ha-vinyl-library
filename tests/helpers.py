from homeassistant.core import HomeAssistant
from pytest_homeassistant_custom_component.common import MockConfigEntry
from pytest_homeassistant_custom_component.test_util.aiohttp import AiohttpClientMocker

from custom_components.vinyl_library.const import CONF_API_TOKEN, CONF_USERNAME, DOMAIN

from .discogs_fixtures import API, TOKEN, USER_ID, USERNAME, collection_page


def mock_collection(
    aioclient_mock: AiohttpClientMocker,
    items: list[dict] | None = None,
    username: str = USERNAME,
) -> None:
    items = items or []
    aioclient_mock.get(
        f"{API}/users/{username}/collection/folders/0/releases",
        json=collection_page(items, page=1, pages=1, total=len(items)),
    )


async def add_account(
    hass: HomeAssistant,
    username: str = USERNAME,
    user_id: int = USER_ID,
    token: str = TOKEN,
    group: str | None = None,
) -> MockConfigEntry:
    entry = MockConfigEntry(
        domain=DOMAIN,
        title=username,
        unique_id=str(user_id),
        data={CONF_API_TOKEN: token, CONF_USERNAME: username},
        options={"group": group} if group else {},
    )
    entry.add_to_hass(hass)
    await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    return entry


async def call_ws(hass_ws_client, hass: HomeAssistant, payload: dict, token=None) -> dict:
    """Send one WebSocket command and return the whole answer."""
    client = await hass_ws_client(hass, token) if token else await hass_ws_client(hass)
    await client.send_json_auto_id(payload)
    return await client.receive_json()


def entity_id_of(hass: HomeAssistant, domain: str, unique_suffix: str) -> str:
    """The entity id of a scope entity, found by the end of its unique id."""
    from homeassistant.helpers import entity_registry as er

    for entry in er.async_get(hass).entities.values():
        if entry.domain == domain and entry.unique_id.endswith(f"_{unique_suffix}"):
            return entry.entity_id
    raise AssertionError(f"no {domain} entity for {unique_suffix}")
