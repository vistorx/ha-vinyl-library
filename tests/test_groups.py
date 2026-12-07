from homeassistant.core import HomeAssistant
from pytest_homeassistant_custom_component.test_util.aiohttp import AiohttpClientMocker

from .discogs_fixtures import release_item
from .helpers import add_account, call_ws, mock_collection


def _records(prefix: str, count: int) -> list[dict]:
    return [
        release_item(i, hash(prefix) % 1000 * 100 + i, f"{prefix} {i}", prefix)
        for i in range(count)
    ]


async def _two_accounts(hass: HomeAssistant, aioclient_mock: AiohttpClientMocker, group=None):
    mock_collection(aioclient_mock, _records("Anna", 2), username="anna")
    mock_collection(aioclient_mock, _records("Ben", 3), username="ben")
    first = await add_account(hass, "anna", 1, "t1", group=group)
    second = await add_account(hass, "ben", 2, "t2", group=group)
    return first, second


async def test_accounts_without_a_group_stay_separate(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker
) -> None:
    await _two_accounts(hass, aioclient_mock)

    assert hass.states.get("sensor.anna_records").state == "2"
    assert hass.states.get("sensor.ben_records").state == "3"
    scopes = (await call_ws(hass_ws_client, hass, {"type": "vinyl_library/scopes"}))["result"]
    assert sorted(s["name"] for s in scopes) == ["anna", "ben"]


async def test_accounts_in_the_same_group_are_one_combined_collection(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker
) -> None:
    await _two_accounts(hass, aioclient_mock, group="Family")

    assert hass.states.get("sensor.family_records").state == "5"
    scopes = (await call_ws(hass_ws_client, hass, {"type": "vinyl_library/scopes"}))["result"]
    assert len(scopes) == 1
    assert scopes[0]["name"] == "Family"
    assert [a["username"] for a in scopes[0]["accounts"]] == ["anna", "ben"]
    records = (await call_ws(hass_ws_client, hass, {"type": "vinyl_library/records"}))["result"]
    assert records["total"] == 5
    assert {r["owner"] for r in records["records"]} == {"anna", "ben"}


async def test_the_same_release_in_two_accounts_is_two_records(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker
) -> None:
    shared = release_item(1, 999, "Shared", "Artist")
    mock_collection(aioclient_mock, [shared], username="anna")
    mock_collection(aioclient_mock, [shared], username="ben")
    await add_account(hass, "anna", 1, "t1", group="Family")
    await add_account(hass, "ben", 2, "t2", group="Family")

    records = (await call_ws(hass_ws_client, hass, {"type": "vinyl_library/records"}))["result"]

    assert records["total"] == 2
    assert len({r["key"] for r in records["records"]}) == 2


async def test_an_account_can_join_a_group_later_from_its_options(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker
) -> None:
    first, second = await _two_accounts(hass, aioclient_mock)

    for entry in (first, second):
        flow = await hass.config_entries.options.async_init(entry.entry_id)
        await hass.config_entries.options.async_configure(flow["flow_id"], {"group": "Family"})
    await hass.async_block_till_done()

    assert hass.states.get("sensor.family_records").state == "5"


async def test_removing_an_account_leaves_the_rest_of_the_group_working(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker
) -> None:
    first, _second = await _two_accounts(hass, aioclient_mock, group="Family")

    await hass.config_entries.async_remove(first.entry_id)
    await hass.async_block_till_done()

    assert hass.states.get("sensor.family_records").state == "3"
    records = (await call_ws(hass_ws_client, hass, {"type": "vinyl_library/records"}))["result"]
    assert {r["owner"] for r in records["records"]} == {"ben"}
