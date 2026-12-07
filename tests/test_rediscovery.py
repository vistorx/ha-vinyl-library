from datetime import timedelta

from homeassistant.components.button import SERVICE_PRESS
from homeassistant.components.number import ATTR_VALUE, SERVICE_SET_VALUE
from homeassistant.core import HomeAssistant
from homeassistant.util import dt as dt_util
from pytest_homeassistant_custom_component.test_util.aiohttp import AiohttpClientMocker

from custom_components.vinyl_library.const import DOMAIN

from .discogs_fixtures import USER_ID, release_item
from .helpers import add_account, mock_collection

COUNT = 20


async def _setup(hass, aioclient_mock, played_days_ago: dict[int, int]):
    mock_collection(
        aioclient_mock,
        [release_item(i, 100 + i, f"Title {i}", "Artist") for i in range(1, COUNT + 1)],
    )
    await add_account(hass)
    for instance, days in played_days_ago.items():
        await hass.services.async_call(
            DOMAIN,
            "log_play",
            {
                "record": f"{USER_ID}:{instance}",
                "timestamp": dt_util.utcnow() - timedelta(days=days),
            },
            blocking=True,
            return_response=True,
        )


async def _titles(hass, n: int = 60, **data) -> set[str]:
    return {
        (
            await hass.services.async_call(
                DOMAIN, "pick", {"rediscovery": True, **data}, blocking=True, return_response=True
            )
        )["record"]["title"]
        for _ in range(n)
    }


async def test_rediscovery_picks_never_played_records_and_the_oldest_played(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker
) -> None:
    # 18 of 20 played, oldest first: 1 (400 days), 2 (300), 3 (200)...; 19 and 20 never played.
    played = {i: 500 - i * 10 for i in range(1, 19)}
    await _setup(hass, aioclient_mock, played)

    # Default share is 10% of 20 = the 2 oldest played, plus the 2 never played.
    assert await _titles(hass) == {"Title 19", "Title 20", "Title 1", "Title 2"}


async def test_the_share_of_oldest_records_is_configurable(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker
) -> None:
    played = {i: 500 - i * 10 for i in range(1, 21)}
    await _setup(hass, aioclient_mock, played)
    await hass.services.async_call(
        "number",
        SERVICE_SET_VALUE,
        {"entity_id": "number.testuser_rediscovery_share", ATTR_VALUE: 25},
        blocking=True,
    )

    assert await _titles(hass, n=100) == {f"Title {i}" for i in range(1, 6)}


async def test_the_rediscovery_button_uses_the_pool(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker
) -> None:
    await _setup(hass, aioclient_mock, {i: 100 + i for i in range(1, 20)})

    await hass.services.async_call(
        "button",
        SERVICE_PRESS,
        {"entity_id": "button.testuser_pick_a_record_to_rediscover"},
        blocking=True,
    )

    # Never played (20) plus the 2 oldest played (19 and 18, played longest ago).
    assert hass.states.get("sensor.testuser_latest_pick").state in {
        "Title 20",
        "Title 19",
        "Title 18",
    }
