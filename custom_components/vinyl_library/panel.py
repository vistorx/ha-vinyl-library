"""The sidebar panel: a web component registered by the integration itself (ADR 0004)."""

from __future__ import annotations

import json
from pathlib import Path

from homeassistant.components import panel_custom
from homeassistant.components.http import StaticPathConfig
from homeassistant.core import HomeAssistant

PANEL_URL_PATH = "vinyl-library"
STATIC_URL = "/vinyl_library_static"
FRONTEND_DIR = Path(__file__).parent / "frontend"


async def async_register_panel(hass: HomeAssistant) -> None:
    version = json.loads((Path(__file__).parent / "manifest.json").read_text())["version"]
    await hass.http.async_register_static_paths(
        [StaticPathConfig(STATIC_URL, str(FRONTEND_DIR), cache_headers=False)]
    )
    await panel_custom.async_register_panel(
        hass,
        frontend_url_path=PANEL_URL_PATH,
        webcomponent_name="vinyl-library-panel",
        sidebar_title="Vinyl Library",
        sidebar_icon="mdi:album",
        module_url=f"{STATIC_URL}/vinyl-library-panel.js?v={version}",
        require_admin=False,
    )
