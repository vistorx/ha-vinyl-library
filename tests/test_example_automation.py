from pathlib import Path

import yaml
from homeassistant.core import HomeAssistant
from homeassistant.setup import async_setup_component
from pytest_homeassistant_custom_component.common import async_mock_service
from pytest_homeassistant_custom_component.test_util.aiohttp import AiohttpClientMocker

from .discogs_fixtures import release_item
from .helpers import add_account, mock_collection

EXAMPLE = Path(__file__).parent.parent / "docs" / "examples" / "evening-rediscovery.yaml"


async def test_the_documented_evening_automation_notifies_with_a_pick(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker
) -> None:
    mock_collection(aioclient_mock, [release_item(1, 10, "Kind of Blue", "Miles Davis", year=1959)])
    await add_account(hass)
    notifications = async_mock_service(hass, "notify", "notify")
    automation = yaml.safe_load(EXAMPLE.read_text())
    automation["triggers"] = [{"trigger": "event", "event_type": "evening_test"}]
    assert await async_setup_component(hass, "automation", {"automation": automation})

    hass.bus.async_fire("evening_test")
    await hass.async_block_till_done()

    [call] = notifications
    assert call.data["message"] == "Kind of Blue - Miles Davis (1959)"
