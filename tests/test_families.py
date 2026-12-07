from datetime import timedelta

import pytest
from homeassistant.components.select import ATTR_OPTION, SERVICE_SELECT_OPTION
from homeassistant.core import HomeAssistant
from pytest_homeassistant_custom_component.common import async_fire_time_changed
from pytest_homeassistant_custom_component.test_util.aiohttp import AiohttpClientMocker

from .discogs_fixtures import USER_ID, release_item
from .helpers import add_account, call_ws, mock_collection

SELECT = "select.testuser_shelving_mode"


def _item(i: int, genre: str, styles: list[str], title: str | None = None) -> dict:
    return release_item(
        i, 100 + i, title or f"{genre} {i}", f"Artist {i:02d}", genres=[genre], styles=styles
    )


def _library() -> list[dict]:
    return [
        _item(1, "Rock", ["Blues Rock", "Classic Rock"], "Led Zeppelin"),
        _item(2, "Rock", ["Folk Rock"], "Pogues"),
        _item(3, "Rock", ["Alternative Rock", "New Wave"], "U2"),
        _item(4, "Electronic", ["New Wave", "Synth-pop"], "The Cure"),
        _item(5, "Rock", ["Pop Rock"], "Abbey Road"),
        _item(6, "Pop", ["Chanson"], "Dutronc"),
        _item(7, "Rock", ["Alternative Rock", "Chanson"], "Renaud"),
        _item(8, "Electronic", ["Chanson", "Synth-pop"], "Daho"),
        _item(9, "Reggae", ["Roots Reggae", "Chanson"], "Gainsbourg"),
        _item(10, "Jazz", ["Modal"], "Kind of Blue"),
        _item(11, "Reggae", ["Roots Reggae"], "Marley"),
        _item(12, "Electronic", ["Soul", "Jazzdance"], "Sade Smooth Operator"),
        _item(13, "Rock", ["Ska"], "Offenders"),
    ]


async def _setup(hass, aioclient_mock, items=None):
    mock_collection(aioclient_mock, items or _library())
    await add_account(hass)
    await hass.services.async_call(
        "select", SERVICE_SELECT_OPTION, {"entity_id": SELECT, ATTR_OPTION: "genre"}, blocking=True
    )


async def _shelving(hass, ws, language: str = "fr") -> dict:
    hass.config.language = language
    return (await call_ws(ws, hass, {"type": "vinyl_library/shelving"}))["result"]


def _sections(shelving: dict) -> dict[str, set[str]]:
    return {s["label"]: {r["title"] for r in s["records"]} for s in shelving["sections"]}


async def test_by_default_families_cut_across_genres_and_chanson_stands_on_its_own(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker
) -> None:
    await _setup(hass, aioclient_mock)

    sections = _sections(await _shelving(hass, hass_ws_client))

    assert sections["Rock classique & racines"] == {"Led Zeppelin", "Pogues"}
    assert sections["Alternatif, indie, new wave & punk"] == {"U2", "The Cure"}
    assert sections["Pop rock"] == {"Abbey Road"}
    # Chanson is one family whatever the genre, and beats alternative rock.
    assert sections["Chanson française"] == {"Dutronc", "Renaud", "Daho", "Gainsbourg"}
    # What no family covers keeps one section per genre.
    assert sections["Jazz"] == {"Kind of Blue"}
    # Sade is soul and smooth jazz, not electronic; Ska sits with reggae, not with punk.
    assert sections["Soul & smooth jazz"] == {"Sade Smooth Operator"}
    assert sections["Reggae, ska & dub"] == {"Marley", "Offenders"}


async def test_family_sections_come_first_in_their_own_order_then_the_genres(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker
) -> None:
    await _setup(hass, aioclient_mock)

    labels = [s["label"] for s in (await _shelving(hass, hass_ws_client))["sections"]]

    assert labels == [
        "Rock classique & racines",
        "Alternatif, indie, new wave & punk",
        "Pop rock",
        "Chanson française",
        "Soul & smooth jazz",
        "Reggae, ska & dub",
        "Jazz",
    ]


async def test_names_of_the_preset_families_follow_the_language(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker
) -> None:
    await _setup(hass, aioclient_mock)

    labels = [s["label"] for s in (await _shelving(hass, hass_ws_client, "en"))["sections"]]

    assert labels[:6] == [
        "Classic & roots rock",
        "Alternative, indie, new wave & punk",
        "Pop rock",
        "French chanson",
        "Soul & smooth jazz",
        "Reggae, ska & dub",
    ]


