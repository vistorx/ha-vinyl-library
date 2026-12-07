import pytest
from homeassistant.core import Context, HomeAssistant
from homeassistant.exceptions import ServiceValidationError, Unauthorized
from pytest_homeassistant_custom_component.test_util.aiohttp import AiohttpClientMocker

from custom_components.vinyl_library.const import DOMAIN

from .discogs_fixtures import API, USER_ID, USERNAME, collection_page, release_item
from .helpers import add_account, call_ws, mock_collection

KEY = f"{USER_ID}:5"
FIELDS = f"{API}/users/{USERNAME}/collection/folders/1/releases/50/instances/5/fields"


def _posts(aioclient_mock) -> list[tuple[str, dict]]:
    return [
        (str(url), data) for method, url, data, _ in aioclient_mock.mock_calls if method == "POST"
    ]


async def _setup(hass, aioclient_mock):
    mock_collection(aioclient_mock, [release_item(5, 50, "Title", "Artist")])
    return await add_account(hass)


async def _update(hass, context=None, **data):
    return await hass.services.async_call(
        DOMAIN,
        "update_record",
        {"record": KEY, **data},
        blocking=True,
        return_response=True,
        context=context,
    )


async def test_grades_and_notes_are_written_to_discogs_and_shown_at_once(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker
) -> None:
    await _setup(hass, aioclient_mock)
    aioclient_mock.post(f"{FIELDS}/1", status=204)
    aioclient_mock.post(f"{FIELDS}/2", status=204)
    aioclient_mock.post(f"{FIELDS}/3", status=204)
    calls_before = len(aioclient_mock.mock_calls)

    await _update(
        hass,
        media_condition="Near Mint (NM or M-)",
        sleeve_condition="Generic",
        notes="Bought in Paris",
    )

    assert _posts(aioclient_mock) == [
        (f"{FIELDS}/1", {"value": "Near Mint (NM or M-)"}),
        (f"{FIELDS}/2", {"value": "Generic"}),
        (f"{FIELDS}/3", {"value": "Bought in Paris"}),
    ]
    assert len(aioclient_mock.mock_calls) == calls_before + 3  # no re-download needed
    record = (await call_ws(hass_ws_client, hass, {"type": "vinyl_library/record", "key": KEY}))[
        "result"
    ]
    assert record["media_condition"] == "Near Mint (NM or M-)"
    assert record["sleeve_condition"] == "Generic"
    assert record["notes"] == "Bought in Paris"


async def test_a_grade_that_is_not_a_discogs_grade_is_refused(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker
) -> None:
    await _setup(hass, aioclient_mock)

    with pytest.raises(ServiceValidationError) as error:
        await _update(hass, media_condition="Pretty good")
    with pytest.raises(ServiceValidationError):
        await _update(hass, media_condition="Generic")  # a sleeve-only value

    assert error.value.translation_key == "invalid_grade"
    assert _posts(aioclient_mock) == []


async def test_a_non_administrator_cannot_change_discogs_data(
    hass: HomeAssistant,
    hass_ws_client,
    hass_read_only_user,
    hass_read_only_access_token,
    aioclient_mock: AiohttpClientMocker,
) -> None:
    await _setup(hass, aioclient_mock)

    with pytest.raises(Unauthorized):
        await _update(hass, context=Context(user_id=hass_read_only_user.id), notes="x")
    answer = await call_ws(
        hass_ws_client,
        hass,
        {"type": "vinyl_library/update_record", "record": KEY, "notes": "x"},
        token=hass_read_only_access_token,
    )

    assert answer["success"] is False
    assert answer["error"]["code"] == "unauthorized"
    assert _posts(aioclient_mock) == []


async def test_a_change_is_written_to_the_account_that_owns_the_record(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker
) -> None:
    mock_collection(aioclient_mock, [release_item(1, 10, "A", "X")], username="anna")
    mock_collection(aioclient_mock, [release_item(1, 20, "B", "Y")], username="ben")
    await add_account(hass, "anna", 1, "token-anna", group="Family")
    await add_account(hass, "ben", 2, "token-ben", group="Family")
    aioclient_mock.post(
        f"{API}/users/ben/collection/folders/1/releases/20/instances/1/fields/3", status=204
    )

    await hass.services.async_call(
        DOMAIN,
        "update_record",
        {"record": "2:1", "notes": "Ben's"},
        blocking=True,
        return_response=True,
    )

    post = next(c for c in aioclient_mock.mock_calls if c[0] == "POST")
    assert "/users/ben/" in str(post[1])
    assert post[3]["Authorization"] == "Discogs token=token-ben"


