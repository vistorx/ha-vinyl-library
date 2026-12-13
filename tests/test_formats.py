"""Formats (#20): a Discogs collection can hold CDs and cassettes next to the vinyl.

Three tools, one idea: see everything (default), narrow the view with a filter, or leave a format
out for good in the options. Each format has its own shelves.
"""

import pytest
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import ServiceValidationError
from pytest_homeassistant_custom_component.test_util.aiohttp import AiohttpClientMocker

from custom_components.vinyl_library.const import DOMAIN
from custom_components.vinyl_library.library import LIBRARY_KEY

from .discogs_fixtures import release_item
from .helpers import add_account, call_ws, entity_id_of, mock_collection


def _rec(i, title, artist, format_name="Vinyl", descriptions=None, genre="Jazz"):
    return release_item(
        i,
        100 + i,
        title,
        artist,
        genres=[genre],
        styles=[],
        formats=descriptions,
        format_name=format_name,
    )


MIXED = [
    _rec(1, "Kind of Blue", "Miles Davis"),
    _rec(2, "Blue Train", "John Coltrane"),
    _rec(3, "Giant Steps", "John Coltrane"),
    _rec(4, "Abbey Road CD", "The Beatles", "CD", ["Album"], genre="Rock"),
    _rec(5, "Aja CD", "Steely Dan", "CD", ["Album"], genre="Rock"),
    _rec(6, "Demo tape", "Some Band", "Cassette", ["Album"], genre="Rock"),
    _rec(7, "Both", "Prince", "Vinyl", ["LP"], genre="Pop"),
]
VINYL_ONLY = [i for i in MIXED if i["basic_information"]["formats"][0]["name"] == "Vinyl"]


async def _setup(hass, aioclient_mock, items=MIXED):
    mock_collection(aioclient_mock, items)
    return await add_account(hass)


async def _records(hass, ws, **filters):
    answer = await call_ws(ws, hass, {"type": "vinyl_library/records", **filters})
    assert answer["success"], answer
    return answer["result"]["records"]


def _titles(records):
    return {r["title"] for r in records}


# ----- the format of a record


async def test_a_record_tells_its_format_apart_from_its_descriptions(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker
) -> None:
    await _setup(hass, aioclient_mock)

    records = {r["title"]: r for r in await _records(hass, hass_ws_client)}

    assert records["Kind of Blue"]["formats"] == ["Vinyl"]
    assert records["Abbey Road CD"]["formats"] == ["CD"]
    assert records["Demo tape"]["formats"] == ["Cassette"]


# ----- 1. the filter


async def test_the_facets_list_the_formats_of_the_collection_most_numerous_first(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker
) -> None:
    await _setup(hass, aioclient_mock)

    answer = await call_ws(hass_ws_client, hass, {"type": "vinyl_library/facets"})

    assert answer["result"]["formats"] == [
        {"value": "Vinyl", "count": 4},
        {"value": "CD", "count": 2},
        {"value": "Cassette", "count": 1},
    ]


async def test_a_vinyl_only_collection_has_a_single_format_so_the_panel_can_hide_the_filter(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker
) -> None:
    await _setup(hass, aioclient_mock, VINYL_ONLY)

    answer = await call_ws(hass_ws_client, hass, {"type": "vinyl_library/facets"})

    assert answer["result"]["formats"] == [{"value": "Vinyl", "count": 4}]


async def test_the_collection_can_be_filtered_by_format(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker
) -> None:
    await _setup(hass, aioclient_mock)

    assert _titles(await _records(hass, hass_ws_client, formats=["CD"])) == {
        "Abbey Road CD",
        "Aja CD",
    }
    # any ticked value matches
    assert _titles(await _records(hass, hass_ws_client, formats=["CD", "cassette"])) == {
        "Abbey Road CD",
        "Aja CD",
        "Demo tape",
    }
    # and the filters narrow each other down
    assert _titles(await _records(hass, hass_ws_client, formats=["CD"], genres=["Jazz"])) == set()


async def test_the_pick_takes_the_format_filter_too(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker
) -> None:
    await _setup(hass, aioclient_mock)

    for _ in range(12):
        answer = await call_ws(
            hass_ws_client, hass, {"type": "vinyl_library/pick", "formats": ["Vinyl"]}
        )
        assert answer["result"]["formats"] == ["Vinyl"]


