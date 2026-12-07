import aiohttp
import pytest
from homeassistant.config_entries import ConfigEntryState
from homeassistant.core import HomeAssistant
from homeassistant.data_entry_flow import FlowResultType
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers import entity_registry as er
from pytest_homeassistant_custom_component.test_util.aiohttp import AiohttpClientMocker

from custom_components.vinyl_library.const import DOMAIN

from .discogs_fixtures import API, identity, release_item
from .helpers import add_account, call_ws, mock_collection


def _gets(aioclient_mock, username: str) -> int:
    return sum(
        1
        for m, u, _d, _h in aioclient_mock.mock_calls
        if m == "GET" and f"/users/{username}/" in str(u)
    )


def _count_entities(hass: HomeAssistant, entry_ids: set[str] | None = None) -> list[str]:
    registry = er.async_get(hass)
    return [e.unique_id for e in registry.entities.values() if e.platform == DOMAIN]


async def test_reauthenticating_one_account_does_not_reload_the_others(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker
) -> None:
    mock_collection(aioclient_mock, [release_item(1, 10, "A", "X")], username="anna")
    aioclient_mock.get(f"{API}/users/ben/collection/folders/0/releases", status=401, json={})
    await add_account(hass, "anna", 1, "t1")
    await add_account(hass, "ben", 2, "t2")
    [flow] = hass.config_entries.flow.async_progress_by_handler(DOMAIN)
    before = _gets(aioclient_mock, "anna")

    aioclient_mock.clear_requests()
    aioclient_mock.get(f"{API}/oauth/identity", json=identity(user_id=2, username="ben"))
    mock_collection(aioclient_mock, [release_item(1, 20, "B", "Y")], username="ben")
    await hass.config_entries.flow.async_configure(flow["flow_id"], {"api_token": "new"})
    await hass.async_block_till_done()

    assert before == 1
    assert _gets(aioclient_mock, "anna") == 0
    assert _gets(aioclient_mock, "ben") == 1


async def test_the_group_keeps_its_entities_when_its_oldest_account_cannot_load(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker
) -> None:
    aioclient_mock.get(
        f"{API}/users/anna/collection/folders/0/releases", exc=aiohttp.ClientConnectionError()
    )
    mock_collection(aioclient_mock, [release_item(1, 20, "B", "Y")], username="ben")
    anna = await add_account(hass, "anna", 1, "t1", group="Family")
    await add_account(hass, "ben", 2, "t2", group="Family")

    assert anna.state is ConfigEntryState.SETUP_RETRY
    assert hass.states.get("sensor.family_records").state == "1"

    aioclient_mock.clear_requests()
    mock_collection(aioclient_mock, [release_item(1, 10, "A", "X")], username="anna")
    mock_collection(aioclient_mock, [release_item(1, 20, "B", "Y")], username="ben")
    await hass.config_entries.async_reload(anna.entry_id)
    await hass.async_block_till_done()

    assert hass.states.get("sensor.family_records").state == "2"
    unique_ids = _count_entities(hass)
    assert len(unique_ids) == len(set(unique_ids))


async def test_disabling_the_account_that_hosts_the_group_keeps_the_group_alive(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker
) -> None:
    mock_collection(aioclient_mock, [release_item(1, 10, "A", "X")], username="anna")
    mock_collection(aioclient_mock, [release_item(1, 20, "B", "Y")], username="ben")
    anna = await add_account(hass, "anna", 1, "t1", group="Family")
    await add_account(hass, "ben", 2, "t2", group="Family")

    await hass.config_entries.async_unload(anna.entry_id)
    await hass.async_block_till_done()

    assert hass.states.get("sensor.family_records").state == "1"
    assert hass.states.get("sensor.family_records").state != "unavailable"


async def test_searching_works_when_the_first_account_of_the_group_is_down(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker
) -> None:
    aioclient_mock.get(
        f"{API}/users/anna/collection/folders/0/releases", exc=aiohttp.ClientConnectionError()
    )
    mock_collection(aioclient_mock, [], username="ben")
    await add_account(hass, "anna", 1, "t1", group="Family")
    ben = await add_account(hass, "ben", 2, "t2", group="Family")
    aioclient_mock.get(f"{API}/database/search", json={"results": []})

    answer = await hass.services.async_call(
        DOMAIN,
        "search_releases",
        {"config_entry_id": ben.entry_id, "query": "x"},
        blocking=True,
        return_response=True,
    )

    assert answer == {"results": []}


async def test_a_failed_field_write_after_adding_still_shows_the_new_record(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker
) -> None:
    mock_collection(aioclient_mock, [])
    await add_account(hass)
    aioclient_mock.clear_requests()
    aioclient_mock.post(
        f"{API}/users/testuser/collection/folders/1/releases/777",
        status=201,
        json={"instance_id": 9},
    )
    aioclient_mock.post(
        f"{API}/users/testuser/collection/folders/1/releases/777/instances/9/fields/1", status=500
    )
    mock_collection(aioclient_mock, [release_item(9, 777, "Added", "Artist")])

    with pytest.raises(HomeAssistantError):
        await hass.services.async_call(
            DOMAIN, "add_record", {"release_id": 777, "media_condition": "Mint (M)"}, blocking=True
        )

    assert hass.states.get("sensor.testuser_records").state == "1"


