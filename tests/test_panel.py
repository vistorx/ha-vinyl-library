from homeassistant.core import HomeAssistant
from pytest_homeassistant_custom_component.test_util.aiohttp import AiohttpClientMocker

from .helpers import add_account, mock_collection


async def test_the_panel_appears_in_the_sidebar_without_any_dashboard_setup(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker
) -> None:
    mock_collection(aioclient_mock)
    await add_account(hass)

    panel = hass.data["frontend_panels"]["vinyl-library"]

    assert panel.sidebar_title == "Vinyl Library"
    assert panel.require_admin is False
    assert panel.config["_panel_custom"]["name"] == "vinyl-library-panel"


async def test_the_compiled_bundle_is_served_so_installing_needs_no_build_step(
    hass: HomeAssistant, hass_client, aioclient_mock: AiohttpClientMocker
) -> None:
    mock_collection(aioclient_mock)
    await add_account(hass)
    client = await hass_client()

    response = await client.get("/vinyl_library_static/vinyl-library-panel.js")

    assert response.status == 200
    assert "vinyl-library-panel" in await response.text()


async def test_the_cards_are_loaded_by_the_extension_itself_with_its_version(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker
) -> None:
    from homeassistant.components.frontend import DATA_EXTRA_MODULE_URL

    mock_collection(aioclient_mock)
    await add_account(hass)

    urls = [str(url) for url in hass.data[DATA_EXTRA_MODULE_URL].urls]

    cards = [url for url in urls if "vinyl-library-cards.js" in url]
    assert len(cards) == 1
    assert cards[0].startswith("/vinyl_library_static/vinyl-library-cards.js?v=")


async def test_the_compiled_cards_are_served_and_announce_themselves_to_the_card_picker(
    hass: HomeAssistant, hass_client, aioclient_mock: AiohttpClientMocker
) -> None:
    mock_collection(aioclient_mock)
    await add_account(hass)
    client = await hass_client()

    response = await client.get("/vinyl_library_static/vinyl-library-cards.js")
    code = await response.text()

    assert response.status == 200
    for tag in ("vinyl-library-random-card", "vinyl-library-rediscovery-card"):
        assert tag in code
    assert "customCards" in code
    assert len(code) < 40_000  # loaded on every page of Home Assistant: keep it small


async def test_two_accounts_load_the_cards_once(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker
) -> None:
    from homeassistant.components.frontend import DATA_EXTRA_MODULE_URL

    mock_collection(aioclient_mock)
    mock_collection(aioclient_mock, username="other")
    await add_account(hass)
    await add_account(hass, "other", 99, "t2")

    urls = [str(url) for url in hass.data[DATA_EXTRA_MODULE_URL].urls]

    assert len([url for url in urls if "vinyl-library-cards.js" in url]) == 1
