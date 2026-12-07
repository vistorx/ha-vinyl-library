from homeassistant.core import HomeAssistant
from pytest_homeassistant_custom_component.test_util.aiohttp import AiohttpClientMocker

from .discogs_fixtures import USER_ID, release_item
from .helpers import add_account, call_ws, mock_collection

GRADES = [
    {"field_id": 1, "value": "Near Mint (NM or M-)"},
    {"field_id": 2, "value": "Very Good (VG)"},
    {"field_id": 3, "value": "Gift from Anna"},
]


async def test_a_record_lists_all_its_details(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker
) -> None:
    mock_collection(
        aioclient_mock, [release_item(7, 70, "Chapter Two", "Gato Barbieri (2)", notes=GRADES)]
    )
    await add_account(hass)

    answer = await call_ws(hass_ws_client, hass, {"type": "vinyl_library/records"})

    assert answer["success"]
    assert answer["result"]["total"] == 1
    record = answer["result"]["records"][0]
    assert record["key"] == f"{USER_ID}:7"
    assert record["title"] == "Chapter Two"
    assert record["artist"] == "Gato Barbieri"
    assert record["year"] == 1974
    assert record["labels"] == ["Some Label"]
    assert record["genres"] == ["Jazz"]
    assert record["styles"] == ["Free Jazz"]
    assert record["media_condition"] == "Near Mint (NM or M-)"
    assert record["sleeve_condition"] == "Very Good (VG)"
    assert record["notes"] == "Gift from Anna"
    assert record["owner"] == "testuser"
    assert record["cover_url"].startswith("https://")


async def test_a_record_without_grades_has_none(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker
) -> None:
    mock_collection(aioclient_mock, [release_item(1, 10, "T", "A")])
    await add_account(hass)

    answer = await call_ws(hass_ws_client, hass, {"type": "vinyl_library/records"})

    record = answer["result"]["records"][0]
    assert record["media_condition"] is None
    assert record["sleeve_condition"] is None
    assert record["notes"] == ""


async def test_records_can_be_searched_filtered_and_paged(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker
) -> None:
    rock = release_item(2, 20, "Black Album", "Prince")
    rock["basic_information"].update(genres=["Rock"], styles=["Funk"], year=1994)
    mock_collection(
        aioclient_mock,
        [
            release_item(1, 10, "Chapter Two", "Gato Barbieri"),
            rock,
            release_item(3, 30, "Z", "Zed"),
        ],
    )
    await add_account(hass)

    async def ask(**filters) -> dict:
        answer = await call_ws(hass_ws_client, hass, {"type": "vinyl_library/records", **filters})
        return answer["result"]

    assert (await ask(query="prince"))["total"] == 1
    assert (await ask(genre="rock"))["records"][0]["title"] == "Black Album"
    assert (await ask(style="Free Jazz"))["total"] == 2
    assert (await ask(year=1994))["total"] == 1
    page = await ask(limit=2, offset=2)
    assert page["total"] == 3
    assert [r["title"] for r in page["records"]] == ["Z"]


async def test_one_record_can_be_read_by_its_key(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker
) -> None:
    mock_collection(aioclient_mock, [release_item(5, 50, "Title", "Artist")])
    await add_account(hass)

    found = await call_ws(
        hass_ws_client, hass, {"type": "vinyl_library/record", "key": f"{USER_ID}:5"}
    )
    missing = await call_ws(hass_ws_client, hass, {"type": "vinyl_library/record", "key": "nope"})

    assert found["result"]["title"] == "Title"
    assert missing["success"] is False
    assert missing["error"]["code"] == "not_found"