async def test_search_finds_releases_by_barcode_catalogue_number_or_title(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker
) -> None:
    await _setup(hass, aioclient_mock)
    aioclient_mock.get(
        f"{API}/database/search",
        json={
            "pagination": {"page": 1, "pages": 1, "items": 1},
            "results": [
                {
                    "id": 777,
                    "title": "Prince (2) - Black Album",
                    "year": "1994",
                    "format": ["Vinyl", "LP"],
                    "label": ["Warner", "Warner"],
                    "catno": "9 45793-1",
                    "country": "US",
                    "thumb": "https://i.discogs.com/t.jpeg",
                }
            ],
        },
    )

    found = await hass.services.async_call(
        DOMAIN, "search_releases", {"barcode": "075992579311"}, blocking=True, return_response=True
    )

    [result] = found["results"]
    assert result["release_id"] == 777
    assert result["artist"] == "Prince"
    assert result["title"] == "Black Album"
    assert result["labels"] == ["Warner"]
    query = next(c[1].query for c in aioclient_mock.mock_calls if "search" in str(c[1]))
    assert query["barcode"] == "075992579311"
    assert query["type"] == "release"
    with pytest.raises(ServiceValidationError):
        await hass.services.async_call(
            DOMAIN, "search_releases", {}, blocking=True, return_response=True
        )


async def test_adding_puts_the_release_in_uncategorized_with_its_grades_and_refreshes(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker
) -> None:
    await _setup(hass, aioclient_mock)
    aioclient_mock.clear_requests()
    aioclient_mock.post(
        f"{API}/users/{USERNAME}/collection/folders/1/releases/777",
        status=201,
        json={"instance_id": 99, "resource_url": "x"},
    )
    new_fields = f"{API}/users/{USERNAME}/collection/folders/1/releases/777/instances/99/fields"
    aioclient_mock.post(f"{new_fields}/1", status=204)
    aioclient_mock.post(f"{new_fields}/2", status=204)
    aioclient_mock.get(
        f"{API}/users/{USERNAME}/collection/folders/0/releases",
        json=collection_page(
            [
                release_item(5, 50, "Title", "Artist"),
                release_item(99, 777, "Black Album", "Prince"),
            ],
            page=1,
            pages=1,
            total=2,
        ),
    )

    answer = await hass.services.async_call(
        DOMAIN,
        "add_record",
        {"release_id": 777, "media_condition": "Mint (M)", "sleeve_condition": "Mint (M)"},
        blocking=True,
        return_response=True,
    )

    assert answer["record"]["title"] == "Black Album"
    assert hass.states.get("sensor.testuser_records").state == "2"
    assert (f"{new_fields}/1", {"value": "Mint (M)"}) in _posts(aioclient_mock)


async def test_removal_needs_confirmation_deletes_on_discogs_and_keeps_the_plays(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker
) -> None:
    await _setup(hass, aioclient_mock)
    await hass.services.async_call(
        DOMAIN, "log_play", {"record": KEY}, blocking=True, return_response=True
    )
    aioclient_mock.clear_requests()
    aioclient_mock.delete(
        f"{API}/users/{USERNAME}/collection/folders/1/releases/50/instances/5", status=204
    )

    with pytest.raises(ServiceValidationError) as error:
        await hass.services.async_call(
            DOMAIN, "remove_record", {"record": KEY, "confirm": False}, blocking=True
        )
    assert error.value.translation_key == "confirm_required"
    assert not [c for c in aioclient_mock.mock_calls if c[0] == "DELETE"]

    mock_collection(aioclient_mock, [])
    await hass.services.async_call(
        DOMAIN, "remove_record", {"record": KEY, "confirm": True}, blocking=True
    )

    assert [c for c in aioclient_mock.mock_calls if c[0] == "DELETE"]
    assert hass.states.get("sensor.testuser_records").state == "0"
    assert hass.states.get("sensor.testuser_plays_in_total").state == "1"
