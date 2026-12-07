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


def _members(shelving: dict, label: str) -> set[str]:
    section = next(s for s in shelving["sections"] if s["label"] == label)
    return {r["title"] for r in section["records"]}


ROCK = [
    # classic & roots
    ["Blues Rock", "Classic Rock"],
    ["Hard Rock"],
    ["Rockabilly"],
    ["Mod"],
    ["Beat"],
    ["Folk Rock", "Soft Rock"],
    ["Psychedelic Rock"],
    ["Prog Rock"],
    # alternative, indie, new wave & punk (win over classic when both match)
    ["Alternative Rock", "New Wave"],
    ["Indie Rock"],
    ["Punk"],
    ["Ska"],
    ["Blues Rock", "New Wave"],
    ["Parody", "Europop", "Punk", "Classic Rock"],
    # chanson & pop rock (chanson wins over everything, pop rock loses to the rest)
    ["Chanson", "Pop Rock"],
    ["Blues Rock", "Chanson"],
    ["Alternative Rock", "Chanson"],
    ["Pop Rock"],
    ["Soft Rock"],
    # nothing the families know
    [],
]


async def test_a_heavy_rock_genre_is_grouped_into_a_few_families_not_one_section_per_style(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker
) -> None:
    items = _genre_items("Rock", ROCK) + _filler(20)  # 20 of 40 = 50 % rock

    shelving = await _shelve_genres(
        hass, aioclient_mock, items, language="fr", ws=hass_ws_client, preset="rock_only"
    )

    rock = [s for s in shelving["sections"] if s["group"] == "Rock"]
    assert [s["label"] for s in rock] == [
        "Rock classique & racines",
        "Alternatif, indie, new wave & punk",
        "Pop rock & chanson française",
        "Rock › Autre",
    ]
    assert _members(shelving, "Rock classique & racines") == {
        "Rock 0",
        "Rock 1",
        "Rock 2",
        "Rock 3",
        "Rock 4",
        "Rock 5",
        "Rock 6",
        "Rock 7",
    }
    assert _members(shelving, "Alternatif, indie, new wave & punk") == {
        "Rock 8",
        "Rock 9",
        "Rock 10",
        "Rock 11",
        "Rock 12",
        "Rock 13",
    }
    assert _members(shelving, "Pop rock & chanson française") == {
        "Rock 14",
        "Rock 15",
        "Rock 16",
        "Rock 17",
        "Rock 18",
    }
    assert _members(shelving, "Rock › Autre") == {"Rock 19"}


async def test_family_names_follow_the_language_of_the_instance(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker
) -> None:
    items = _genre_items("Rock", ROCK) + _filler(20)

    shelving = await _shelve_genres(
        hass, aioclient_mock, items, language="en", ws=hass_ws_client, preset="rock_only"
    )

    labels = [s["label"] for s in shelving["sections"] if s["group"] == "Rock"]
    assert labels == [
        "Classic & roots rock",
        "Alternative, indie, new wave & punk",
        "Pop rock & French chanson",
        "Rock › Other",
    ]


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
    mock_collection(aioclient_mock, _genre_items("Rock", ROCK) + _filler(20))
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
