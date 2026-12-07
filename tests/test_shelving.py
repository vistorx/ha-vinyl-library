from homeassistant.components.select import ATTR_OPTION, SERVICE_SELECT_OPTION
from homeassistant.core import HomeAssistant
from pytest_homeassistant_custom_component.test_util.aiohttp import AiohttpClientMocker

from custom_components.vinyl_library.const import DOMAIN

from .discogs_fixtures import release_item
from .helpers import add_account, call_ws, mock_collection

SELECT = "select.testuser_shelving_mode"


def _items() -> list[dict]:
    return [
        release_item(
            1, 10, "Kind of Blue", "Miles Davis", year=1959, genres=["Jazz"], styles=["Modal"]
        ),
        release_item(
            2, 20, "Black Album", "Prince (2)", year=1994, genres=["Funk / Soul"], styles=[]
        ),
        release_item(3, 30, "Nevermind", "Nirvana", year=1991, genres=["Rock"], styles=["Grunge"]),
        release_item(
            4,
            40,
            "Abbey Road",
            "The Beatles",
            year=1969,
            genres=["Rock", "Pop"],
            styles=["Pop Rock"],
        ),
        release_item(5, 50, "Mystery", "Zed", year=0, genres=[], styles=[]),
    ]


async def _shelving(hass) -> dict:
    return await hass.services.async_call(
        DOMAIN, "get_shelving", {}, blocking=True, return_response=True
    )


def _labels(shelving: dict) -> list[str]:
    return [section["label"] for section in shelving["sections"]]


def _titles(shelving: dict) -> list[str]:
    return [r["title"] for section in shelving["sections"] for r in section["records"]]


async def _select(hass, mode: str) -> None:
    await hass.services.async_call(
        "select", SERVICE_SELECT_OPTION, {"entity_id": SELECT, ATTR_OPTION: mode}, blocking=True
    )


async def test_artist_mode_orders_a_to_z_ignoring_the_and_disambiguation(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker
) -> None:
    mock_collection(aioclient_mock, _items())
    await add_account(hass)

    shelving = await _shelving(hass)

    assert hass.states.get(SELECT).state == "artist"
    assert _labels(shelving) == ["B", "M", "N", "P", "Z"]
    assert _titles(shelving) == [
        "Abbey Road",
        "Kind of Blue",
        "Nevermind",
        "Black Album",
        "Mystery",
    ]


async def test_genre_and_style_modes_use_the_first_listed_value(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker
) -> None:
    mock_collection(aioclient_mock, _items())
    await add_account(hass)

    await _select(hass, "genre")
    by_genre = await _shelving(hass)
    await _select(hass, "style")
    by_style = await _shelving(hass)

    assert _labels(by_genre) == ["Funk / Soul", "Jazz", "Rock", "Unknown"]
    assert [s["count"] for s in by_genre["sections"]] == [1, 1, 2, 1]
    # No style falls back to the genre; nothing at all goes last as Unknown.
    assert _labels(by_style) == ["Funk / Soul", "Grunge", "Modal", "Pop Rock", "Unknown"]


async def test_year_mode_groups_by_decade_oldest_first(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker
) -> None:
    mock_collection(aioclient_mock, _items())
    await add_account(hass)

    await _select(hass, "year")
    shelving = await _shelving(hass)

    assert _labels(shelving) == ["1950s", "1960s", "1990s", "Unknown"]
    assert _titles(shelving) == [
        "Kind of Blue",
        "Abbey Road",
        "Nevermind",
        "Black Album",
        "Mystery",
    ]


async def test_every_record_knows_its_section_and_rank(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker
) -> None:
    mock_collection(aioclient_mock, _items())
    await add_account(hass)

    records = await call_ws(
        hass_ws_client, hass, {"type": "vinyl_library/records", "query": "nevermind"}
    )
    shelf = records["result"]["records"][0]["shelf"]

    assert shelf == {"section": "N", "rank": 3, "of": 5}


async def test_the_chosen_mode_follows_the_scope_and_can_be_set_over_websocket(
    hass: HomeAssistant, hass_ws_client, hass_admin_user, aioclient_mock: AiohttpClientMocker
) -> None:
    mock_collection(aioclient_mock, _items())
    await add_account(hass)
    scope = (await call_ws(hass_ws_client, hass, {"type": "vinyl_library/scopes"}))["result"][0][
        "key"
    ]

    answer = await call_ws(
        hass_ws_client,
        hass,
        {
            "type": "vinyl_library/set_setting",
            "scope": scope,
            "name": "shelving_mode",
            "value": "genre",
        },
    )

    assert answer["success"]
    assert hass.states.get(SELECT).state == "genre"


OTHER_GENRES = ["Rock", "Pop", "Electronic", "Funk / Soul"]


def _jazz_heavy(jazz: int, others: int) -> list[dict]:
    styles = ["Free Jazz", "Modal", "Bop"]
    items = [
        release_item(
            i,
            100 + i,
            f"Jazz {i}",
            f"Artist {i:02d}",
            genres=["Jazz"],
            styles=[styles[i % 3]] if i % 4 else [],
        )
        for i in range(jazz)
    ]
    items += [
        release_item(
            500 + i,
            600 + i,
            f"Other {i}",
            f"Band {i:02d}",
            genres=[OTHER_GENRES[i % 4]],
            styles=[],
        )
        for i in range(others)
    ]
    return items


async def test_a_genre_over_30_percent_of_the_library_is_split_into_styles(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker
) -> None:
    mock_collection(aioclient_mock, _jazz_heavy(jazz=7, others=13))  # 7 of 20 = 35 %
    await add_account(hass)
    await _select(hass, "genre")

    shelving = await _shelving(hass)

    assert _labels(shelving) == [
        "Electronic",
        "Funk / Soul",
        "Jazz › Bop",
        "Jazz › Free Jazz",
        "Jazz › Modal",
        "Jazz › Other",
        "Pop",
        "Rock",
    ]
    assert sum(s["count"] for s in shelving["sections"]) == 20
    jazz = [s for s in shelving["sections"] if s["label"].startswith("Jazz")]
    assert {s["group"] for s in jazz} == {"Jazz"}
    assert sum(s["count"] for s in jazz) == 7
    assert all(s["count"] < 7 for s in jazz)


async def test_a_genre_at_exactly_30_percent_is_left_whole(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker
) -> None:
    mock_collection(aioclient_mock, _jazz_heavy(jazz=6, others=14))  # 6 of 20 = 30 %
    await add_account(hass)
    await _select(hass, "genre")

    assert "Jazz" in _labels(await _shelving(hass))


async def test_a_big_genre_in_a_tiny_library_is_not_split(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker
) -> None:
    mock_collection(aioclient_mock, _jazz_heavy(jazz=3, others=1))  # 75 % but only 3 records
    await add_account(hass)
    await _select(hass, "genre")

    assert _labels(await _shelving(hass)) == ["Jazz", "Rock"]


async def test_other_modes_are_not_affected_by_the_genre_rule(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker
) -> None:
    mock_collection(aioclient_mock, _jazz_heavy(jazz=7, others=13))
    await add_account(hass)
    await _select(hass, "year")

    assert all("›" not in label for label in _labels(await _shelving(hass)))
