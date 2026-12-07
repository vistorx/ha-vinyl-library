from datetime import timedelta

import pytest
from homeassistant.components.select import ATTR_OPTION, SERVICE_SELECT_OPTION
from homeassistant.core import HomeAssistant
from pytest_homeassistant_custom_component.common import async_fire_time_changed
from pytest_homeassistant_custom_component.test_util.aiohttp import AiohttpClientMocker

from .discogs_fixtures import USER_ID, release_item
from .helpers import add_account, call_ws, mock_collection

SELECT = "select.testuser_shelving_mode"


def _item(i: int, genres: str | list[str], styles: list[str], title: str | None = None) -> dict:
    genres = [genres] if isinstance(genres, str) else genres
    return release_item(
        i, 100 + i, title or f"{genres[0]} {i}", f"Artist {i:02d}", genres=genres, styles=styles
    )


async def _setup(hass, aioclient_mock, items):
    mock_collection(aioclient_mock, items)
    await add_account(hass)
    await hass.services.async_call(
        "select", SERVICE_SELECT_OPTION, {"entity_id": SELECT, ATTR_OPTION: "genre"}, blocking=True
    )


async def _shelving(hass, ws, language: str = "fr") -> dict:
    hass.config.language = language
    return (await call_ws(ws, hass, {"type": "vinyl_library/shelving"}))["result"]


def _sections(shelving: dict) -> dict[str, set[str]]:
    return {s["label"]: {r["title"] for r in s["records"]} for s in shelving["sections"]}


async def _overview(hass, ws) -> dict:
    return (await call_ws(ws, hass, {"type": "vinyl_library/families"}))["result"]


async def _save(hass, ws, families) -> dict:
    return await call_ws(ws, hass, {"type": "vinyl_library/set_families", "families": families})


# ---------------------------------------------------------------- how a record finds its group


async def test_a_style_wins_over_the_genres_listed_on_the_record(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker
) -> None:
    await _setup(
        hass,
        aioclient_mock,
        [
            _item(1, ["Jazz", "Pop"], ["Chanson", "Easy Listening"], "Gainsbourg"),
            _item(2, ["Electronic", "Pop"], ["Chanson", "Synth-pop"], "Daho"),
            _item(3, ["Electronic", "Jazz", "Funk / Soul"], ["Soul", "Jazzdance"], "Sade"),
            _item(4, ["Rock"], ["Ska"], "Offenders"),
            _item(5, ["Electronic", "Rock"], ["New Wave", "Synth-pop"], "Cure"),
        ],
    )

    sections = _sections(await _shelving(hass, hass_ws_client))

    assert sections["Chanson française"] == {"Gainsbourg", "Daho"}
    assert sections["Soul & smooth jazz"] == {"Sade"}
    assert sections["Reggae, ska & dub"] == {"Offenders"}
    assert sections["Alternatif, indie, new wave & punk"] == {"Cure"}


async def test_without_a_matching_style_any_listed_genre_counts_and_the_group_order_decides(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker
) -> None:
    # The order Discogs lists the genres in carries no meaning: both orders end up in Jazz,
    # because the Jazz group ranks before the Pop one.
    await _setup(
        hass,
        aioclient_mock,
        [
            _item(1, ["Pop", "Jazz"], ["Swing"], "Dance Bands"),
            _item(2, ["Jazz", "Pop"], ["Swing"], "Dance Bands 2"),
            _item(3, ["Folk, World, & Country", "Jazz"], ["African"], "Bonga"),
            _item(4, ["Classical", "Stage & Screen"], ["Score"], "Hisaishi"),
            _item(5, ["Electronic", "Stage & Screen"], ["Ambient"], "C418"),
        ],
    )

    sections = _sections(await _shelving(hass, hass_ws_client))

    assert sections["Jazz"] == {"Dance Bands", "Dance Bands 2", "Bonga"}
    assert sections["Classique"] == {"Hisaishi"}
    assert sections["Électronique"] == {"C418"}


async def test_every_genre_discogs_has_a_home_by_default(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker
) -> None:
    genres = [
        "Blues", "Brass & Military", "Children's", "Classical", "Electronic",
        "Folk, World, & Country", "Funk / Soul", "Hip Hop", "Jazz", "Latin", "Non-Music",
        "Pop", "Reggae", "Rock", "Stage & Screen",
    ]  # fmt: skip
    await _setup(hass, aioclient_mock, [_item(i, g, [], g) for i, g in enumerate(genres, 1)])

    sections = _sections(await _shelving(hass, hass_ws_client, "en"))

    placed = set().union(*sections.values())
    assert placed == set(genres)
    assert sections["Other"] >= {"Non-Music", "Latin", "Stage & Screen"}


