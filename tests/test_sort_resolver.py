"""Who is a person and who composed a record: asked of Discogs once, in the background."""

from datetime import timedelta

import pytest
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.dispatcher import async_dispatcher_connect
from pytest_homeassistant_custom_component.common import async_fire_time_changed
from pytest_homeassistant_custom_component.test_util.aiohttp import AiohttpClientMocker

from custom_components.vinyl_library.library import LIBRARY_KEY, SIGNAL_CHANGED

from .discogs_fixtures import API, release_item
from .helpers import add_account, mock_collection

PERSON = {"id": 12, "name": "Miles Davis", "realname": "Miles Dewey Davis III", "groups": []}
GROUP = {"id": 13, "name": "Daft Punk", "members": [{"id": 1, "name": "Thomas Bangalter"}]}


def item(n, title, artist, artist_id, genres=None):
    return release_item(
        n, 1000 + n, title, artist, artist_id=artist_id, genres=genres or ["Rock"], styles=["Pop"]
    )


def artist_calls(aioclient_mock) -> list[str]:
    return [str(url) for _m, url, _d, _h in aioclient_mock.mock_calls if "/artists/" in str(url)]


def release_calls(aioclient_mock) -> list[str]:
    return [str(url) for _m, url, _d, _h in aioclient_mock.mock_calls if "/releases/" in str(url)]


async def setup(hass, aioclient_mock, items):
    mock_collection(aioclient_mock, items)
    await add_account(hass)
    return hass.data[LIBRARY_KEY]


async def test_a_member_list_means_a_group_and_a_real_name_means_a_person(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker
) -> None:
    items = [
        item(1, "Kind of Blue", "Miles Davis", 12),
        item(2, "Discovery", "Daft Punk", 13),
        item(3, "Mystery", "Someone", 14),
        item(4, "Solo", "Prince", 15),
    ]
    library = await setup(hass, aioclient_mock, items)
    aioclient_mock.get(f"{API}/artists/12", json=PERSON)
    aioclient_mock.get(f"{API}/artists/13", json=GROUP)
    aioclient_mock.get(f"{API}/artists/14", json={"id": 14, "name": "Someone"})
    aioclient_mock.get(
        f"{API}/artists/15", json={"id": 15, "name": "Prince", "groups": [{"id": 9}]}
    )

    done = await library.async_resolve_sort_info()

    assert done == 4
    assert library.sort_info.kinds == {
        "12": "person",
        "13": "group",
        "14": "unknown",
        "15": "person",
    }


async def test_the_shelf_follows_what_discogs_said(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker
) -> None:
    library = await setup(hass, aioclient_mock, [item(1, "Kind of Blue", "Miles Davis", 12)])
    record = library.records(library.default_scope_key())[0]
    assert library.trigram_of(record) == "MIL"
    aioclient_mock.get(f"{API}/artists/12", json=PERSON)

    await library.async_resolve_sort_info()

    assert library.trigram_of(record) == "DAV"


async def test_various_is_never_asked_for_and_nobody_is_asked_twice(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker
) -> None:
    items = [
        item(1, "Now 40", "Various", 194),
        item(2, "Kind of Blue", "Miles Davis", 12),
        item(3, "Sketches of Spain", "Miles Davis", 12),
    ]
    library = await setup(hass, aioclient_mock, items)
    aioclient_mock.get(f"{API}/artists/12", json=PERSON)

    await library.async_resolve_sort_info()
    await library.async_resolve_sort_info()

    assert [u.rsplit("/", 1)[-1] for u in artist_calls(aioclient_mock)] == ["12"]


async def test_only_the_first_artist_of_a_record_is_asked_for(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker
) -> None:
    library = await setup(hass, aioclient_mock, [item(1, "Getz/Gilberto", "Stan Getz", 21)])
    aioclient_mock.get(f"{API}/artists/21", json=PERSON)

    await library.async_resolve_sort_info()

    assert len(artist_calls(aioclient_mock)) == 1


async def test_a_run_asks_for_a_limited_number_of_artists_and_the_next_one_goes_on(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker
) -> None:
    items = [item(n, f"T{n}", f"Artist {n}", 100 + n) for n in range(1, 8)]
    library = await setup(hass, aioclient_mock, items)
    for n in range(1, 8):
        aioclient_mock.get(f"{API}/artists/{100 + n}", json=GROUP)

    assert await library.async_resolve_sort_info(limit=3) == 3
    assert await library.async_resolve_sort_info(limit=3) == 3
    assert await library.async_resolve_sort_info(limit=3) == 1
    assert await library.async_resolve_sort_info(limit=3) == 0
    assert len(artist_calls(aioclient_mock)) == 7


async def test_an_artist_discogs_does_not_know_is_not_asked_for_again(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker
) -> None:
    library = await setup(hass, aioclient_mock, [item(1, "Lost", "Nobody", 31)])
    aioclient_mock.get(f"{API}/artists/31", status=404, json={"message": "not found"})

    await library.async_resolve_sort_info()
    await library.async_resolve_sort_info()

    assert library.sort_info.kinds == {"31": "unknown"}
    assert len(artist_calls(aioclient_mock)) == 1


