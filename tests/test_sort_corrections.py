"""Correcting where an artist is filed: the name to file under, or the trigram itself."""

import pytest
from homeassistant.core import HomeAssistant
from pytest_homeassistant_custom_component.test_util.aiohttp import AiohttpClientMocker

from custom_components.vinyl_library.library import LIBRARY_KEY

from .discogs_fixtures import release_item
from .helpers import add_account, call_ws, mock_collection


def item(n, title, artist, artist_id, year=1970, **kw):
    return release_item(n, 1000 + n, title, artist, year=year, artist_id=artist_id, **kw)


async def setup(hass, aioclient_mock, items, persons=()):
    mock_collection(aioclient_mock, items)
    await add_account(hass)
    library = hass.data[LIBRARY_KEY]
    for p in persons:
        library.sort_info.set_kind(p, "person")
    return library


async def correct(hass, hass_ws_client, key, **fields):
    return await call_ws(
        hass_ws_client, hass, {"type": "vinyl_library/set_sort_override", "key": key, **fields}
    )


async def the_record(hass, hass_ws_client, n):
    scope = hass.data[LIBRARY_KEY].default_scope_key()
    answer = await call_ws(hass_ws_client, hass, {"type": "vinyl_library/records", "scope": scope})
    return next(r for r in answer["result"]["records"] if r["title"] == f"T{n}")


async def test_the_trigram_can_be_forced_for_an_artist_and_all_his_albums(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker
) -> None:
    items = [
        item(1, "T1", "Serge Gainsbourg", 11),
        item(2, "T2", "Serge Gainsbourg", 11, year=1980),
        item(3, "T3", "Brigitte Fontaine", 12),
    ]
    await setup(hass, aioclient_mock, items, persons=[11, 12])
    assert (await the_record(hass, hass_ws_client, 1))["trigram"] == "GAI"

    answer = await correct(hass, hass_ws_client, "artist:11", trigram="gbg")

    assert answer["success"], answer
    for n in (1, 2):
        record = await the_record(hass, hass_ws_client, n)
        assert record["trigram"] == "GBG"
        assert record["sort_overridden"] is True
    assert (await the_record(hass, hass_ws_client, 3))["trigram"] == "FON"


async def test_changing_the_name_recomputes_the_trigram(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker
) -> None:
    await setup(hass, aioclient_mock, [item(1, "T1", "Daft Punk", 13)])

    await correct(hass, hass_ws_client, "artist:13", name="Punk, Daft")

    record = await the_record(hass, hass_ws_client, 1)
    assert (record["sort_name"], record["trigram"]) == ("Punk, Daft", "PUN")


async def test_the_shelf_follows_the_correction(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker
) -> None:
    library = await setup(
        hass,
        aioclient_mock,
        [item(1, "T1", "Alpha", 21), item(2, "T2", "Omega", 22)],
    )

    await correct(hass, hass_ws_client, "artist:22", trigram="AAA")

    shelf = library.shelving(library.default_scope_key(), "artist")
    assert [r["title"] for s in shelf["sections"] for r in s["records"]] == ["T2", "T1"]


async def test_going_back_to_the_automatic_value_removes_the_correction(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker
) -> None:
    library = await setup(hass, aioclient_mock, [item(1, "T1", "Daft Punk", 13)])
    await correct(hass, hass_ws_client, "artist:13", trigram="XYZ")

    answer = await call_ws(
        hass_ws_client,
        hass,
        {
            "type": "vinyl_library/set_sort_override",
            "key": "artist:13",
            "name": None,
            "trigram": None,
        },
    )

    assert answer["success"], answer
    assert library.sort_info.overrides == {}
    record = await the_record(hass, hass_ws_client, 1)
    assert (record["trigram"], record["sort_overridden"]) == ("DAF", False)


@pytest.mark.parametrize("bad", ["ABCD", "A B", "é!", ""])
async def test_a_trigram_is_one_to_three_letters_or_digits(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker, bad
) -> None:
    library = await setup(hass, aioclient_mock, [item(1, "T1", "Daft Punk", 13)])

    answer = await correct(hass, hass_ws_client, "artist:13", trigram=bad)

    if bad == "":
        assert answer["success"]  # an empty field means "automatic"
    else:
        assert answer["success"] is False
        assert answer["error"]["code"] == "invalid_format"
    assert library.sort_info.overrides == {}


async def test_a_key_that_belongs_to_nobody_is_refused(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker
) -> None:
    await setup(hass, aioclient_mock, [item(1, "T1", "Daft Punk", 13)])

    answer = await correct(hass, hass_ws_client, "artist:999", trigram="ABC")

    assert answer["success"] is False
    assert answer["error"]["code"] == "not_found"


async def test_a_correction_survives_a_restart(
    hass: HomeAssistant, hass_storage, aioclient_mock: AiohttpClientMocker
) -> None:
    hass_storage["vinyl_library.sorting"] = {
        "version": 1,
        "minor_version": 1,
        "key": "vinyl_library.sorting",
        "data": {"overrides": {"artist:13": {"trigram": "XYZ"}}},
    }

    library = await setup(hass, aioclient_mock, [item(1, "T1", "Daft Punk", 13)])

    assert library.trigram_of(library.records(library.default_scope_key())[0]) == "XYZ"


async def test_only_administrators_can_correct(
    hass: HomeAssistant, hass_ws_client, hass_read_only_access_token, aioclient_mock
) -> None:
    await setup(hass, aioclient_mock, [item(1, "T1", "Daft Punk", 13)])

    answer = await call_ws(
        hass_ws_client,
        hass,
        {"type": "vinyl_library/set_sort_override", "key": "artist:13", "trigram": "ABC"},
        token=hass_read_only_access_token,
    )

    assert answer["success"] is False
    assert answer["error"]["code"] == "unauthorized"


async def test_the_artists_list_is_in_shelf_order_and_ready_to_be_edited(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker
) -> None:
    items = [
        item(1, "T1", "The Beatles", 31),
        item(2, "T2", "The Beatles", 31, year=1971),
        item(3, "T3", "Miles Davis", 32),
        item(4, "T4", "Various", 194, formats=["Compilation"]),
        item(5, "T5", "Daft Punk", 33),
    ]
    await setup(hass, aioclient_mock, items, persons=[32])
    await correct(hass, hass_ws_client, "artist:33", trigram="ZZZ")

    answer = await call_ws(hass_ws_client, hass, {"type": "vinyl_library/sort_artists"})

    assert answer["success"], answer
    assert answer["result"]["artists"] == [
        {
            "key": "artist:31",
            "artist": "The Beatles",
            "name": "Beatles",
            "trigram": "BEA",
            "overridden": False,
            "records": 2,
        },
        {
            "key": "artist:32",
            "artist": "Miles Davis",
            "name": "Davis, Miles",
            "trigram": "DAV",
            "overridden": False,
            "records": 1,
        },
        {
            "key": "artist:33",
            "artist": "Daft Punk",
            "name": "Daft Punk",
            "trigram": "ZZZ",
            "overridden": True,
            "records": 1,
        },
    ]