async def test_a_record_with_no_genre_at_all_goes_last_as_unknown(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker
) -> None:
    await _setup(
        hass, aioclient_mock, [_item(1, "Jazz", [], "Jazz one"), _item(2, [], [], "Nothing")]
    )

    labels = [s["label"] for s in (await _shelving(hass, hass_ws_client, "en"))["sections"]]

    assert labels == ["Jazz", "Unknown"]


async def test_groups_come_in_their_own_order_and_names_follow_the_language(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker
) -> None:
    await _setup(
        hass,
        aioclient_mock,
        [
            _item(1, "Jazz", ["Modal"], "a"),
            _item(2, "Rock", ["Chanson"], "b"),
            _item(3, "Rock", ["Blues Rock"], "c"),
            _item(4, "Electronic", [], "d"),
        ],
    )

    fr = [s["label"] for s in (await _shelving(hass, hass_ws_client, "fr"))["sections"]]
    en = [s["label"] for s in (await _shelving(hass, hass_ws_client, "en"))["sections"]]

    assert fr == ["Rock classique & racines", "Chanson française", "Jazz", "Électronique"]
    assert en == ["Classic & roots rock", "French chanson", "Jazz", "Electronic"]


# ---------------------------------------------------------------- configuring the groups


async def test_a_disabled_group_hands_its_records_to_the_next_one(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker
) -> None:
    await _setup(hass, aioclient_mock, [_item(1, ["Jazz", "Pop"], ["Chanson"], "Gainsbourg")])
    families = (await _overview(hass, hass_ws_client))["families"]
    next(f for f in families if f["id"] == "chanson")["enabled"] = False

    saved = await _save(hass, hass_ws_client, families)
    sections = _sections(await _shelving(hass, hass_ws_client))

    assert saved["success"], saved
    assert sections == {"Jazz": {"Gainsbourg"}}  # Jazz ranks before Pop


async def test_priority_not_shelf_position_decides_which_group_claims_a_record(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker
) -> None:
    await _setup(
        hass, aioclient_mock, [_item(1, "Rock", ["Alternative Rock", "Chanson"], "Renaud")]
    )
    families = (await _overview(hass, hass_ws_client))["families"]
    by_id = {f["id"]: f for f in families}
    assert _sections(await _shelving(hass, hass_ws_client)) == {"Chanson française": {"Renaud"}}

    by_id["alternative"]["priority"] = 0
    await _save(hass, hass_ws_client, families)

    assert (
        "Renaud"
        in _sections(await _shelving(hass, hass_ws_client))["Alternatif, indie, new wave & punk"]
    )


async def test_groups_can_be_composed_from_discogs_genres_and_styles(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker
) -> None:
    await _setup(
        hass,
        aioclient_mock,
        [
            _item(1, "Jazz", ["Modal"], "Kind of Blue"),
            _item(2, "Funk / Soul", ["Soul"], "Sam"),
            _item(3, "Reggae", ["Roots Reggae"], "Marley"),
            _item(4, "Rock", [], "Plain rock"),
        ],
    )
    families = (await _overview(hass, hass_ws_client))["families"]
    families.insert(
        0,
        {
            "id": "black_music",
            "name": "Musiques noires",
            "styles": [],
            "genres": ["Jazz", "Funk / Soul", "Reggae"],
            "enabled": True,
            "priority": 0,
        },
    )

    saved = await _save(hass, hass_ws_client, families)
    sections = _sections(await _shelving(hass, hass_ws_client))
    after = await _overview(hass, hass_ws_client)

    assert saved["success"], saved
    assert sections["Musiques noires"] == {"Kind of Blue"}
    # A style is more precise than a genre: even a group with a better priority does not take
    # what a style group claims. To take them, edit or switch off those style groups.
    assert sections["Soul & smooth jazz"] == {"Sam"}
    assert sections["Reggae, ska & dub"] == {"Marley"}
    assert sections["Rock"] == {"Plain rock"}
    assert after["preset"] == "custom"


async def test_the_overview_counts_each_group_lists_genres_and_styles_nobody_claims(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker
) -> None:
    await _setup(
        hass,
        aioclient_mock,
        [
            _item(1, "Rock", ["Blues Rock"], "a"),
            _item(2, ["Jazz", "Pop"], ["Chanson"], "b"),
            _item(3, "Jazz", ["Modal"], "c"),
        ],
    )

    overview = await _overview(hass, hass_ws_client)

    counts = {f["id"]: f["count"] for f in overview["families"]}
    assert counts["classic"] == 1
    assert counts["chanson"] == 1
    assert counts["jazz"] == 1
    assert "Jazz" in next(f for f in overview["families"] if f["id"] == "jazz")["genres"]
    assert overview["unclassified"] == []
    assert len(overview["discogs_genres"]) == 15
    assert {p["id"] for p in overview["presets"]} == {"genre_groups", "discogs_genres"}


