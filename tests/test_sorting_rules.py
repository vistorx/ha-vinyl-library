"""How records are put in order: articles, family names, digits, compilations, soundtracks."""

from homeassistant.core import HomeAssistant
from pytest_homeassistant_custom_component.test_util.aiohttp import AiohttpClientMocker

from custom_components.vinyl_library.library import LIBRARY_KEY

from .discogs_fixtures import release_item
from .helpers import add_account, call_ws, mock_collection

VARIOUS = 194  # the Discogs id of "Various"


def item(n, title, artist, year=1970, artist_id=None, genres=None, styles=None, formats=None):
    return release_item(
        n,
        1000 + n,
        title,
        artist,
        year=year,
        artist_id=artist_id if artist_id is not None else 5000 + n,
        genres=genres or ["Rock"],
        styles=styles or ["Pop Rock"],
        formats=formats,
    )


async def setup(hass, aioclient_mock, items, persons=(), groups=()):
    mock_collection(aioclient_mock, items)
    await add_account(hass)
    library = hass.data[LIBRARY_KEY]
    for i in persons:
        library.sort_info.set_kind(i, "person")
    for i in groups:
        library.sort_info.set_kind(i, "group")
    library.notify()
    return library


async def shelving(hass, mode=None):
    library = hass.data[LIBRARY_KEY]
    return library.shelving(library.default_scope_key(), mode)


def titles(result):
    return [r["title"] for s in result["sections"] for r in s["records"]]


def labels(result):
    return [s["label"] for s in result["sections"]]


# ------------------------------------------------------------------ articles


async def test_a_leading_article_is_ignored_in_every_language(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker
) -> None:
    items = [
        item(1, "Marcia Baila", "Les Rita Mitsouko"),
        item(2, "OK Computer", "Radiohead"),
        item(3, "Abbey Road", "The Beatles"),
        item(4, "Aux armes", "La Femme"),
        item(5, "Lemon", "Lemon Jelly"),
    ]
    await setup(hass, aioclient_mock, items)

    result = await shelving(hass)

    assert titles(result) == ["Abbey Road", "Aux armes", "Lemon", "OK Computer", "Marcia Baila"]
    assert labels(result) == ["B", "F", "L", "R"]


# ------------------------------------------------------------------ people and groups


async def test_a_person_is_filed_under_the_family_name_and_a_group_as_written(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker
) -> None:
    items = [
        item(1, "Histoire de Melody Nelson", "Serge Gainsbourg", artist_id=11),
        item(2, "Kind of Blue", "Miles Davis", artist_id=12),
        item(3, "Discovery", "Daft Punk", artist_id=13),
        item(4, "Blue", "Joni Mitchell", artist_id=14),
    ]
    await setup(hass, aioclient_mock, items, persons=[11, 12, 14], groups=[13])

    result = await shelving(hass)

    assert titles(result) == ["Discovery", "Kind of Blue", "Histoire de Melody Nelson", "Blue"]
    assert labels(result) == ["D", "G", "M"]


async def test_until_it_is_known_whether_an_artist_is_a_person_the_name_is_filed_as_written(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker
) -> None:
    items = [item(1, "Kind of Blue", "Miles Davis"), item(2, "Discovery", "Daft Punk")]
    await setup(hass, aioclient_mock, items)

    result = await shelving(hass)

    assert titles(result) == ["Discovery", "Kind of Blue"]
    assert labels(result) == ["D", "M"]


async def test_the_last_word_is_the_family_name_particles_stay_with_the_given_names(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker
) -> None:
    items = [
        item(1, "Le Petit Prince", "Antoine de Saint-Exupéry", artist_id=21),
        item(2, "Symphony 9", "Ludwig van Beethoven", artist_id=22),
        item(3, "Dummy", "Portishead", artist_id=23),
    ]
    library = await setup(hass, aioclient_mock, items, persons=[21, 22], groups=[23])

    result = await shelving(hass)

    assert titles(result) == ["Symphony 9", "Dummy", "Le Petit Prince"]
    assert labels(result) == ["B", "P", "S"]
    trigrams = {
        r.title: library.trigram_of(r) for r in library.records(library.default_scope_key())
    }
    assert trigrams == {"Le Petit Prince": "SAI", "Symphony 9": "BEE", "Dummy": "POR"}


