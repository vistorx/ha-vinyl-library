from datetime import timedelta

from homeassistant.core import HomeAssistant
from homeassistant.util import dt as dt_util
from pytest_homeassistant_custom_component.test_util.aiohttp import AiohttpClientMocker

from custom_components.vinyl_library.const import DOMAIN

from .discogs_fixtures import USER_ID, release_item
from .helpers import add_account, call_ws, mock_collection


def _items() -> list[dict]:
    return [
        release_item(
            1, 10, "Le Petit Prince", "Saint-Exupéry", genres=["Non-Music"], styles=["Audiobook"]
        ),
        release_item(2, 20, "Kind of Blue", "Miles Davis", genres=["Jazz"], styles=["Modal"]),
    ]


async def test_the_other_genre_can_be_filtered_by_its_friendly_name_or_the_discogs_one(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker
) -> None:
    mock_collection(aioclient_mock, _items())
    await add_account(hass)

    for wanted in ("Autre", "other", "Non-Music"):
        answer = await call_ws(
            hass_ws_client, hass, {"type": "vinyl_library/records", "genre": wanted}
        )
        assert [r["title"] for r in answer["result"]["records"]] == ["Le Petit Prince"], wanted

    picked = await hass.services.async_call(
        DOMAIN, "pick", {"genre": "Autre"}, blocking=True, return_response=True
    )
    assert picked["record"]["title"] == "Le Petit Prince"


async def test_top_genres_never_show_non_music(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker
) -> None:
    mock_collection(aioclient_mock, _items())
    await add_account(hass)
    hass.config.language = "fr"
    await hass.services.async_call(
        DOMAIN,
        "log_play",
        {"record": f"{USER_ID}:1", "timestamp": dt_util.utcnow() - timedelta(hours=1)},
        blocking=True,
        return_response=True,
    )

    top = hass.states.get("sensor.testuser_plays_in_total").attributes["top_genres"]

    assert top == [{"name": "Autre", "plays": 1}]