@pytest.mark.parametrize("status", [500, 503])
async def test_when_discogs_is_down_nothing_is_saved_the_run_stops_and_it_is_tried_again(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker, status
) -> None:
    items = [item(1, "A", "One", 41), item(2, "B", "Two", 42)]
    library = await setup(hass, aioclient_mock, items)
    aioclient_mock.get(f"{API}/artists/41", status=status)
    aioclient_mock.get(f"{API}/artists/42", json=GROUP)

    assert await library.async_resolve_sort_info() == 0

    assert library.sort_info.kinds == {}
    assert len(artist_calls(aioclient_mock)) == 1  # it did not hammer a server that is down
    aioclient_mock.clear_requests()
    aioclient_mock.get(f"{API}/artists/41", json=GROUP)
    aioclient_mock.get(f"{API}/artists/42", json=GROUP)
    assert await library.async_resolve_sort_info() == 2


async def test_the_screen_is_told_when_the_order_may_have_changed(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker
) -> None:
    library = await setup(hass, aioclient_mock, [item(1, "Kind of Blue", "Miles Davis", 12)])
    aioclient_mock.get(f"{API}/artists/12", json=PERSON)
    seen = []

    @callback
    def noted() -> None:  # a plain function would run in a thread, and be counted too late
        seen.append(1)

    async_dispatcher_connect(hass, SIGNAL_CHANGED, noted)

    await library.async_resolve_sort_info()
    count = len(seen)
    await library.async_resolve_sort_info()

    assert count == 1
    assert len(seen) == count  # nothing new: no noise


async def test_what_was_learned_is_saved(
    hass: HomeAssistant, hass_storage, aioclient_mock: AiohttpClientMocker, freezer
) -> None:
    library = await setup(hass, aioclient_mock, [item(1, "Kind of Blue", "Miles Davis", 12)])
    aioclient_mock.get(f"{API}/artists/12", json=PERSON)
    await library.async_resolve_sort_info()

    freezer.tick(timedelta(seconds=10))
    async_fire_time_changed(hass)
    await hass.async_block_till_done()

    assert hass_storage["vinyl_library.sorting"]["data"]["kinds"] == {"12": "person"}


async def test_what_was_saved_is_there_after_a_restart(
    hass: HomeAssistant, hass_storage, aioclient_mock: AiohttpClientMocker
) -> None:
    hass_storage["vinyl_library.sorting"] = {
        "version": 1,
        "minor_version": 1,
        "key": "vinyl_library.sorting",
        "data": {"kinds": {"12": "person"}, "composers": {"1001": "Ludwig van Beethoven"}},
    }

    library = await setup(hass, aioclient_mock, [item(1, "Kind of Blue", "Miles Davis", 12)])

    assert library.sort_info.kinds == {"12": "person"}
    assert library.sort_info.composers == {"1001": "Ludwig van Beethoven"}
    assert library.trigram_of(library.records(library.default_scope_key())[0]) == "DAV"


# ------------------------------------------------------------------ composers


async def test_the_composer_of_a_classical_record_comes_from_its_credits(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker
) -> None:
    items = [
        item(1, "Symphony 9", "Berliner Philharmoniker", 51, genres=["Classical"]),
        item(2, "Requiem", "Orchestre de Paris", 52, genres=["Classical"]),
        item(3, "Abbey Road", "The Beatles", 53),
    ]
    library = await setup(hass, aioclient_mock, items)
    for artist in (51, 52, 53):
        aioclient_mock.get(f"{API}/artists/{artist}", json=GROUP)
    aioclient_mock.get(
        f"{API}/releases/1001",
        json={
            "id": 1001,
            "extraartists": [
                {"name": "Herbert von Karajan", "role": "Conductor"},
                {"name": "Ludwig van Beethoven", "role": "Composed By"},
            ],
        },
    )
    aioclient_mock.get(
        f"{API}/releases/1002",
        json={"id": 1002, "extraartists": [{"name": "X", "role": "Producer"}]},
    )

    await library.async_resolve_sort_info()

    assert library.sort_info.composers == {"1001": "Ludwig van Beethoven", "1002": ""}
    assert [u.rsplit("/", 1)[-1] for u in release_calls(aioclient_mock)] == ["1001", "1002"]


async def test_a_numbered_composer_is_cleaned_and_a_failed_lookup_is_retried(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker
) -> None:
    library = await setup(
        hass, aioclient_mock, [item(1, "Gymnopédies", "Pascal Rogé", 61, genres=["Classical"])]
    )
    aioclient_mock.get(f"{API}/artists/61", json=PERSON)
    aioclient_mock.get(f"{API}/releases/1001", status=503)
    await library.async_resolve_sort_info()
    assert library.sort_info.composers == {}

    aioclient_mock.clear_requests()
    aioclient_mock.get(
        f"{API}/releases/1001",
        json={"extraartists": [{"name": "Erik Satie (2)", "role": "Composed By"}]},
    )
    await library.async_resolve_sort_info()

    assert library.sort_info.composers == {"1001": "Erik Satie"}


# ------------------------------------------------------------------ in the background


async def test_the_clock_of_home_assistant_resolves_a_few_artists_every_couple_of_minutes(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker, freezer
) -> None:
    library = await setup(hass, aioclient_mock, [item(1, "Kind of Blue", "Miles Davis", 12)])
    aioclient_mock.get(f"{API}/artists/12", json=PERSON)
    assert library.sort_info.kinds == {}  # nothing at startup: the screen never waits for it

    freezer.tick(timedelta(minutes=3))
    async_fire_time_changed(hass)
    await hass.async_block_till_done(wait_background_tasks=True)

    assert library.sort_info.kinds == {"12": "person"}