async def test_the_first_artist_of_a_record_decides(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker
) -> None:
    items = [item(1, "Getz/Gilberto", "Stan Getz", artist_id=31), item(2, "Aja", "Steely Dan")]
    await setup(hass, aioclient_mock, items, persons=[31])

    assert titles(await shelving(hass)) == ["Getz/Gilberto", "Aja"]


async def test_the_albums_of_one_artist_are_in_the_order_of_their_release(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker
) -> None:
    items = [
        item(1, "Recent", "Bob Dylan", year=2020, artist_id=41),
        item(2, "Oldest", "Bob Dylan", year=1963, artist_id=41),
        item(3, "Middle", "Bob Dylan", year=1975, artist_id=41),
    ]
    await setup(hass, aioclient_mock, items, persons=[41])

    assert titles(await shelving(hass)) == ["Oldest", "Middle", "Recent"]


# ------------------------------------------------------------------ digits


async def test_names_that_start_with_a_digit_come_before_the_a(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker
) -> None:
    items = [
        item(1, "Our Time in Eden", "10 000 Maniacs"),
        item(2, "Waterloo", "ABBA"),
        item(3, "Me Against the World", "2Pac", artist_id=51),
        item(4, "Zeit", "Zeit"),
    ]
    await setup(hass, aioclient_mock, items, persons=[51])

    result = await shelving(hass)

    assert labels(result) == ["0–9", "A", "Z"]
    assert titles(result) == ["Our Time in Eden", "Me Against the World", "Waterloo", "Zeit"]


# ------------------------------------------------------------------ compilations and soundtracks


async def test_compilations_and_soundtracks_are_kept_apart_at_the_end(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker
) -> None:
    items = [
        item(1, "Now 40", "Various", artist_id=VARIOUS, formats=["LP", "Compilation"]),
        item(2, "Abbey Road", "The Beatles"),
        item(
            3,
            "Blade Runner",
            "Vangelis",
            genres=["Electronic", "Stage & Screen"],
            styles=["Soundtrack"],
        ),
        item(4, "Greatest Hits", "Queen", formats=["LP", "Compilation"]),
        item(5, "Zeit", "Zeit"),
        item(6, "Pulp Fiction", "Various", artist_id=VARIOUS, styles=["Soundtrack"]),
    ]
    await setup(hass, aioclient_mock, items)

    result = await shelving(hass)

    assert labels(result) == ["B", "Q", "Z", "Compilations / Various artists", "Soundtracks"]
    assert titles(result) == [
        "Abbey Road",
        "Greatest Hits",
        "Zeit",
        "Now 40",
        "Blade Runner",
        "Pulp Fiction",
    ]


async def test_compilations_and_soundtracks_are_named_in_french_with_a_french_trigram(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker
) -> None:
    hass.config.language = "fr"
    items = [
        item(1, "Now 40", "Various", artist_id=VARIOUS, formats=["Compilation"]),
        item(2, "Pulp Fiction", "Various", artist_id=VARIOUS, styles=["Soundtrack"]),
    ]
    library = await setup(hass, aioclient_mock, items)

    result = await shelving(hass)

    assert labels(result) == ["Compilations / Divers artistes", "Bandes originales"]
    by_title = {
        r.title: library.trigram_of(r) for r in library.records(library.default_scope_key())
    }
    assert by_title == {"Now 40": "DIV", "Pulp Fiction": "BOF"}