async def test_a_disabled_family_sends_its_records_back_to_their_genres(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker
) -> None:
    await _setup(hass, aioclient_mock)
    config = (await call_ws(hass_ws_client, hass, {"type": "vinyl_library/families"}))["result"]
    chanson = next(f for f in config["families"] if f["id"] == "chanson")
    chanson["enabled"] = False

    saved = await call_ws(
        hass_ws_client,
        hass,
        {"type": "vinyl_library/set_families", "families": config["families"], "heavy_only": False},
    )
    sections = _sections(await _shelving(hass, hass_ws_client))

    assert saved["success"], saved
    assert "Chanson française" not in sections
    assert sections["Pop"] == {"Dutronc"}
    assert sections["Electronic"] == {"Daho"}
    assert sections["Alternatif, indie, new wave & punk"] >= {"Renaud"}  # next family that matches


async def test_the_family_with_the_lowest_priority_number_wins_whatever_its_shelf_position(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker
) -> None:
    await _setup(hass, aioclient_mock)
    config = (await call_ws(hass_ws_client, hass, {"type": "vinyl_library/families"}))["result"]
    by_id = {f["id"]: f for f in config["families"]}
    assert by_id["chanson"]["priority"] < by_id["alternative"]["priority"]
    by_id["alternative"]["priority"] = 0  # alternative now beats chanson

    await call_ws(
        hass_ws_client,
        hass,
        {"type": "vinyl_library/set_families", "families": config["families"], "heavy_only": False},
    )
    sections = _sections(await _shelving(hass, hass_ws_client))

    assert "Renaud" in sections["Alternatif, indie, new wave & punk"]
    assert "Renaud" not in sections["Chanson française"]


async def test_families_can_be_created_renamed_and_filled_with_styles_by_the_user(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker
) -> None:
    await _setup(hass, aioclient_mock)
    config = (await call_ws(hass_ws_client, hass, {"type": "vinyl_library/families"}))["result"]
    families = [f for f in config["families"] if f["id"] != "reggae"] + [
        {
            "id": "dub",
            "name": "Reggae & dub",
            "styles": ["Roots Reggae"],
            "genres": [],
            "enabled": True,
            "priority": 10,
        }
    ]

    saved = await call_ws(
        hass_ws_client,
        hass,
        {"type": "vinyl_library/set_families", "families": families, "heavy_only": False},
    )
    after = (await call_ws(hass_ws_client, hass, {"type": "vinyl_library/families"}))["result"]
    sections = _sections(await _shelving(hass, hass_ws_client))

    assert saved["success"]
    assert after["preset"] == "custom"
    assert sections["Reggae & dub"] == {"Marley"}


async def test_the_overview_counts_each_family_and_lists_the_styles_nobody_claims(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker
) -> None:
    await _setup(hass, aioclient_mock)

    overview = (await call_ws(hass_ws_client, hass, {"type": "vinyl_library/families"}))["result"]

    counts = {f["id"]: f["count"] for f in overview["families"]}
    assert counts == {
        "classic": 2,
        "alternative": 2,
        "pop_rock": 1,
        "chanson": 4,
        "soul": 1,
        "reggae": 2,
    }
    unclaimed = {u["style"]: u["count"] for u in overview["unclassified"]}
    assert unclaimed == {"Modal": 1}
    assert {p["id"] for p in overview["presets"]} == {"cross_genre", "rock_only"}


async def test_a_record_can_be_forced_into_a_family_and_released_again(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker
) -> None:
    await _setup(hass, aioclient_mock)
    abbey = f"{USER_ID}:5"

    forced = await call_ws(
        hass_ws_client,
        hass,
        {"type": "vinyl_library/set_family_override", "record": abbey, "family": "classic"},
    )
    sections = _sections(await _shelving(hass, hass_ws_client))
    assert forced["success"]
    assert "Abbey Road" in sections["Rock classique & racines"]
    assert "Pop rock" not in sections

    record = await call_ws(hass_ws_client, hass, {"type": "vinyl_library/record", "key": abbey})
    assert record["result"]["family_override"] == "classic"

    await call_ws(
        hass_ws_client,
        hass,
        {"type": "vinyl_library/set_family_override", "record": abbey, "family": None},
    )
    assert "Abbey Road" in _sections(await _shelving(hass, hass_ws_client))["Pop rock"]


