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