async def test_the_pick_service_takes_a_format(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker
) -> None:
    await _setup(hass, aioclient_mock)

    for _ in range(12):
        answer = await hass.services.async_call(
            DOMAIN, "pick", {"format": ["CD"]}, blocking=True, return_response=True
        )
        assert answer["record"]["formats"] == ["CD"]


# ----- 2. the shelves


async def _shelving(hass, ws, **extra):
    answer = await call_ws(ws, hass, {"type": "vinyl_library/shelving", **extra})
    assert answer["success"], answer
    return answer["result"]


@pytest.mark.parametrize("mode", ["artist", "genre", "style", "year"])
async def test_each_format_has_its_own_shelves_in_every_mode(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker, mode
) -> None:
    await _setup(hass, aioclient_mock)

    sections = (await _shelving(hass, hass_ws_client, mode=mode))["sections"]

    order = [s["format"] for s in sections]
    # the most numerous format first, and a format is never cut in two by another
    assert [f for i, f in enumerate(order) if i == 0 or f != order[i - 1]] == [
        "Vinyl",
        "CD",
        "Cassette",
    ]
    by_format = {}
    for s in sections:
        by_format.setdefault(s["format"], []).extend(r["title"] for r in s["records"])
    assert set(by_format["Vinyl"]) == {"Kind of Blue", "Blue Train", "Giant Steps", "Both"}
    assert set(by_format["CD"]) == {"Abbey Road CD", "Aja CD"}


async def test_the_rank_of_a_record_counts_inside_its_own_format(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker
) -> None:
    await _setup(hass, aioclient_mock)

    sections = (await _shelving(hass, hass_ws_client, mode="artist"))["sections"]
    cds = [r for s in sections if s["format"] == "CD" for r in s["records"]]

    assert [(r["rank"], r["of"]) for r in cds] == [(1, 2), (2, 2)]


async def test_a_record_knows_its_format_shelf(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker
) -> None:
    await _setup(hass, aioclient_mock)

    records = {r["title"]: r for r in await _records(hass, hass_ws_client)}

    assert records["Aja CD"]["shelf"]["format"] == "CD"
    assert records["Kind of Blue"]["shelf"]["format"] == "Vinyl"


async def test_a_collection_of_one_format_is_shelved_as_before(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker
) -> None:
    await _setup(hass, aioclient_mock, VINYL_ONLY)

    result = await _shelving(hass, hass_ws_client, mode="artist")
    records = await _records(hass, hass_ws_client)

    assert all(s["format"] is None for s in result["sections"])
    assert all("format" not in r["shelf"] for r in records)


# ----- 3. switching a format off in the options


async def _formats_in_options(hass, entry, selected):
    flow = await hass.config_entries.options.async_init(entry.entry_id)
    form_schema = flow["data_schema"].schema
    assert "formats" in {str(k) for k in form_schema}
    result = await hass.config_entries.options.async_configure(
        flow["flow_id"], {"group": "", "formats": selected}
    )
    await hass.async_block_till_done()
    return flow, result


async def test_the_options_offer_the_formats_of_the_collection_all_ticked_by_default(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker
) -> None:
    entry = await _setup(hass, aioclient_mock)

    flow = await hass.config_entries.options.async_init(entry.entry_id)
    key = next(k for k in flow["data_schema"].schema if str(k) == "formats")

    assert key.default() == ["Vinyl", "CD", "Cassette"]
    assert flow["data_schema"].schema[key].config["options"] == ["Vinyl", "CD", "Cassette"]