async def test_the_pure_discogs_genres_preset_shelves_one_group_per_genre_and_nothing_else(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker
) -> None:
    await _setup(
        hass,
        aioclient_mock,
        [
            _item(1, ["Jazz", "Pop"], ["Chanson"], "Gainsbourg"),
            _item(2, "Rock", ["Blues Rock"], "Led"),
            _item(3, "Non-Music", [], "Talk"),
        ],
    )

    await call_ws(
        hass_ws_client, hass, {"type": "vinyl_library/apply_preset", "preset": "discogs_genres"}
    )
    shelving = await _shelving(hass, hass_ws_client)

    assert [s["label"] for s in shelving["sections"]] == ["Jazz", "Rock", "Autre"]
    assert (await _overview(hass, hass_ws_client))["preset"] == "discogs_genres"


async def test_a_record_can_be_forced_into_a_group_and_released_again(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker
) -> None:
    await _setup(
        hass,
        aioclient_mock,
        [
            _item(5, "Rock", ["Soft Rock"], "Alchemy"),
            _item(6, "Rock", ["Soft Rock", "Pop Rock"], "Vanessa"),
        ],
    )
    alchemy = f"{USER_ID}:5"
    assert _sections(await _shelving(hass, hass_ws_client))["Pop rock"] == {"Alchemy", "Vanessa"}

    forced = await call_ws(
        hass_ws_client,
        hass,
        {"type": "vinyl_library/set_family_override", "record": alchemy, "family": "classic"},
    )
    sections = _sections(await _shelving(hass, hass_ws_client))
    assert forced["success"]
    assert sections["Rock classique & racines"] == {"Alchemy"}
    assert sections["Pop rock"] == {"Vanessa"}
    record = await call_ws(hass_ws_client, hass, {"type": "vinyl_library/record", "key": alchemy})
    assert record["result"]["family_override"] == "classic"

    await call_ws(
        hass_ws_client,
        hass,
        {"type": "vinyl_library/set_family_override", "record": alchemy, "family": None},
    )
    assert _sections(await _shelving(hass, hass_ws_client))["Pop rock"] == {"Alchemy", "Vanessa"}


_GOOD = {"id": "a", "name": "A", "styles": [], "genres": [], "enabled": True, "priority": 1}


@pytest.mark.parametrize(
    "bad",
    [
        [{**_GOOD, "name": ""}],
        [_GOOD, {**_GOOD, "name": "B"}],
        [{**_GOOD, "id": "Bad Id!"}],
        [{**_GOOD, "styles": ["x"] * 200}],
        [{**_GOOD, "genres": ["x"] * 40}],
        [{**_GOOD, "priority": "first"}],
    ],
)
async def test_invalid_group_lists_are_refused_and_change_nothing(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker, bad
) -> None:
    await _setup(hass, aioclient_mock, [_item(1, "Jazz", [], "a")])

    answer = await _save(hass, hass_ws_client, bad)

    assert answer["success"] is False
    assert (await _overview(hass, hass_ws_client))["preset"] == "genre_groups"


async def test_only_administrators_can_change_the_groups_but_anybody_can_read_them(
    hass: HomeAssistant, hass_ws_client, hass_read_only_access_token, aioclient_mock
) -> None:
    await _setup(hass, aioclient_mock, [_item(1, "Jazz", [], "a")])

    for payload in (
        {"type": "vinyl_library/apply_preset", "preset": "discogs_genres"},
        {"type": "vinyl_library/set_families", "families": []},
        {"type": "vinyl_library/set_family_override", "record": f"{USER_ID}:1", "family": None},
    ):
        answer = await call_ws(hass_ws_client, hass, payload, token=hass_read_only_access_token)
        assert answer["success"] is False
        assert answer["error"]["code"] == "unauthorized"
    read = await call_ws(
        hass_ws_client, hass, {"type": "vinyl_library/families"}, token=hass_read_only_access_token
    )
    assert read["success"]


async def test_an_older_panel_that_still_sends_heavy_only_keeps_working(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker
) -> None:
    await _setup(hass, aioclient_mock, [_item(1, "Jazz", [], "a")])
    families = (await _overview(hass, hass_ws_client))["families"]

    answer = await call_ws(
        hass_ws_client,
        hass,
        {"type": "vinyl_library/set_families", "families": families, "heavy_only": False},
    )

    assert answer["success"], answer


# ---------------------------------------------------------------- storage and updates


