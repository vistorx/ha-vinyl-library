"""Adding records is Discogs' job, not Home Assistant's: the feature is gone, for good."""

import json
from pathlib import Path

from homeassistant.core import HomeAssistant
from pytest_homeassistant_custom_component.test_util.aiohttp import AiohttpClientMocker

from .discogs_fixtures import release_item
from .helpers import add_account, call_ws, mock_collection

COMPONENT = Path(__file__).parent.parent / "custom_components" / "vinyl_library"


async def test_the_add_and_search_commands_and_services_do_not_exist(
    hass: HomeAssistant, hass_ws_client, aioclient_mock: AiohttpClientMocker
) -> None:
    mock_collection(aioclient_mock, [release_item(1, 10, "Kind of Blue", "Miles Davis")])
    await add_account(hass)

    for command in ("search_releases", "add_record"):
        answer = await call_ws(hass_ws_client, hass, {"type": f"vinyl_library/{command}"})
        assert answer["success"] is False
        assert answer["error"]["code"] == "unknown_command"
    services = hass.services.async_services_for_domain("vinyl_library")
    assert "add_record" not in services
    assert "search_releases" not in services
    assert "remove_record" in services  # editing and removing are not part of this decision


def test_nothing_about_adding_is_left_in_the_texts_or_the_services_file() -> None:
    for name in ("en", "fr"):
        text = (COMPONENT / "translations" / f"{name}.json").read_text()
        data = json.loads(text)
        assert "add_record" not in data["services"] and "search_releases" not in data["services"]
        assert "search_needs_input" not in data["exceptions"]
    yaml = (COMPONENT / "services.yaml").read_text()
    assert "add_record" not in yaml and "search_releases" not in yaml


def test_the_barcode_scanner_is_gone() -> None:
    assert not (COMPONENT.parent.parent / "frontend" / "src" / "scanner.ts").exists()