async def test_a_rejected_token_on_a_write_starts_reauthentication(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker
) -> None:
    mock_collection(aioclient_mock, [release_item(5, 50, "T", "A")])
    await add_account(hass)
    aioclient_mock.post(
        f"{API}/users/testuser/collection/folders/1/releases/50/instances/5/fields/3",
        status=401,
        json={},
    )

    with pytest.raises(HomeAssistantError):
        await hass.services.async_call(
            DOMAIN, "update_record", {"record": "1234:5", "notes": "x"}, blocking=True
        )
    await hass.async_block_till_done()

    [flow] = hass.config_entries.flow.async_progress_by_handler(DOMAIN)
    assert flow["context"]["source"] == "reauth"


async def test_notes_can_be_cleared(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker
) -> None:
    mock_collection(
        aioclient_mock,
        [release_item(5, 50, "T", "A", notes=[{"field_id": 3, "value": "old"}])],
    )
    await add_account(hass)
    aioclient_mock.post(
        f"{API}/users/testuser/collection/folders/1/releases/50/instances/5/fields/3", status=204
    )

    await hass.services.async_call(
        DOMAIN, "update_record", {"record": "1234:5", "notes": ""}, blocking=True
    )

    record = (
        await call_ws(hass_ws_client, hass, {"type": "vinyl_library/record", "key": "1234:5"})
    )["result"]
    assert record["notes"] == ""


@pytest.mark.parametrize(
    ("name", "value"),
    [
        ("rediscovery_share", 0),
        ("rediscovery_share", 101),
        ("rediscovery_share", "abc"),
        ("rediscovery_share", True),
        ("shelving_mode", "weight"),
        ("shelving_mode", 3),
    ],
)
async def test_settings_over_websocket_are_validated(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker, name, value
) -> None:
    mock_collection(aioclient_mock, [release_item(1, 10, "A", "X")])
    await add_account(hass)
    scope = (await call_ws(hass_ws_client, hass, {"type": "vinyl_library/scopes"}))["result"][0][
        "key"
    ]

    answer = await call_ws(
        hass_ws_client,
        hass,
        {"type": "vinyl_library/set_setting", "scope": scope, "name": name, "value": value},
    )

    assert answer["success"] is False
    assert hass.states.get("number.testuser_rediscovery_share").state == "10"


async def test_a_malformed_play_timestamp_is_refused_instead_of_logged_as_now(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker
) -> None:
    mock_collection(aioclient_mock, [release_item(1, 10, "A", "X")])
    await add_account(hass)

    answer = await call_ws(
        hass_ws_client,
        hass,
        {"type": "vinyl_library/log_play", "record": "1234:1", "timestamp": "yesterday"},
    )

    assert answer["success"] is False
    assert hass.states.get("sensor.testuser_plays_in_total").state == "0"


async def test_a_group_name_can_be_given_when_adding_the_account(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker
) -> None:
    aioclient_mock.get(f"{API}/oauth/identity", json=identity())
    mock_collection(aioclient_mock, [release_item(1, 10, "A", "X")])

    result = await hass.config_entries.flow.async_init(DOMAIN, context={"source": "user"})
    result = await hass.config_entries.flow.async_configure(
        result["flow_id"], {"api_token": "tok", "group": "Family"}
    )
    await hass.async_block_till_done()

    assert result["type"] is FlowResultType.CREATE_ENTRY
    assert result["result"].options == {"group": "Family"}
    assert hass.states.get("sensor.family_records") is not None


async def test_moving_an_account_into_a_group_leaves_no_orphan_entities(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker
) -> None:
    mock_collection(aioclient_mock, [release_item(1, 10, "A", "X")], username="anna")
    anna = await add_account(hass, "anna", 1, "t1")
    alone = {e.unique_id for e in er.async_get(hass).entities.values() if e.platform == DOMAIN}

    flow = await hass.config_entries.options.async_init(anna.entry_id)
    await hass.config_entries.options.async_configure(flow["flow_id"], {"group": "Family"})
    await hass.async_block_till_done()

    now = {e.unique_id for e in er.async_get(hass).entities.values() if e.platform == DOMAIN}
    assert alone
    assert not (alone & now)
    assert all(uid.startswith("group:family_") for uid in now)


async def test_websocket_add_with_only_an_account_picks_that_accounts_scope(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker
) -> None:
    mock_collection(aioclient_mock, [], username="anna")
    mock_collection(aioclient_mock, [], username="ben")
    await add_account(hass, "anna", 1, "t1")
    ben = await add_account(hass, "ben", 2, "t2")
    aioclient_mock.post(
        f"{API}/users/ben/collection/folders/1/releases/777", status=201, json={"instance_id": 3}
    )
    mock_collection(aioclient_mock, [release_item(3, 777, "New", "Z")], username="ben")

    answer = await call_ws(
        hass_ws_client,
        hass,
        {"type": "vinyl_library/add_record", "config_entry_id": ben.entry_id, "release_id": 777},
    )

    assert answer["success"] is True