async def test_the_choice_is_stored_so_it_survives_a_restart(
    hass: HomeAssistant, hass_ws_client, hass_storage, freezer, aioclient_mock: AiohttpClientMocker
) -> None:
    await _setup(hass, aioclient_mock, [_item(1, "Jazz", [], "a")])

    await call_ws(
        hass_ws_client, hass, {"type": "vinyl_library/apply_preset", "preset": "discogs_genres"}
    )
    freezer.tick(timedelta(seconds=5))
    async_fire_time_changed(hass)
    await hass.async_block_till_done()

    assert hass_storage["vinyl_library.families"]["data"]["preset"] == "discogs_genres"


def _stored(preset: str, families: list[dict], overrides: dict | None = None) -> dict:
    return {
        "version": 1,
        "minor_version": 1,
        "key": "vinyl_library.families",
        "data": {"preset": preset, "overrides": overrides or {}, "families": families},
    }


async def test_a_stored_custom_list_is_loaded_exactly_as_saved(
    hass: HomeAssistant, hass_ws_client, hass_storage, aioclient_mock: AiohttpClientMocker
) -> None:
    hass_storage["vinyl_library.families"] = _stored(
        "custom", [{**_GOOD, "id": "mine", "name": "Mon rock", "genres": ["Rock"]}]
    )

    await _setup(hass, aioclient_mock, [_item(1, "Rock", [], "a"), _item(2, "Jazz", [], "b")])

    sections = _sections(await _shelving(hass, hass_ws_client))
    assert sections["Mon rock"] == {"a"}
    assert sections["Jazz"] == {"b"}  # nobody claims it: it keeps its own genre section


async def test_a_stored_preset_is_rebuilt_from_the_code_so_updates_reach_it(
    hass: HomeAssistant, hass_ws_client, hass_storage, aioclient_mock: AiohttpClientMocker
) -> None:
    hass_storage["vinyl_library.families"] = _stored(
        "genre_groups", [{**_GOOD, "id": "chanson", "name": "old"}], {f"{USER_ID}:1": "chanson"}
    )

    await _setup(hass, aioclient_mock, [_item(1, "Jazz", [], "a")])

    overview = await _overview(hass, hass_ws_client)
    assert len(overview["families"]) > 5
    assert overview["overrides"] == {f"{USER_ID}:1": "chanson"}  # the user's choices are kept


@pytest.mark.parametrize("legacy", ["cross_genre", "rock_only"])
async def test_presets_of_earlier_versions_become_the_default_and_keep_the_overrides(
    hass: HomeAssistant, hass_ws_client, hass_storage, aioclient_mock, legacy
) -> None:
    hass_storage["vinyl_library.families"] = _stored(legacy, [], {f"{USER_ID}:1": "classic"})

    await _setup(hass, aioclient_mock, [_item(1, "Jazz", [], "a")])

    overview = await _overview(hass, hass_ws_client)
    assert overview["preset"] == "genre_groups"
    assert overview["overrides"] == {f"{USER_ID}:1": "classic"}


# ---------------------------------------------------------------- the records that were misfiled


async def test_the_misfiled_records_end_up_where_the_owner_says(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker
) -> None:
    def rel(i, genres, styles, title):
        return _item(i, genres, styles, title)

    await _setup(
        hass,
        aioclient_mock,
        [
            rel(
                1,
                ["Jazz", "Pop", "Stage & Screen"],
                ["Chanson", "Easy Listening"],
                "Succès 2 Disques",
            ),
            rel(2, ["Electronic", "Pop"], ["Chanson", "Synth-pop"], "Pour Nos Vies Martiennes"),
            rel(3, ["Rock", "Pop"], ["Soft Rock"], "Alchemy"),
            rel(
                4,
                ["Electronic", "Jazz", "Latin", "Funk / Soul", "Pop"],
                ["Soul", "Jazzdance"],
                "Smooth Operator",
            ),
            rel(5, ["Jazz", "Pop"], ["Smooth Jazz"], "Is It A Crime?"),
            rel(6, ["Electronic", "Rock"], ["New Wave", "Synth-pop"], "The Head On The Door"),
            rel(7, ["Rock"], ["Ska"], "Sounds From Underground"),
            rel(8, ["Rock", "Pop"], ["Soft Rock", "Pop Rock"], "Vanessa Paradis"),
            rel(9, ["Jazz", "Funk / Soul"], ["Fusion", "Jazz-Funk"], "Spectrum"),
        ],
    )

    sections = _sections(await _shelving(hass, hass_ws_client))

    assert sections["Chanson française"] == {"Succès 2 Disques", "Pour Nos Vies Martiennes"}
    assert sections["Soul & smooth jazz"] == {"Smooth Operator", "Is It A Crime?"}
    assert sections["Alternatif, indie, new wave & punk"] == {"The Head On The Door"}
    assert sections["Reggae, ska & dub"] == {"Sounds From Underground"}
    assert sections["Pop rock"] == {"Alchemy", "Vanessa Paradis"}  # Alchemy: forced per record
    assert sections["Jazz"] == {"Spectrum"}
