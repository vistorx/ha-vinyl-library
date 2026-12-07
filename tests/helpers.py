from homeassistant.core import HomeAssistant
from pytest_homeassistant_custom_component.common import MockConfigEntry
from pytest_homeassistant_custom_component.test_util.aiohttp import AiohttpClientMocker

from custom_components.vinyl_library.const import CONF_API_TOKEN, CONF_USERNAME, DOMAIN

from .discogs_fixtures import API, TOKEN, USER_ID, USERNAME, collection_page


def mock_collection(aioclient_mock: AiohttpClientMocker, items: list[dict] | None = None) -> None:
    items = items or []
    aioclient_mock.get(
        f"{API}/users/{USERNAME}/collection/folders/0/releases",
        json=collection_page(items, page=1, pages=1, total=len(items)),
    )


async def add_account(
    hass: HomeAssistant,
    username: str = USERNAME,
    user_id: int = USER_ID,
    token: str = TOKEN,
) -> MockConfigEntry:
    entry = MockConfigEntry(
        domain=DOMAIN,
        title=username,
        unique_id=str(user_id),
        data={CONF_API_TOKEN: token, CONF_USERNAME: username},
    )
    entry.add_to_hass(hass)
    await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    return entry
