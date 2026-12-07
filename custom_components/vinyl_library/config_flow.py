"""Config flow: add a Discogs Account with a personal access token."""

from __future__ import annotations

from collections.abc import Mapping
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

_TOKEN_SCHEMA = vol.Schema(
    {vol.Required(CONF_API_TOKEN): TextSelector(TextSelectorConfig(type=TextSelectorType.PASSWORD))}
)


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
            data_schema=_TOKEN_SCHEMA,
            errors=errors,
        )

    async def async_step_reauth(self, entry_data: Mapping[str, Any]) -> ConfigFlowResult:
        return await self.async_step_reauth_confirm()

    async def async_step_reauth_confirm(
        self, user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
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
                self._abort_if_unique_id_mismatch(reason="wrong_account")
                return self.async_update_reload_and_abort(
                    self._get_reauth_entry(),
                    data_updates={CONF_API_TOKEN: user_input[CONF_API_TOKEN]},
                )
        return self.async_show_form(
            step_id="reauth_confirm", data_schema=_TOKEN_SCHEMA, errors=errors
        )
