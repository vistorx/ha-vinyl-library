"""One set of filters for the collection and the pick: genres, styles, owners, decades."""

import pytest
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import ServiceValidationError
from pytest_homeassistant_custom_component.test_util.aiohttp import AiohttpClientMocker

from custom_components.vinyl_library.const import DOMAIN

from .discogs_fixtures import release_item
from .helpers import add_account, call_ws, mock_collection


def _rec(i, title, genres, styles, year, artist="A"):
    return release_item(i, 100 + i, title, artist, year=year, genres=genres, styles=styles)


async def _setup(hass, aioclient_mock):
    """Two accounts in one group (anna 1, ben 2), plus what each owns."""
    mock_collection(
        aioclient_mock,
        [
            _rec(1, "Kind of Blue", ["Jazz"], ["Modal"], 1959),
            _rec(2, "Nevermind", ["Rock"], ["Grunge", "Alternative Rock"], 1991),
            _rec(3, "Talk", ["Non-Music"], ["Audiobook"], 0),
        ],
        username="anna",
    )
    mock_collection(
        aioclient_mock,
        [
            _rec(4, "Abbey Road", ["Rock", "Pop"], ["Pop Rock"], 1969),
            _rec(5, "Grace", ["Rock"], ["Grunge"], 1994),
            _rec(6, "Aja", ["Jazz", "Rock"], ["Jazz-Rock"], 1977),
        ],
        username="ben",
    )
    await add_account(hass, "anna", 1, "t1", group="Home")
    await add_account(hass, "ben", 2, "t2", group="Home")


async def _records(hass, ws, **filters) -> list[str]:
    answer = await call_ws(ws, hass, {"type": "vinyl_library/records", "limit": 100, **filters})
    assert answer["success"], answer
    return sorted(r["title"] for r in answer["result"]["records"])


# ------------------------------------------------------------------ the collection


async def test_several_genres_can_be_ticked_and_any_of_them_matches(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker
) -> None:
    await _setup(hass, aioclient_mock)

    assert await _records(hass, hass_ws_client, genres=["Jazz"]) == ["Aja", "Kind of Blue"]
    assert await _records(hass, hass_ws_client, genres=["Jazz", "Pop"]) == [
        "Abbey Road", "Aja", "Kind of Blue",
    ]  # fmt: skip


async def test_the_friendly_name_of_a_genre_and_any_case_are_accepted(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker
) -> None:
    await _setup(hass, aioclient_mock)

    assert await _records(hass, hass_ws_client, genres=["autre"]) == ["Talk"]
    assert await _records(hass, hass_ws_client, genres=["Non-Music", "jazz"]) == [
        "Aja", "Kind of Blue", "Talk",
    ]  # fmt: skip


async def test_several_styles_can_be_ticked(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker
) -> None:
    await _setup(hass, aioclient_mock)

    assert await _records(hass, hass_ws_client, styles=["Grunge"]) == ["Grace", "Nevermind"]
    assert await _records(hass, hass_ws_client, styles=["Modal", "Pop Rock"]) == [
        "Abbey Road", "Kind of Blue",
    ]  # fmt: skip


async def test_decades_can_be_ticked_and_unknown_years_have_their_own_choice(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker
) -> None:
    await _setup(hass, aioclient_mock)

    assert await _records(hass, hass_ws_client, decades=[1990]) == ["Grace", "Nevermind"]
    assert await _records(hass, hass_ws_client, decades=[1960, 1970]) == ["Abbey Road", "Aja"]
    assert await _records(hass, hass_ws_client, decades=[0]) == ["Talk"]


async def test_records_can_be_filtered_by_owner_with_the_discogs_account_id(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker
) -> None:
    await _setup(hass, aioclient_mock)

    assert await _records(hass, hass_ws_client, owners=["2"]) == ["Abbey Road", "Aja", "Grace"]
    assert await _records(hass, hass_ws_client, owners=["1", "2"]) == [
        "Abbey Road", "Aja", "Grace", "Kind of Blue", "Nevermind", "Talk",
    ]  # fmt: skip
    assert await _records(hass, hass_ws_client, owners=["999"]) == []


