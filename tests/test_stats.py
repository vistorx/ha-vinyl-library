from datetime import timedelta
from unittest.mock import patch

from homeassistant.core import HomeAssistant
from homeassistant.util import dt as dt_util
from pytest_homeassistant_custom_component.test_util.aiohttp import AiohttpClientMocker

from custom_components.vinyl_library.const import DOMAIN

from .discogs_fixtures import USER_ID, release_item
from .helpers import add_account, call_ws, mock_collection


async def _log(hass, instance: int, days_ago: float = 0) -> None:
    await hass.services.async_call(
        DOMAIN,
        "log_play",
        {
            "record": f"{USER_ID}:{instance}",
            "timestamp": dt_util.utcnow() - timedelta(days=days_ago),
        },
        blocking=True,
        return_response=True,
    )


async def test_figures_cover_totals_periods_never_played_and_tops(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker
) -> None:
    mock_collection(
        aioclient_mock,
        [
            release_item(1, 10, "Kind of Blue", "Miles Davis", genres=["Jazz"]),
            release_item(2, 20, "Black Album", "Prince", genres=["Funk / Soul"]),
            release_item(3, 30, "Never Heard", "Nobody", genres=["Rock"]),
            release_item(4, 40, "Also Never", "Nobody", genres=["Rock"]),
        ],
    )
    await add_account(hass)
    await _log(hass, 1, days_ago=1)
    await _log(hass, 1, days_ago=20)
    await _log(hass, 2, days_ago=100)
    await _log(hass, 1, days_ago=400)

    state = hass.states.get
    assert state("sensor.testuser_records").state == "4"
    assert state("sensor.testuser_never_played").state == "50.0"
    assert state("sensor.testuser_plays_this_week").state == "1"
    assert state("sensor.testuser_plays_this_month").state == "2"
    assert state("sensor.testuser_plays_this_year").state == "3"
    assert state("sensor.testuser_plays_in_total").state == "4"
    tops = state("sensor.testuser_plays_in_total").attributes
    assert tops["top_records"][0] == {"name": "Miles Davis - Kind of Blue", "plays": 3}
    assert tops["top_artists"][0] == {"name": "Miles Davis", "plays": 3}
    assert tops["top_genres"][0] == {"name": "Jazz", "plays": 3}

    stats = (await call_ws(hass_ws_client, hass, {"type": "vinyl_library/stats"}))["result"]
    assert stats["plays_total"] == 4


async def test_stats_of_a_group_cover_every_account_and_others_stay_out(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker
) -> None:
    mock_collection(aioclient_mock, [release_item(1, 10, "A", "X")], username="anna")
    mock_collection(aioclient_mock, [release_item(1, 20, "B", "Y")], username="ben")
    mock_collection(aioclient_mock, [release_item(1, 30, "C", "Z")], username="cleo")
    await add_account(hass, "anna", 1, "t1", group="Family")
    await add_account(hass, "ben", 2, "t2", group="Family")
    await add_account(hass, "cleo", 3, "t3")
    for key in ("1:1", "2:1", "3:1"):
        await hass.services.async_call(
            DOMAIN, "log_play", {"record": key}, blocking=True, return_response=True
        )

    assert hass.states.get("sensor.family_plays_in_total").state == "2"
    assert hass.states.get("sensor.cleo_plays_in_total").state == "1"


async def test_one_change_works_the_figures_out_once_for_all_the_sensors(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker
) -> None:
    """Six sensors read the same figures: a play is counted once, not once per sensor."""
    from custom_components.vinyl_library import library as library_module

    mock_collection(aioclient_mock, [release_item(1, 10, "Kind of Blue", "Miles Davis")])
    await add_account(hass)

    with patch.object(
        library_module, "compute_stats", wraps=library_module.compute_stats
    ) as compute:
        await _log(hass, 1)
        await hass.async_block_till_done()
        assert compute.call_count == 1
        assert hass.states.get("sensor.testuser_plays_in_total").state == "1"

        # the next change is seen: nothing stale is served
        await _log(hass, 1)
        await hass.async_block_till_done()
        assert compute.call_count == 2
        assert hass.states.get("sensor.testuser_plays_in_total").state == "2"
        stats = (await call_ws(hass_ws_client, hass, {"type": "vinyl_library/stats"}))["result"]
        assert stats["plays_total"] == 2
