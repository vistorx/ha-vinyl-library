"""The sidebar panel: a web component registered by the integration itself (ADR 0004)."""

from __future__ import annotations

from pathlib import Path

from homeassistant.components import panel_custom
from homeassistant.components.frontend import add_extra_js_url
from homeassistant.components.http import StaticPathConfig
from homeassistant.core import HomeAssistant
from homeassistant.loader import async_get_integration

from .const import DOMAIN

PANEL_URL_PATH = "vinyl-library"
STATIC_URL = "/vinyl_library_static"
FRONTEND_DIR = Path(__file__).parent / "frontend"


async def async_register_panel(hass: HomeAssistant) -> None:
    version = (await async_get_integration(hass, DOMAIN)).version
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
    # The dashboard cards: loaded on every page by Home Assistant, so no resource to add by hand.
    add_extra_js_url(hass, f"{STATIC_URL}/vinyl-library-cards.js?v={version}")
