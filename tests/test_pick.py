import pytest
from homeassistant.components.button import SERVICE_PRESS
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import ServiceValidationError
from pytest_homeassistant_custom_component.common import async_capture_events
from pytest_homeassistant_custom_component.test_util.aiohttp import AiohttpClientMocker

from custom_components.vinyl_library.const import DOMAIN

from .discogs_fixtures import release_item
from .helpers import add_account, call_ws, mock_collection

LATEST = "sensor.testuser_latest_pick"


def _library() -> list[dict]:
    return [
        release_item(
            1, 10, "Kind of Blue", "Miles Davis", year=1959, genres=["Jazz"], styles=["Modal"]
        ),
        release_item(
            2, 20, "Black Album", "Prince", year=1994, genres=["Funk / Soul"], styles=["Funk"]
        ),
        release_item(3, 30, "Nevermind", "Nirvana", year=1991, genres=["Rock"], styles=["Grunge"]),
    ]


async def _pick(hass: HomeAssistant, **data) -> dict:
    return await hass.services.async_call(DOMAIN, "pick", data, blocking=True, return_response=True)


async def test_a_pick_proposes_a_record_without_logging_a_play(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker
) -> None:
    mock_collection(aioclient_mock, _library())
    await add_account(hass)
    events = async_capture_events(hass, "vinyl_library_pick")

    answer = await _pick(hass)

    record = answer["record"]
    assert record["title"] in {"Kind of Blue", "Black Album", "Nevermind"}
    assert hass.states.get(LATEST).state == record["title"]
    assert hass.states.get(LATEST).attributes["artist"] == record["artist"]
    assert hass.states.get("sensor.testuser_plays_in_total").state == "0"
    assert len(events) == 1
    assert events[0].data["title"] == record["title"]


async def test_filters_narrow_the_pick(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker
) -> None:
    mock_collection(aioclient_mock, _library())
    await add_account(hass)

    for _ in range(10):
        assert (await _pick(hass, genre="rock"))["record"]["title"] == "Nevermind"
        assert (await _pick(hass, style="Funk"))["record"]["title"] == "Black Album"
        assert (await _pick(hass, decade=1950))["record"]["title"] == "Kind of Blue"


async def test_a_pick_with_no_match_says_so(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker
) -> None:
    mock_collection(aioclient_mock, _library())
    await add_account(hass)

    with pytest.raises(ServiceValidationError) as error:
        await _pick(hass, genre="Classical")

    assert error.value.translation_key == "no_match"


async def test_not_played_for_n_days_skips_recent_plays(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker
) -> None:
    mock_collection(aioclient_mock, _library())
    await add_account(hass)
    await hass.services.async_call(
        DOMAIN, "log_play", {"record": "1234:1"}, blocking=True, return_response=True
    )

    for _ in range(10):
        answer = await _pick(hass, not_played_days=30)
        assert answer["record"]["title"] != "Kind of Blue"


async def test_the_pick_button_picks_and_re_rolling_is_allowed(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker
) -> None:
    mock_collection(aioclient_mock, _library())
    await add_account(hass)
    assert hass.states.get(LATEST).state == "unknown"

    for _ in range(2):
        await hass.services.async_call(
            "button", SERVICE_PRESS, {"entity_id": "button.testuser_pick_a_record"}, blocking=True
        )
        assert hass.states.get(LATEST).state != "unknown"


async def test_the_cover_of_the_pick_is_exposed_as_an_image(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker
) -> None:
    mock_collection(aioclient_mock, _library())
    await add_account(hass)
    before = hass.states.get("image.testuser_pick_cover").state

    await _pick(hass)

    assert hass.states.get("image.testuser_pick_cover").state != before


async def test_the_pick_is_available_over_websocket_with_the_same_filters(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker
) -> None:
    mock_collection(aioclient_mock, _library())
    await add_account(hass)

    answer = await call_ws(hass_ws_client, hass, {"type": "vinyl_library/pick", "genre": "Rock"})
    empty = await call_ws(hass_ws_client, hass, {"type": "vinyl_library/pick", "genre": "Opera"})

    assert answer["result"]["title"] == "Nevermind"
    assert empty["success"] is False
    assert empty["error"]["code"] == "no_match"


async def test_a_group_picks_among_all_its_accounts_and_scope_is_required_otherwise(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker
) -> None:
    mock_collection(aioclient_mock, [release_item(1, 10, "From Anna", "A")], username="anna")
    mock_collection(aioclient_mock, [release_item(1, 20, "From Ben", "B")], username="ben")
    await add_account(hass, "anna", 1, "t1")
    ben = await add_account(hass, "ben", 2, "t2")

    with pytest.raises(ServiceValidationError) as error:
        await _pick(hass)
    assert error.value.translation_key == "scope_required"

    answer = await _pick(hass, config_entry_id=ben.entry_id)
    assert answer["record"]["title"] == "From Ben"
