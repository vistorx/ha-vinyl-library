from homeassistant.config_entries import ConfigEntryState
from homeassistant.core import HomeAssistant
from pytest_homeassistant_custom_component.test_util.aiohttp import AiohttpClientMocker

from .discogs_fixtures import API, USERNAME, collection_page, release_item
from .helpers import add_account, mock_collection

RELEASES_URL = f"{API}/users/{USERNAME}/collection/folders/0/releases"


async def test_every_page_of_the_collection_is_imported_100_at_a_time(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker
) -> None:
    aioclient_mock.get(
        f"{RELEASES_URL}?page=1",
        json=collection_page(
            [release_item(1, 10, "A", "Artist A"), release_item(2, 11, "B", "Artist B")],
            page=1,
            pages=2,
            total=3,
        ),
    )
    aioclient_mock.get(
        f"{RELEASES_URL}?page=2",
        json=collection_page([release_item(3, 12, "C", "Artist C")], page=2, pages=2, total=3),
    )

    await add_account(hass)

    assert hass.states.get("sensor.testuser_records").state == "3"
    for _method, url, _data, _headers in aioclient_mock.mock_calls:
        assert url.query["per_page"] == "100"


async def test_two_copies_of_the_same_release_are_two_records(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker
) -> None:
    mock_collection(
        aioclient_mock,
        [release_item(1, 10, "Same", "Artist"), release_item(2, 10, "Same", "Artist")],
    )

    await add_account(hass)

    assert hass.states.get("sensor.testuser_records").state == "2"


async def test_an_unusable_answer_from_discogs_leaves_the_account_retrying(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker
) -> None:
    aioclient_mock.get(RELEASES_URL, json={"unexpected": "shape"})

    entry = await add_account(hass)

    assert entry.state is ConfigEntryState.SETUP_RETRY


async def test_removing_the_account_removes_its_entities(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker
) -> None:
    mock_collection(aioclient_mock)
    entry = await add_account(hass)
    assert hass.states.get("sensor.testuser_records") is not None

    await hass.config_entries.async_remove(entry.entry_id)
    await hass.async_block_till_done()

    assert hass.states.get("sensor.testuser_records") is None
    assert entry.state is ConfigEntryState.NOT_LOADED
