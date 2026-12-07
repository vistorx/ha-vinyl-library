from homeassistant.core import HomeAssistant
from pytest_homeassistant_custom_component.test_util.aiohttp import AiohttpClientMocker

from .discogs_fixtures import release_item
from .helpers import add_account, call_ws, mock_collection


async def _two_separate_accounts(hass: HomeAssistant, aioclient_mock: AiohttpClientMocker) -> None:
    mock_collection(
        aioclient_mock,
        [
            release_item(1, 10, "Kind of Blue", "Miles Davis"),
            release_item(2, 20, "Abbey Road", "The Beatles"),
        ],
        username="anna",
    )
    mock_collection(aioclient_mock, [release_item(1, 30, "Aja", "Steely Dan")], username="ben")
    await add_account(hass, "anna", 1, "t1")
    await add_account(hass, "ben", 2, "t2")


def _titles(answer: dict) -> list[str]:
    return [r["title"] for s in answer["result"]["sections"] for r in s["records"]]


async def test_all_accounts_can_be_shelved_together_without_creating_a_group(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker
) -> None:
    await _two_separate_accounts(hass, aioclient_mock)

    together = await call_ws(
        hass_ws_client, hass, {"type": "vinyl_library/shelving", "scope": "all"}
    )
    alone = await call_ws(hass_ws_client, hass, {"type": "vinyl_library/scopes"})

    assert together["result"]["total"] == 3
    # artist order: The Beatles (B), Miles Davis (M), Steely Dan (S)
    assert _titles(together) == ["Abbey Road", "Kind of Blue", "Aja"]
    assert len(alone["result"]) == 2  # still two separate scopes


async def test_each_shelved_record_says_which_account_it_belongs_to(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker
) -> None:
    await _two_separate_accounts(hass, aioclient_mock)

    answer = await call_ws(hass_ws_client, hass, {"type": "vinyl_library/shelving", "scope": "all"})

    owners = {
        r["title"]: r["account_id"] for s in answer["result"]["sections"] for r in s["records"]
    }
    assert owners == {"Kind of Blue": "1", "Abbey Road": "1", "Aja": "2"}


async def test_the_mode_can_be_chosen_for_one_view_without_changing_the_saved_one(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker
) -> None:
    await _two_separate_accounts(hass, aioclient_mock)

    by_year = await call_ws(
        hass_ws_client, hass, {"type": "vinyl_library/shelving", "scope": "all", "mode": "year"}
    )
    scopes = (await call_ws(hass_ws_client, hass, {"type": "vinyl_library/scopes"}))["result"]

    assert by_year["result"]["mode"] == "year"
    assert {s["shelving_mode"] for s in scopes} == {"artist"}


async def test_an_unknown_mode_is_refused(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker
) -> None:
    await _two_separate_accounts(hass, aioclient_mock)

    answer = await call_ws(
        hass_ws_client, hass, {"type": "vinyl_library/shelving", "scope": "all", "mode": "weight"}
    )

    assert answer["success"] is False