async def test_different_filters_narrow_each_other_down_and_the_search_words_too(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker
) -> None:
    await _setup(hass, aioclient_mock)

    assert await _records(hass, hass_ws_client, genres=["Rock"], decades=[1990]) == [
        "Grace", "Nevermind",
    ]  # fmt: skip
    assert await _records(hass, hass_ws_client, genres=["Rock"], owners=["2"], styles=["Grunge"]) == [
        "Grace",
    ]  # fmt: skip
    assert await _records(hass, hass_ws_client, genres=["Rock"], query="road") == ["Abbey Road"]


async def test_the_single_value_filters_of_older_panels_still_work(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker
) -> None:
    await _setup(hass, aioclient_mock)

    assert await _records(hass, hass_ws_client, genre="jazz") == ["Aja", "Kind of Blue"]
    assert await _records(hass, hass_ws_client, style="Grunge") == ["Grace", "Nevermind"]
    assert await _records(hass, hass_ws_client, year=1994) == ["Grace"]


@pytest.mark.parametrize(
    "bad",
    [{"genres": "Rock"}, {"decades": ["1990"]}, {"owners": [1]}, {"styles": ["x"] * 500}],
)
async def test_badly_formed_filters_are_refused(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker, bad
) -> None:
    await _setup(hass, aioclient_mock)

    answer = await call_ws(hass_ws_client, hass, {"type": "vinyl_library/records", **bad})

    assert answer["success"] is False


# ------------------------------------------------------------------ what can be ticked


async def _facets(hass, ws, **msg) -> dict:
    answer = await call_ws(ws, hass, {"type": "vinyl_library/facets", **msg})
    assert answer["success"], answer
    return answer["result"]


async def test_the_choices_are_the_ones_that_really_exist_in_the_collection_with_their_counts(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker
) -> None:
    await _setup(hass, aioclient_mock)

    facets = await _facets(hass, hass_ws_client)

    assert {g["value"]: g["count"] for g in facets["genres"]} == {
        "Jazz": 2, "Non-Music": 1, "Pop": 1, "Rock": 4,
    }  # fmt: skip
    assert {s["value"]: s["count"] for s in facets["styles"]} == {
        "Alternative Rock": 1, "Audiobook": 1, "Grunge": 2, "Jazz-Rock": 1, "Modal": 1,
        "Pop Rock": 1,
    }  # fmt: skip
    assert {d["value"]: d["count"] for d in facets["decades"]} == {
        0: 1, 1950: 1, 1960: 1, 1970: 1, 1990: 2,
    }  # fmt: skip


async def test_the_owners_come_with_their_discogs_account_id_and_name(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker
) -> None:
    await _setup(hass, aioclient_mock)

    facets = await _facets(hass, hass_ws_client)

    assert facets["owners"] == [
        {"value": "1", "label": "anna", "count": 3},
        {"value": "2", "label": "ben", "count": 3},
    ]


async def test_the_choices_are_listed_in_a_readable_order(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker
) -> None:
    await _setup(hass, aioclient_mock)

    facets = await _facets(hass, hass_ws_client)

    assert [g["value"] for g in facets["genres"]] == ["Jazz", "Pop", "Rock", "Non-Music"]
    styles = [s["value"] for s in facets["styles"]]
    assert styles == sorted(styles, key=str.casefold)
    assert [d["value"] for d in facets["decades"]] == [1950, 1960, 1970, 1990, 0]


async def test_a_separate_account_only_offers_its_own_choices(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker
) -> None:
    mock_collection(
        aioclient_mock, [_rec(1, "Kind of Blue", ["Jazz"], ["Modal"], 1959)], username="anna"
    )
    mock_collection(
        aioclient_mock, [_rec(2, "Nevermind", ["Rock"], ["Grunge"], 1991)], username="ben"
    )
    await add_account(hass, "anna", 1, "t1")
    await add_account(hass, "ben", 2, "t2")
    scopes = (await call_ws(hass_ws_client, hass, {"type": "vinyl_library/scopes"}))["result"]
    anna = next(s["key"] for s in scopes if s["name"] == "anna")

    facets = await _facets(hass, hass_ws_client, scope=anna)

    assert [g["value"] for g in facets["genres"]] == ["Jazz"]
    assert [o["label"] for o in facets["owners"]] == ["anna"]


