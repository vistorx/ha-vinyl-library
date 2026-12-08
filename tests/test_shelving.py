import pytest
from homeassistant.components.select import ATTR_OPTION, SERVICE_SELECT_OPTION
from homeassistant.core import HomeAssistant
from pytest_homeassistant_custom_component.test_util.aiohttp import AiohttpClientMocker

from custom_components.vinyl_library.const import DOMAIN
from custom_components.vinyl_library.families import FamilyConfig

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
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker
) -> None:
    mock_collection(aioclient_mock, _items())
    await add_account(hass)
    # No families: plain genre sections.
    await call_ws(
        hass_ws_client,
        hass,
        {"type": "vinyl_library/set_families", "families": [], "heavy_only": False},
    )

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

    assert shelf == {"section": "N", "rank": 1, "of": 1}  # its place on its own shelf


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


OTHER_GENRES = ["Pop", "Electronic", "Funk / Soul", "Reggae"]


def _filler(count: int, start: int = 500) -> list[dict]:
    return [
        release_item(
            start + i,
            start + 100 + i,
            f"Other {i}",
            f"Band {i:02d}",
            genres=[OTHER_GENRES[i % 4]],
            styles=[],
        )
        for i in range(count)
    ]


def _genre_items(genre: str, styles_per_record: list[list[str]], start: int = 0) -> list[dict]:
    return [
        release_item(
            start + i, start + 100 + i, f"{genre} {i}", f"Artist {i:02d}", genres=[genre], styles=st
        )
        for i, st in enumerate(styles_per_record)
    ]


@pytest.fixture(autouse=True)
def no_groups(monkeypatch: pytest.MonkeyPatch) -> None:
    """These tests are about shelving what no group claims; the groups have their own tests."""
    monkeypatch.setattr(
        "custom_components.vinyl_library.library.default_config",
        lambda: FamilyConfig("custom", ()),
    )


async def _shelve_genres(
    hass,
    aioclient_mock,
    items: list[dict],
    language: str = "en",
    ws=None,
    preset: str | None = None,
) -> dict:
    mock_collection(aioclient_mock, items)
    await add_account(hass)
    if preset:
        await call_ws(ws, hass, {"type": "vinyl_library/apply_preset", "preset": preset})
    await _select(hass, "genre")
    hass.config.language = language  # section names follow it, entity ids must not
    return await _shelving(hass)


async def test_a_genre_without_families_is_split_by_its_main_styles_and_the_rest_is_merged(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker
) -> None:
    # 20 jazz of 50 = 40 %: two styles are big enough (6 each), the others are tiny.
    styles = (
        [["Free Jazz"]] * 6
        + [["Modal"]] * 6
        + [["Bop"], ["Cool Jazz"], ["Fusion"], []]
        + [["Hard Bop"]] * 2
        + [["Swing"]] * 2
    )
    items = _genre_items("Jazz", styles) + _filler(30)

    shelving = await _shelve_genres(hass, aioclient_mock, items)

    jazz = [s for s in shelving["sections"] if s["group"] == "Jazz"]
    assert [s["label"] for s in jazz] == ["Jazz › Free Jazz", "Jazz › Modal", "Jazz › Other"]
    assert [s["count"] for s in jazz] == [6, 6, 8]


async def test_a_genre_is_never_cut_into_more_than_six_sections(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker
) -> None:
    styles = [[f"Style {n}"] for n in range(9) for _ in range(5)]  # nine styles of 5 records
    items = _genre_items("Jazz", styles) + _filler(60)

    shelving = await _shelve_genres(hass, aioclient_mock, items)

    jazz = [s for s in shelving["sections"] if s["group"] == "Jazz"]
    assert len(jazz) == 6
    assert jazz[-1]["label"] == "Jazz › Other"
    assert sum(s["count"] for s in jazz) == 45


async def test_a_heavy_genre_that_cannot_be_split_meaningfully_stays_whole(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker
) -> None:
    items = _genre_items("Jazz", [[f"Style {n}"] for n in range(8)]) + _filler(12)  # 8 of 20

    shelving = await _shelve_genres(hass, aioclient_mock, items)

    assert "Jazz" in _labels(shelving)
    assert all("›" not in label for label in _labels(shelving))


async def test_a_genre_at_exactly_30_percent_is_left_whole(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker
) -> None:
    styles = [["Free Jazz"]] * 3 + [["Modal"]] * 3
    items = _genre_items("Jazz", styles) + _filler(14)  # 6 of 20 = 30 %

    assert "Jazz" in _labels(await _shelve_genres(hass, aioclient_mock, items))


async def test_a_big_genre_in_a_tiny_library_is_not_split(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker
) -> None:
    items = _genre_items("Jazz", [["Modal"]] * 3) + _filler(1)

    assert "Jazz" in _labels(await _shelve_genres(hass, aioclient_mock, items))


async def test_other_modes_are_not_affected_by_the_genre_rule(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker
) -> None:
    mock_collection(
        aioclient_mock, _genre_items("Rock", [["Blues Rock"]] * 12 + [["Punk"]] * 6) + _filler(20)
    )
    await add_account(hass)
    await _select(hass, "year")

    assert all("›" not in label for label in _labels(await _shelving(hass)))


async def test_the_non_music_genre_is_shown_as_other_and_shelved_last(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker
) -> None:
    items = [
        release_item(
            1, 10, "Le Petit Prince", "Saint-Exupéry", genres=["Non-Music"], styles=["Audiobook"]
        ),
        release_item(2, 20, "Kind of Blue", "Miles Davis", genres=["Jazz"], styles=["Modal"]),
        release_item(3, 30, "Abba", "ABBA", genres=["Pop"], styles=[]),
    ]

    fr = await _shelve_genres(hass, aioclient_mock, items, language="fr")
    hass.config.language = "en"
    en = await _shelving(hass)

    assert _labels(fr) == ["Jazz", "Pop", "Autre"]
    assert _labels(en) == ["Jazz", "Pop", "Other"]
    assert all("Non-Music" != label for label in _labels(fr) + _labels(en))


@pytest.mark.parametrize("mode", ["artist", "genre", "style", "year"])
async def test_the_place_of_a_record_is_counted_inside_its_own_category(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker, mode
) -> None:
    """Jazz, 7 of 38: not 25 of the whole library, which says nothing about the shelf."""
    mock_collection(aioclient_mock, _items())
    await add_account(hass)
    await _select(hass, mode)
    shelving = await _shelving(hass)
    answer = await call_ws(hass_ws_client, hass, {"type": "vinyl_library/records", "limit": 100})
    shelf_of = {r["key"]: r["shelf"] for r in answer["result"]["records"]}

    assert shelf_of
    for section in shelving["sections"]:
        for position, item in enumerate(section["records"], start=1):
            assert shelf_of[item["key"]] == {
                "section": section["label"],
                "rank": position,
                "of": len(section["records"]),
            }