async def test_a_format_switched_off_is_left_out_everywhere(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker
) -> None:
    entry = await _setup(hass, aioclient_mock)
    assert hass.states.get(entity_id_of(hass, "sensor", "record_count")).state == "7"

    await _formats_in_options(hass, entry, ["Vinyl", "Cassette"])  # the CDs are off

    assert hass.states.get(entity_id_of(hass, "sensor", "record_count")).state == "5"
    titles = _titles(await _records(hass, hass_ws_client))
    assert "Abbey Road CD" not in titles and "Demo tape" in titles
    facets = (await call_ws(hass_ws_client, hass, {"type": "vinyl_library/facets"}))["result"]
    assert [f["value"] for f in facets["formats"]] == ["Vinyl", "Cassette"]
    sections = (await _shelving(hass, hass_ws_client, mode="artist"))["sections"]
    assert {s["format"] for s in sections} == {"Vinyl", "Cassette"}
    stats = (await call_ws(hass_ws_client, hass, {"type": "vinyl_library/stats"}))["result"]
    assert stats["records"] == 5
    for _ in range(15):
        pick = await call_ws(hass_ws_client, hass, {"type": "vinyl_library/pick"})
        assert pick["result"]["formats"] != ["CD"]


async def test_with_one_format_left_the_filter_goes_away(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker
) -> None:
    entry = await _setup(hass, aioclient_mock)

    await _formats_in_options(hass, entry, ["Vinyl"])

    facets = (await call_ws(hass_ws_client, hass, {"type": "vinyl_library/facets"}))["result"]
    assert len(facets["formats"]) == 1
    sections = (await _shelving(hass, hass_ws_client, mode="artist"))["sections"]
    assert all(s["format"] is None for s in sections)  # one format: shelved as before


async def test_a_format_switched_off_can_be_switched_back_on(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker
) -> None:
    entry = await _setup(hass, aioclient_mock)
    await _formats_in_options(hass, entry, ["Vinyl"])

    await _formats_in_options(hass, entry, ["Vinyl", "CD", "Cassette"])

    assert hass.states.get(entity_id_of(hass, "sensor", "record_count")).state == "7"


async def test_the_play_log_of_a_switched_off_format_is_kept(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker
) -> None:
    entry = await _setup(hass, aioclient_mock)
    cd = next(r for r in await _records(hass, hass_ws_client) if r["title"] == "Aja CD")
    await call_ws(hass_ws_client, hass, {"type": "vinyl_library/log_play", "record": cd["key"]})
    library = hass.data[LIBRARY_KEY]

    await _formats_in_options(hass, entry, ["Vinyl", "Cassette"])

    assert len(library.plays.for_record(cd["key"])) == 1  # kept, just not shown
    with pytest.raises(ServiceValidationError):  # and a hidden record cannot be played
        library.log_play(cd["key"])
    await _formats_in_options(hass, entry, ["Vinyl", "CD", "Cassette"])
    assert len(library.plays.for_record(cd["key"])) == 1


async def test_a_format_switched_off_stays_off_when_the_collection_changes(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker
) -> None:
    entry = await _setup(hass, aioclient_mock)
    await _formats_in_options(hass, entry, ["Vinyl", "Cassette"])

    # a new format appears on Discogs later: it is on by default, the CDs stay off
    aioclient_mock.clear_requests()
    mock_collection(aioclient_mock, [*MIXED, _rec(8, "Disc", "X", "File", ["MP3"])])
    await entry.runtime_data.async_refresh()
    await hass.async_block_till_done()

    assert hass.states.get(entity_id_of(hass, "sensor", "record_count")).state == "6"
    flow = await hass.config_entries.options.async_init(entry.entry_id)
    key = next(k for k in flow["data_schema"].schema if str(k) == "formats")
    assert key.default() == ["Vinyl", "Cassette", "File"]


async def test_a_daily_card_never_keeps_a_record_of_a_format_switched_off(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker
) -> None:
    entry = await _setup(hass, aioclient_mock, [_rec(i, f"CD {i}", f"A{i}", "CD") for i in (1, 2)])
    state = await call_ws(hass_ws_client, hass, {"type": "vinyl_library/daily", "kind": "random"})
    assert state["result"]["record"]["formats"] == ["CD"]

    aioclient_mock.clear_requests()
    mock_collection(
        aioclient_mock, [*[_rec(i, f"CD {i}", f"A{i}", "CD") for i in (1, 2)], _rec(3, "LP", "B")]
    )
    await entry.runtime_data.async_refresh()
    await _formats_in_options(hass, entry, ["Vinyl"])

    state = await call_ws(hass_ws_client, hass, {"type": "vinyl_library/daily", "kind": "random"})
    assert state["result"]["record"]["title"] == "LP"