async def test_the_choices_of_an_unknown_scope_are_refused(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker
) -> None:
    await _setup(hass, aioclient_mock)

    answer = await call_ws(hass_ws_client, hass, {"type": "vinyl_library/facets", "scope": "nope"})

    assert answer["success"] is False


# ------------------------------------------------------------------ the pick uses the same filters


async def _pick(hass, ws, **filters) -> dict:
    return await call_ws(ws, hass, {"type": "vinyl_library/pick", **filters})


async def test_the_pick_takes_the_same_filters_as_the_collection(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker
) -> None:
    await _setup(hass, aioclient_mock)

    for _ in range(12):  # the pick is random: every answer must satisfy every filter
        answer = await _pick(
            hass, hass_ws_client, genres=["Rock", "Jazz"], owners=["2"], decades=[1990, 1970]
        )
        assert answer["success"], answer
        assert answer["result"]["title"] in {"Grace", "Aja"}


async def test_the_pick_by_style_and_decade_lists(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker
) -> None:
    await _setup(hass, aioclient_mock)

    for _ in range(8):
        answer = await _pick(hass, hass_ws_client, styles=["Grunge", "Modal"], decades=[1990])
        assert answer["result"]["title"] in {"Grace", "Nevermind"}


async def test_a_pick_with_no_match_says_so(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker
) -> None:
    await _setup(hass, aioclient_mock)

    answer = await _pick(hass, hass_ws_client, genres=["Jazz"], owners=["1"], decades=[1990])

    assert answer["success"] is False
    assert answer["error"]["code"] == "no_match"


async def test_the_rediscovery_pick_respects_the_filters(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker
) -> None:
    await _setup(hass, aioclient_mock)

    for _ in range(8):
        answer = await _pick(hass, hass_ws_client, rediscovery=True, owners=["1"], genres=["Rock"])
        assert answer["result"]["title"] == "Nevermind"


async def test_the_single_value_filters_of_the_pick_still_work(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker
) -> None:
    await _setup(hass, aioclient_mock)

    answer = await _pick(hass, hass_ws_client, genre="Pop", decade=1960)

    assert answer["result"]["title"] == "Abbey Road"


async def test_the_pick_service_takes_lists_and_an_owner_by_name_or_id(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker
) -> None:
    await _setup(hass, aioclient_mock)

    async def pick(**data):
        return await hass.services.async_call(
            DOMAIN, "pick", data, blocking=True, return_response=True
        )

    for _ in range(8):
        by_name = await pick(genre=["Rock", "Jazz"], owner="ben", decade=[1990])
        assert by_name["record"]["title"] == "Grace"
        by_id = await pick(style=["Modal", "Grunge"], owner=["1"])
        assert by_id["record"]["title"] in {"Kind of Blue", "Nevermind"}
    with pytest.raises(ServiceValidationError):
        await pick(owner="nobody")


def test_the_name_of_an_owner_is_looked_up_once_per_account_not_once_per_record() -> None:
    from custom_components.vinyl_library.filters import facets
    from custom_components.vinyl_library.models import Record

    def record(i: int, account: str) -> Record:
        return Record(
            account_id=account, instance_id=i, release_id=i, folder_id=1, title=f"T{i}",
            artists=("A",), year=1970, labels=(), genres=("Rock",), styles=(),
            media_condition=None, sleeve_condition=None, notes="", date_added="",
            cover_url=None, thumb_url=None,
        )  # fmt: skip

    records = [record(i, "1" if i % 3 else "2") for i in range(300)]
    asked: list[str] = []

    def owner_name(r: Record) -> str:
        asked.append(r.account_id)
        return f"owner {r.account_id}"

    owners = facets(records, owner_name)["owners"]
    assert owners == [
        {"value": "1", "label": "owner 1", "count": 200},
        {"value": "2", "label": "owner 2", "count": 100},
    ]
    assert sorted(asked) == ["1", "2"]