@pytest.mark.parametrize(
    "bad",
    [
        [{"id": "a", "name": "", "styles": [], "genres": [], "enabled": True, "priority": 1}],
        [
            {"id": "a", "name": "A", "styles": [], "genres": [], "enabled": True, "priority": 1},
            {"id": "a", "name": "B", "styles": [], "genres": [], "enabled": True, "priority": 2},
        ],
        [
            {
                "id": "Bad Id!",
                "name": "A",
                "styles": [],
                "genres": [],
                "enabled": True,
                "priority": 1,
            }
        ],
        [
            {
                "id": "a",
                "name": "A",
                "styles": ["x"] * 200,
                "genres": [],
                "enabled": True,
                "priority": 1,
            }
        ],
    ],
)
async def test_invalid_family_lists_are_refused_and_change_nothing(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker, bad
) -> None:
    await _setup(hass, aioclient_mock)

    answer = await call_ws(
        hass_ws_client,
        hass,
        {"type": "vinyl_library/set_families", "families": bad, "heavy_only": False},
    )

    assert answer["success"] is False
    after = (await call_ws(hass_ws_client, hass, {"type": "vinyl_library/families"}))["result"]
    assert after["preset"] == "cross_genre"


async def test_only_administrators_can_change_the_families(
    hass: HomeAssistant, hass_ws_client, hass_read_only_access_token, aioclient_mock
) -> None:
    await _setup(hass, aioclient_mock)

    for payload in (
        {"type": "vinyl_library/apply_preset", "preset": "rock_only"},
        {"type": "vinyl_library/set_families", "families": [], "heavy_only": False},
        {"type": "vinyl_library/set_family_override", "record": f"{USER_ID}:5", "family": None},
    ):
        answer = await call_ws(hass_ws_client, hass, payload, token=hass_read_only_access_token)
        assert answer["success"] is False
        assert answer["error"]["code"] == "unauthorized"
    # ...but anybody can read them.
    read = await call_ws(
        hass_ws_client, hass, {"type": "vinyl_library/families"}, token=hass_read_only_access_token
    )
    assert read["success"]


async def test_the_current_behaviour_stays_available_as_a_preset(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker
) -> None:
    # 17 rock records of 25: only that heavy genre is cut, into the three rock families.
    styles = [["Blues Rock"]] * 6 + [["Punk"]] * 5 + [["Chanson"]] * 3 + [["Pop Rock"]] * 2 + [[]]
    items = [_item(i, "Rock", st) for i, st in enumerate(styles, start=1)]
    items += [_item(50 + i, "Jazz", ["Modal"]) for i in range(8)]
    await _setup(hass, aioclient_mock, items)
    await call_ws(
        hass_ws_client, hass, {"type": "vinyl_library/apply_preset", "preset": "rock_only"}
    )

    shelving = await _shelving(hass, hass_ws_client)

    rock = [s for s in shelving["sections"] if s["group"] == "Rock"]
    assert [s["label"] for s in rock] == [
        "Rock classique & racines",
        "Alternatif, indie, new wave & punk",
        "Pop rock & chanson française",
        "Rock › Autre",
    ]
    assert [s["count"] for s in rock] == [6, 5, 5, 1]
    overview = (await call_ws(hass_ws_client, hass, {"type": "vinyl_library/families"}))["result"]
    assert overview["preset"] == "rock_only"


async def test_the_choice_is_stored_so_it_survives_a_restart(
    hass: HomeAssistant,
    hass_ws_client,
    hass_storage,
    freezer,
    aioclient_mock: AiohttpClientMocker,
) -> None:
    await _setup(hass, aioclient_mock)

    await call_ws(
        hass_ws_client, hass, {"type": "vinyl_library/apply_preset", "preset": "rock_only"}
    )
    freezer.tick(timedelta(seconds=5))
    async_fire_time_changed(hass)
    await hass.async_block_till_done()

    assert hass_storage["vinyl_library.families"]["data"]["preset"] == "rock_only"


