from datetime import timedelta

import pytest
from homeassistant.components.select import ATTR_OPTION, SERVICE_SELECT_OPTION
from homeassistant.core import HomeAssistant
from pytest_homeassistant_custom_component.common import async_fire_time_changed
from pytest_homeassistant_custom_component.test_util.aiohttp import AiohttpClientMocker

from .discogs_fixtures import USER_ID, release_item
from .helpers import add_account, call_ws, mock_collection

SELECT = "select.testuser_shelving_mode"


def _item(
    i: int,
    genres: str | list[str],
    styles: list[str],
    title: str | None = None,
    artist: str | None = None,
) -> dict:
    genres = [genres] if isinstance(genres, str) else genres
    return release_item(
        i,
        100 + i,
        title or f"{genres[0]} {i}",
        artist or f"Artist {i:02d}",
        genres=genres,
        styles=styles,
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


async def _switch(hass, ws, rayon: str, on: bool = True, **kw) -> dict:
    return await call_ws(
        ws, hass, {"type": "vinyl_library/set_rayon", "rayon": rayon, "enabled": on}, **kw
    )


# ------------------------------------------------ out of the box: Discogs genres, nothing to set


async def test_out_of_the_box_each_record_goes_to_the_genre_its_styles_belong_to(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker
) -> None:
    await _setup(
        hass,
        aioclient_mock,
        [
            _item(1, ["Jazz", "Pop", "Stage & Screen"], ["Chanson", "Soundtrack"], "Gainsbourg"),
            _item(2, ["Electronic", "Pop"], ["Chanson", "Synth-pop"], "Daho"),
            _item(3, ["Electronic", "Jazz", "Funk / Soul"], ["Soul", "Jazzdance"], "Sade One"),
            _item(4, ["Jazz", "Pop"], ["Smooth Jazz"], "Sade Two"),
            _item(5, ["Electronic", "Rock"], ["New Wave", "Synth-pop"], "Cure"),
            _item(6, ["Rock"], ["Ska"], "Offenders"),
            _item(7, ["Electronic", "Hip Hop", "Reggae"], ["Dub"], "Biga Ranx"),
            _item(8, ["Jazz", "Funk / Soul"], ["Fusion", "Jazz-Funk"], "Spectrum"),
            _item(9, ["Jazz", "Rock"], ["Blues Rock"], "Tom Waits"),
        ],
    )

    sections = _sections(await _shelving(hass, hass_ws_client, "en"))

    assert sections == {
        "Funk / Soul": {"Sade One"},
        "Jazz": {"Sade Two", "Spectrum"},
        "Pop": {"Gainsbourg", "Daho"},
        "Reggae": {"Biga Ranx"},
        "Rock": {"Cure", "Offenders", "Tom Waits"},
    }


async def test_a_style_pointing_to_a_genre_the_record_does_not_have_is_ignored(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker
) -> None:
    # "Soul" belongs to Funk / Soul, but Discogs did not list that genre: stay with what it lists.
    await _setup(hass, aioclient_mock, [_item(1, ["Jazz"], ["Soul"], "Odd one")])

    assert _sections(await _shelving(hass, hass_ws_client, "en")) == {"Jazz": {"Odd one"}}


async def test_without_any_known_style_the_genres_discogs_lists_are_all_candidates(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker
) -> None:
    # The order Discogs lists genres in means nothing: both orders land on the same shelf.
    await _setup(
        hass,
        aioclient_mock,
        [
            _item(1, ["Pop", "Jazz"], ["Unheard Of"], "One"),
            _item(2, ["Jazz", "Pop"], [], "Two"),
        ],
    )

    assert _sections(await _shelving(hass, hass_ws_client, "en")) == {"Jazz": {"One", "Two"}}


async def test_every_discogs_genre_has_its_own_shelf_in_alphabetical_order(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker
) -> None:
    genres = [
        "Blues", "Brass & Military", "Children's", "Classical", "Electronic",
        "Folk, World, & Country", "Funk / Soul", "Hip Hop", "Jazz", "Latin", "Non-Music",
        "Pop", "Reggae", "Rock", "Stage & Screen",
    ]  # fmt: skip
    await _setup(hass, aioclient_mock, [_item(i, g, [], g) for i, g in enumerate(genres, 1)])

    labels = [s["label"] for s in (await _shelving(hass, hass_ws_client, "en"))["sections"]]

    assert labels == [
        "Blues", "Classical", "Electronic", "Folk, World, & Country", "Funk / Soul", "Hip Hop",
        "Jazz", "Latin", "Pop", "Reggae", "Rock", "Stage & Screen", "Other",
    ]  # fmt: skip
    placed = set().union(*_sections(await _shelving(hass, hass_ws_client, "en")).values())
    assert placed == set(genres)


async def test_a_record_with_no_genre_at_all_goes_last_as_unknown(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker
) -> None:
    await _setup(
        hass, aioclient_mock, [_item(1, "Jazz", [], "Jazz one"), _item(2, [], [], "Nothing")]
    )

    labels = [s["label"] for s in (await _shelving(hass, hass_ws_client, "en"))["sections"]]

    assert labels == ["Jazz", "Unknown"]


async def test_a_long_shelf_says_which_artists_it_runs_from_and_to(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker
) -> None:
    names = ["Abba", "Beck", "Cher", "Dido", "Enya", "Foo", "Gaga", "Hole", "Iggy", "Joel"]
    items = [_item(i, "Rock", [], f"R{i}", names[i - 1]) for i in range(1, 11)]
    await _setup(hass, aioclient_mock, items)

    shelf = (await _shelving(hass, hass_ws_client))["sections"][0]

    assert shelf["span"] == "ABB – JOE"  # where the shelf starts and stops, in trigrams


# ------------------------------------------------ the optional shelves, one switch each


async def test_all_the_optional_shelves_are_off_by_default_and_say_how_many_records_they_would_take(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker
) -> None:
    await _setup(
        hass,
        aioclient_mock,
        [
            _item(1, ["Rock", "Pop"], ["Chanson"], "a"),
            _item(2, "Rock", ["Nu Metal"], "b"),
            _item(3, "Rock", ["Nu Metal", "Thrash"], "c"),
        ],
    )

    overview = await _overview(hass, hass_ws_client)

    optional = {f["id"]: f for f in overview["families"] if f["optional"]}
    assert len(optional) >= 15
    assert not any(f["enabled"] for f in optional.values())
    assert optional["chanson"]["count"] == 1
    assert optional["metal"]["count"] == 2
    assert overview["preset"] == "genre_groups"


@pytest.mark.parametrize(
    ("rayon", "genres", "styles", "label"),
    [
        ("chanson", ["Jazz", "Pop"], ["Chanson"], "Chanson française"),
        ("metal", ["Rock"], ["Nu Metal"], "Metal"),
        ("reggae", ["Rock"], ["Ska"], "Reggae, ska & dub"),
        ("soul", ["Electronic", "Jazz"], ["Soul", "Jazzdance"], "Soul & smooth jazz"),
        ("classic", ["Rock"], ["Blues Rock"], "Rock blues, folk, hard, psyché & prog"),
        ("alternative", ["Rock"], ["New Wave"], "Alternatif, indie, new wave & punk"),
        ("pop_rock", ["Rock"], ["Soft Rock"], "Pop rock"),
        ("funk_disco", ["Funk / Soul"], ["Funk"], "Funk & disco"),
        ("jazz_bop", ["Jazz"], ["Hard Bop"], "Jazz bop, hard bop & post bop"),
        ("jazz_fusion", ["Jazz", "Rock"], ["Fusion"], "Jazz fusion & jazz-rock"),
        ("jazz_free", ["Jazz"], ["Free Jazz"], "Free jazz & improvisation"),
        ("jazz_swing", ["Jazz"], ["Swing"], "Jazz swing & classique"),
        ("jazz_latin", ["Jazz", "Latin"], ["Latin Jazz"], "Jazz latin & bossa"),
        ("screen", ["Electronic"], ["Video Game Music"], "Bandes originales & jeux vidéo"),
        ("dance", ["Electronic"], ["House"], "House, techno & dance"),
        ("ambient", ["Electronic"], ["Ambient"], "Ambient & expérimental"),
        ("spoken", ["Non-Music"], ["Comedy"], "Humour & parlé"),
        ("blues", ["Blues"], ["Delta Blues"], "Blues traditionnel"),
        ("world", ["Funk / Soul"], ["Afrobeat"], "Afrique & monde"),
    ],
)
async def test_each_optional_shelf_takes_its_records_when_switched_on_and_gives_them_back_off(
    hass: HomeAssistant,
    hass_ws_client,
    aioclient_mock: AiohttpClientMocker,
    rayon,
    genres,
    styles,
    label,
) -> None:
    await _setup(hass, aioclient_mock, [_item(1, genres, styles, "The record")])
    before = _sections(await _shelving(hass, hass_ws_client))
    assert label not in before

    on = await _switch(hass, hass_ws_client, rayon)
    during = _sections(await _shelving(hass, hass_ws_client))
    await _switch(hass, hass_ws_client, rayon, False)
    after = _sections(await _shelving(hass, hass_ws_client))

    assert on["success"], on
    assert during == {label: {"The record"}}
    assert after == before


async def test_a_switched_on_shelf_sits_next_to_its_genre_not_at_the_start(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker
) -> None:
    await _setup(
        hass,
        aioclient_mock,
        [
            _item(1, ["Jazz", "Pop"], ["Chanson"], "Gainsbourg"),
            _item(2, "Rock", ["Punk"], "Punk"),
            _item(3, "Jazz", ["Modal"], "Kind"),
            _item(4, "Electronic", [], "Beat"),
        ],
    )
    await _switch(hass, hass_ws_client, "chanson")

    labels = [s["label"] for s in (await _shelving(hass, hass_ws_client))["sections"]]

    assert labels == ["Électronique", "Jazz", "Chanson française", "Rock"]


async def test_when_several_shelves_could_take_a_record_the_more_specific_one_wins(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker
) -> None:
    await _setup(
        hass,
        aioclient_mock,
        [
            _item(1, "Rock", ["Alternative Rock", "Chanson"], "Renaud"),
            _item(2, "Rock", ["Heavy Metal", "Hard Rock"], "Paranoid"),
            _item(3, "Rock", ["Hard Rock"], "Back in Black"),
            _item(4, "Rock", ["Punk", "Hardcore"], "Bad Brains"),
        ],
    )
    for rayon in ("chanson", "metal", "classic", "alternative"):
        await _switch(hass, hass_ws_client, rayon)

    sections = _sections(await _shelving(hass, hass_ws_client))

    assert sections["Chanson française"] == {"Renaud"}
    assert sections["Metal"] == {"Paranoid"}
    assert sections["Rock blues, folk, hard, psyché & prog"] == {"Back in Black"}
    assert sections["Alternatif, indie, new wave & punk"] == {"Bad Brains"}


async def test_switching_is_for_administrators_only_but_anybody_can_look(
    hass: HomeAssistant, hass_ws_client, hass_read_only_access_token, aioclient_mock
) -> None:
    await _setup(hass, aioclient_mock, [_item(1, "Jazz", [], "a")])

    refused = await _switch(hass, hass_ws_client, "chanson", token=hass_read_only_access_token)
    read = await call_ws(
        hass_ws_client, hass, {"type": "vinyl_library/families"}, token=hass_read_only_access_token
    )

    assert refused["success"] is False
    assert refused["error"]["code"] == "unauthorized"
    assert read["success"]


async def test_switching_an_unknown_shelf_is_refused(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker
) -> None:
    await _setup(hass, aioclient_mock, [_item(1, "Jazz", [], "a")])

    assert (await _switch(hass, hass_ws_client, "nope"))["success"] is False


async def test_the_switches_survive_a_restart_and_an_update_of_the_shelves(
    hass: HomeAssistant, hass_ws_client, hass_storage, freezer, aioclient_mock
) -> None:
    await _setup(hass, aioclient_mock, [_item(1, "Jazz", [], "a")])
    await _switch(hass, hass_ws_client, "chanson")
    freezer.tick(timedelta(seconds=5))
    async_fire_time_changed(hass)
    await hass.async_block_till_done()

    stored = hass_storage["vinyl_library.families"]["data"]

    assert stored["toggles"] == {"chanson": True}
    assert stored["preset"] == "genre_groups"


def _stored(preset: str, families: list[dict], toggles: dict | None = None, overrides=None) -> dict:
    return {
        "version": 1,
        "minor_version": 1,
        "key": "vinyl_library.families",
        "data": {
            "preset": preset,
            "families": families,
            "toggles": toggles or {},
            "overrides": overrides or {},
        },
    }


async def test_stored_switches_apply_to_the_current_shelves_and_unknown_ones_are_dropped(
    hass: HomeAssistant, hass_ws_client, hass_storage, aioclient_mock: AiohttpClientMocker
) -> None:
    hass_storage["vinyl_library.families"] = _stored(
        "genre_groups", [{"id": "old"}], {"chanson": True, "gone": True}
    )

    await _setup(hass, aioclient_mock, [_item(1, ["Jazz", "Pop"], ["Chanson"], "Gainsbourg")])

    assert _sections(await _shelving(hass, hass_ws_client)) == {"Chanson française": {"Gainsbourg"}}
    overview = await _overview(hass, hass_ws_client)
    assert "gone" not in overview["toggles"]


@pytest.mark.parametrize("legacy", ["cross_genre", "rock_only", "discogs_genres"])
async def test_shelves_of_earlier_versions_become_the_default_and_keep_the_record_choices(
    hass: HomeAssistant, hass_ws_client, hass_storage, aioclient_mock, legacy
) -> None:
    hass_storage["vinyl_library.families"] = _stored(
        legacy, [], overrides={f"{USER_ID}:1": "classic"}
    )

    await _setup(hass, aioclient_mock, [_item(1, "Jazz", [], "a")])

    overview = await _overview(hass, hass_ws_client)
    assert overview["preset"] == "genre_groups"
    assert overview["overrides"] == {f"{USER_ID}:1": "classic"}


# ------------------------------------------------ one record on another shelf


async def test_a_record_can_be_put_on_any_shelf_and_released_again(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker
) -> None:
    await _setup(
        hass,
        aioclient_mock,
        [_item(5, "Rock", ["Soft Rock"], "Alchemy"), _item(6, "Rock", ["Soft Rock"], "Vanessa")],
    )
    for rayon in ("pop_rock", "classic"):
        await _switch(hass, hass_ws_client, rayon)
    alchemy = f"{USER_ID}:5"
    assert _sections(await _shelving(hass, hass_ws_client))["Pop rock"] == {"Alchemy", "Vanessa"}

    forced = await call_ws(
        hass_ws_client,
        hass,
        {"type": "vinyl_library/set_family_override", "record": alchemy, "family": "classic"},
    )
    sections = _sections(await _shelving(hass, hass_ws_client))
    assert forced["success"]
    assert sections["Rock blues, folk, hard, psyché & prog"] == {"Alchemy"}
    assert sections["Pop rock"] == {"Vanessa"}
    record = await call_ws(hass_ws_client, hass, {"type": "vinyl_library/record", "key": alchemy})
    assert record["result"]["family_override"] == "classic"

    await call_ws(
        hass_ws_client,
        hass,
        {"type": "vinyl_library/set_family_override", "record": alchemy, "family": None},
    )
    assert _sections(await _shelving(hass, hass_ws_client))["Pop rock"] == {"Alchemy", "Vanessa"}


async def test_a_record_forced_onto_a_shelf_that_is_off_stays_where_it_is(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker
) -> None:
    await _setup(hass, aioclient_mock, [_item(1, "Rock", ["Soft Rock"], "Alchemy")])
    await call_ws(
        hass_ws_client,
        hass,
        {"type": "vinyl_library/set_family_override", "record": f"{USER_ID}:1", "family": "metal"},
    )

    # A choice made for one record is always honoured, even for a shelf that is switched off.
    assert _sections(await _shelving(hass, hass_ws_client)) == {"Metal": {"Alchemy"}}


# ------------------------------------------------ advanced: your own list


_GOOD = {"id": "a", "name": "A", "styles": [], "genres": [], "enabled": True, "priority": 1}


async def test_an_advanced_custom_list_replaces_the_shelves_and_can_be_reset(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker
) -> None:
    await _setup(
        hass, aioclient_mock, [_item(1, "Jazz", ["Modal"], "Kind"), _item(2, "Rock", [], "r")]
    )
    mine = [{**_GOOD, "id": "black", "name": "Musiques noires", "genres": ["Jazz", "Funk / Soul"]}]

    saved = await call_ws(
        hass_ws_client, hass, {"type": "vinyl_library/set_families", "families": mine}
    )
    custom = _sections(await _shelving(hass, hass_ws_client))
    assert saved["success"], saved
    assert custom == {"Musiques noires": {"Kind"}, "Rock": {"r"}}
    assert (await _overview(hass, hass_ws_client))["preset"] == "custom"

    reset = await call_ws(
        hass_ws_client, hass, {"type": "vinyl_library/apply_preset", "preset": "genre_groups"}
    )
    assert reset["success"]
    assert (await _overview(hass, hass_ws_client))["preset"] == "genre_groups"
    assert set(_sections(await _shelving(hass, hass_ws_client))) == {"Jazz", "Rock"}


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
async def test_invalid_custom_lists_are_refused_and_change_nothing(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker, bad
) -> None:
    await _setup(hass, aioclient_mock, [_item(1, "Jazz", [], "a")])

    answer = await call_ws(
        hass_ws_client, hass, {"type": "vinyl_library/set_families", "families": bad}
    )

    assert answer["success"] is False
    assert (await _overview(hass, hass_ws_client))["preset"] == "genre_groups"


async def test_only_administrators_can_edit_or_reset_the_shelves(
    hass: HomeAssistant, hass_ws_client, hass_read_only_access_token, aioclient_mock
) -> None:
    await _setup(hass, aioclient_mock, [_item(1, "Jazz", [], "a")])

    for payload in (
        {"type": "vinyl_library/apply_preset", "preset": "genre_groups"},
        {"type": "vinyl_library/set_families", "families": []},
        {"type": "vinyl_library/set_family_override", "record": f"{USER_ID}:1", "family": None},
    ):
        answer = await call_ws(hass_ws_client, hass, payload, token=hass_read_only_access_token)
        assert answer["success"] is False
        assert answer["error"]["code"] == "unauthorized"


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


def test_a_classifier_built_once_answers_as_classify_does() -> None:
    """Shelving builds one classifier for a whole collection: it must never disagree with classify."""
    from dataclasses import replace

    from custom_components.vinyl_library.families import (
        classifier,
        classify,
        default_config,
        preset_config,
    )
    from custom_components.vinyl_library.models import Record

    def record(i: int, genres: tuple[str, ...], styles: tuple[str, ...]) -> Record:
        return Record(
            account_id="1", instance_id=i, release_id=i, folder_id=1, title=f"T{i}", artists=("A",),
            year=1970, labels=(), genres=genres, styles=styles, media_condition=None,
            sleeve_condition=None, notes="", date_added="", cover_url=None, thumb_url=None,
        )  # fmt: skip

    records = [
        record(1, ("Rock",), ("Punk",)),
        record(2, ("Jazz",), ("Modal", "Hard Bop")),
        record(3, ("Funk / Soul",), ()),
        record(4, ("Electronic", "Pop"), ("Techno",)),
        record(5, (), ()),
    ]
    for config in (default_config(), preset_config("cross_genre")):
        first = classify(records[0], config)
        # a choice made for one record is honoured, and switching a shelf off is seen
        forced = replace(config, overrides={records[1].key: config.families[0].id})
        for each in (config, forced):
            one_for_all = classifier(each)
            assert [one_for_all(r) for r in records] == [classify(r, each) for r in records]
        assert classifier(forced)(records[1]) == config.families[0]
        assert first == classifier(config)(records[0])
