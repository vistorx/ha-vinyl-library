"""Config flow: add a Discogs Account with a personal access token."""

from __future__ import annotations

from typing import Any

import voluptuous as vol
from homeassistant.config_entries import ConfigFlow, ConfigFlowResult
from homeassistant.helpers.selector import (
    TextSelector,
    TextSelectorConfig,
    TextSelectorType,
)

from .const import CONF_API_TOKEN, CONF_USERNAME, DOMAIN
from .discogs import DiscogsAuthError, DiscogsUnavailableError, async_create_client


class VinylLibraryConfigFlow(ConfigFlow, domain=DOMAIN):
    VERSION = 1

    async def async_step_user(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        errors: dict[str, str] = {}
        if user_input is not None:
            client = async_create_client(self.hass, user_input[CONF_API_TOKEN])
            try:
                identity = await client.async_get_identity()
            except DiscogsAuthError:
                errors["base"] = "invalid_auth"
            except DiscogsUnavailableError:
                errors["base"] = "cannot_connect"
            else:
                await self.async_set_unique_id(str(identity.user_id))
                self._abort_if_unique_id_configured()
                return self.async_create_entry(
                    title=identity.username,
                    data={
                        CONF_API_TOKEN: user_input[CONF_API_TOKEN],
                        CONF_USERNAME: identity.username,
                    },
                )
        return self.async_show_form(
            step_id="user",
            data_schema=vol.Schema(
                {
                    vol.Required(CONF_API_TOKEN): TextSelector(
                        TextSelectorConfig(type=TextSelectorType.PASSWORD)
                    )
                }
            ),
            errors=errors,
        )