async def test_a_stored_choice_is_loaded_at_startup(
    hass: HomeAssistant, hass_ws_client, hass_storage, aioclient_mock: AiohttpClientMocker
) -> None:
    hass_storage["vinyl_library.families"] = {
        "version": 1,
        "minor_version": 1,
        "key": "vinyl_library.families",
        "data": {
            "preset": "custom",
            "heavy_only": False,
            "overrides": {},
            "families": [
                {
                    "id": "mine",
                    "name": "Mon rock",
                    "styles": ["Folk Rock"],
                    "genres": [],
                    "enabled": True,
                    "priority": 1,
                }
            ],
        },
    }

    await _setup(hass, aioclient_mock)

    assert "Mon rock" in _sections(await _shelving(hass, hass_ws_client))


async def test_a_preset_is_not_frozen_so_an_update_brings_its_new_families(
    hass: HomeAssistant, hass_ws_client, hass_storage, aioclient_mock: AiohttpClientMocker
) -> None:
    # What an older version stored when the preset only had one family.
    hass_storage["vinyl_library.families"] = {
        "version": 1,
        "minor_version": 1,
        "key": "vinyl_library.families",
        "data": {
            "preset": "cross_genre",
            "heavy_only": False,
            "overrides": {},
            "families": [
                {
                    "id": "chanson",
                    "name": "French chanson",
                    "styles": ["Chanson"],
                    "genres": [],
                    "enabled": True,
                    "priority": 1,
                }
            ],
        },
    }

    await _setup(hass, aioclient_mock)

    overview = (await call_ws(hass_ws_client, hass, {"type": "vinyl_library/families"}))["result"]
    assert [f["id"] for f in overview["families"]][-2:] == ["soul", "reggae"]


async def test_a_custom_list_is_kept_exactly_as_the_user_made_it(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker
) -> None:
    await _setup(hass, aioclient_mock)
    config = (await call_ws(hass_ws_client, hass, {"type": "vinyl_library/families"}))["result"]
    mine = [f for f in config["families"] if f["id"] == "chanson"]
    await call_ws(
        hass_ws_client,
        hass,
        {"type": "vinyl_library/set_families", "families": mine, "heavy_only": False},
    )

    after = (await call_ws(hass_ws_client, hass, {"type": "vinyl_library/families"}))["result"]

    assert [f["id"] for f in after["families"]] == ["chanson"]
    assert after["preset"] == "custom"


async def test_the_misfiled_records_end_up_where_the_owner_says(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker
) -> None:
    def rel(i, genres, styles, title, artist):
        return release_item(i, 200 + i, title, artist, genres=genres, styles=styles)

    await _setup(
        hass,
        aioclient_mock,
        [
            rel(
                1, ["Jazz", "Pop"], ["Chanson", "Easy Listening"], "Succès 2 Disques", "Gainsbourg"
            ),
            rel(
                2,
                ["Electronic", "Pop"],
                ["Chanson", "Synth-pop"],
                "Pour Nos Vies Martiennes",
                "Daho",
            ),
            rel(3, ["Rock", "Pop"], ["Soft Rock"], "Alchemy - Dire Straits Live", "Dire Straits"),
            rel(4, ["Electronic", "Jazz"], ["Soul", "Jazzdance"], "Smooth Operator", "Sade"),
            rel(5, ["Jazz", "Pop"], ["Smooth Jazz"], "Is It A Crime?", "Sade"),
            rel(
                6, ["Electronic", "Rock"], ["New Wave", "Synth-pop"], "The Head On The Door", "Cure"
            ),
            rel(7, ["Rock"], ["Ska"], "Sounds From Underground", "The Offenders"),
        ],
    )

    sections = _sections(await _shelving(hass, hass_ws_client))

    assert sections["Chanson française"] == {"Succès 2 Disques", "Pour Nos Vies Martiennes"}
    assert sections["Soul & smooth jazz"] == {"Smooth Operator", "Is It A Crime?"}
    assert sections["Alternatif, indie, new wave & punk"] == {"The Head On The Door"}
    assert sections["Reggae, ska & dub"] == {"Sounds From Underground"}
    # Soft Rock cannot tell Dire Straits from Vanessa Paradis: that one is a per-record choice.
    assert sections["Pop rock"] == {"Alchemy - Dire Straits Live"}
    await call_ws(
        hass_ws_client,
        hass,
        {
            "type": "vinyl_library/set_family_override",
            "record": f"{USER_ID}:3",
            "family": "classic",
        },
    )
    shelved = _sections(await _shelving(hass, hass_ws_client))
    assert "Alchemy - Dire Straits Live" in shelved["Rock classique & racines"]
