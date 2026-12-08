"""The documented automations around the daily pick really work."""

from pathlib import Path

import yaml
from homeassistant.core import HomeAssistant
from homeassistant.setup import async_setup_component
from pytest_homeassistant_custom_component.common import async_mock_service
from pytest_homeassistant_custom_component.test_util.aiohttp import AiohttpClientMocker

from custom_components.vinyl_library.library import LIBRARY_KEY

from .discogs_fixtures import release_item
from .helpers import add_account, mock_collection

EXAMPLES = Path(__file__).parent.parent / "docs" / "examples"


def _load(name: str) -> dict:
    return yaml.safe_load((EXAMPLES / name).read_text())


async def test_the_nightly_pick_notification_names_the_record_and_offers_a_button(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker, freezer
) -> None:
    from datetime import datetime

    from homeassistant.util import dt as dt_util

    def at(hour: int, day: int = 8):
        return dt_util.as_utc(datetime(2026, 12, day, hour, 0, tzinfo=dt_util.DEFAULT_TIME_ZONE))

    freezer.move_to(at(1))
    mock_collection(aioclient_mock, [release_item(1, 10, "Kind of Blue", "Miles Davis")])
    await add_account(hass)
    library = hass.data[LIBRARY_KEY]
    scope = library.default_scope_key()
    library.daily_state(scope, "random")
    library.daily_state(scope, "rediscovery")
    notifications = async_mock_service(hass, "notify", "notify")
    assert await async_setup_component(
        hass, "automation", {"automation": _load("daily-pick-notification.yaml")}
    )

    freezer.move_to(at(4, 8))
    freezer.tick(60)
    library.daily_tick()
    await hass.async_block_till_done()

    [call] = notifications  # only the random one: the example asks for kind: random
    assert call.data["message"] == "Kind of Blue - Miles Davis"
    [button] = call.data["data"]["actions"]
    assert button["action"] == "vinyl_played:1234:1"


async def test_a_pick_asked_by_hand_does_not_notify(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker
) -> None:
    mock_collection(aioclient_mock, [release_item(1, 10, "Kind of Blue", "Miles Davis")])
    await add_account(hass)
    library = hass.data[LIBRARY_KEY]
    notifications = async_mock_service(hass, "notify", "notify")
    assert await async_setup_component(
        hass, "automation", {"automation": _load("daily-pick-notification.yaml")}
    )

    library.daily_pick(library.default_scope_key(), "random")
    await hass.async_block_till_done()

    assert notifications == []


async def test_the_notification_button_logs_a_play_and_the_card_shows_it_played(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker
) -> None:
    mock_collection(aioclient_mock, [release_item(1, 10, "Kind of Blue", "Miles Davis")])
    await add_account(hass)
    library = hass.data[LIBRARY_KEY]
    scope = library.default_scope_key()
    assert library.daily_state(scope, "random")["played"] is False
    assert await async_setup_component(
        hass, "automation", {"automation": _load("daily-pick-played-action.yaml")}
    )

    hass.bus.async_fire("mobile_app_notification_action", {"action": "vinyl_played:1234:1"})
    await hass.async_block_till_done()

    assert [p.record_key for p in library.plays._plays] == ["1234:1"]
    assert library.daily_state(scope, "random")["played"] is True


async def test_other_notification_buttons_are_left_alone(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker
) -> None:
    mock_collection(aioclient_mock, [release_item(1, 10, "Kind of Blue", "Miles Davis")])
    await add_account(hass)
    library = hass.data[LIBRARY_KEY]
    assert await async_setup_component(
        hass, "automation", {"automation": _load("daily-pick-played-action.yaml")}
    )

    hass.bus.async_fire("mobile_app_notification_action", {"action": "REPLY"})
    await hass.async_block_till_done()

    assert library.plays._plays == []