async def test_in_the_other_modes_they_stay_in_their_shelf_but_come_last(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker
) -> None:
    items = [
        item(1, "Now 40", "Various", artist_id=VARIOUS, formats=["Compilation"]),
        item(2, "Waterloo", "ABBA", year=1974),
        item(3, "Abbey Road", "The Beatles"),
        item(4, "Zeit", "Zeit"),
    ]
    await setup(hass, aioclient_mock, items)

    result = await shelving(hass, "style")

    assert titles(result) == ["Waterloo", "Abbey Road", "Zeit", "Now 40"]


async def test_an_album_by_one_artist_that_discogs_calls_a_compilation_stays_under_him(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker
) -> None:
    """Discogs tags anthologies and posthumous albums "Compilation": only "Various" is a compilation."""
    items = [
        item(1, "Status", "Eric Dolphy", year=1960, formats=["LP", "Compilation", "Reissue"]),
        item(2, "Copenhagen Concert", "Eric Dolphy", year=1964, formats=["LP", "Compilation"]),
        item(3, "Abbey Road", "The Beatles"),
    ]
    library = await setup(hass, aioclient_mock, items)

    result = await shelving(hass)

    # Not asked of Discogs yet, so he is filed as written: what matters is that he is not in DIV.
    assert labels(result) == ["B", "E"]
    assert {
        r.title: library.trigram_of(r) for r in library.records(library.default_scope_key())
    } == {
        "Status": "ERI",
        "Copenhagen Concert": "ERI",
        "Abbey Road": "BEA",
    }


# ------------------------------------------------------------------ classical music


async def test_classical_music_is_filed_under_the_composer_when_it_is_known(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker
) -> None:
    items = [
        item(1, "Symphony 9", "Berliner Philharmoniker", genres=["Classical"], styles=["Romantic"]),
        item(2, "Requiem", "Orchestre de Paris", genres=["Classical"], styles=["Baroque"]),
        item(3, "Abbey Road", "The Beatles"),
    ]
    library = await setup(hass, aioclient_mock, items)
    library.sort_info.set_composer(1001, "Ludwig van Beethoven")
    library.sort_info.set_composer(1002, "")  # looked up: no composer credited

    result = await shelving(hass)

    # Beethoven (B-E-E) < Beatles (B-E-A)? No: BEA < BEE, then the performer-filed record: Orchestre
    assert titles(result) == ["Abbey Road", "Symphony 9", "Requiem"]
    by_title = {
        r.title: library.trigram_of(r) for r in library.records(library.default_scope_key())
    }
    assert by_title["Symphony 9"] == "BEE"
    assert by_title["Requiem"] == "ORC"


async def test_the_composer_only_counts_for_classical_records(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker
) -> None:
    items = [item(1, "Abbey Road", "The Beatles")]
    library = await setup(hass, aioclient_mock, items)
    library.sort_info.set_composer(1001, "Ludwig van Beethoven")

    record = library.records(library.default_scope_key())[0]

    assert library.trigram_of(record) == "BEA"


# ------------------------------------------------------------------ what the panel is told


async def test_every_record_and_every_shelf_item_carries_its_trigram_and_sort_name(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker
) -> None:
    items = [
        item(1, "Kind of Blue", "Miles Davis", artist_id=12, genres=["Jazz"], styles=["Modal"])
    ]
    await setup(hass, aioclient_mock, items, persons=[12])

    records = await call_ws(hass_ws_client, hass, {"type": "vinyl_library/records"})
    record = records["result"]["records"][0]
    result = await shelving(hass)

    assert record["trigram"] == "DAV"
    assert record["sort_name"] == "Davis, Miles"
    assert result["sections"][0]["records"][0]["trigram"] == "DAV"


async def test_the_shelf_says_where_it_starts_and_stops_in_trigrams(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker
) -> None:
    items = [
        item(1, "A", "Aphex Twin", styles=["Techno"]),
        item(2, "B", "Daft Punk", styles=["Techno"]),
        item(3, "Z", "Zeit", styles=["Techno"]),
    ]
    await setup(hass, aioclient_mock, items)

    result = await shelving(hass, "style")

    assert result["sections"][0]["span"] == "APH – ZEI"
