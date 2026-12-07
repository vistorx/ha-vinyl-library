"""Config flow: add a Discogs Account with a personal access token."""

from __future__ import annotations

from collections.abc import Mapping
from typing import Any

import voluptuous as vol
from homeassistant.config_entries import ConfigEntry, ConfigFlow, ConfigFlowResult, OptionsFlow
from homeassistant.core import callback
from homeassistant.helpers.selector import (
    TextSelector,
    TextSelectorConfig,
    TextSelectorType,
)

from .const import CONF_API_TOKEN, CONF_GROUP, CONF_USERNAME, DOMAIN
from .discogs import DiscogsAuthError, DiscogsUnavailableError, async_create_client

_TOKEN = {
    vol.Required(CONF_API_TOKEN): TextSelector(TextSelectorConfig(type=TextSelectorType.PASSWORD))
}
_TOKEN_SCHEMA = vol.Schema(_TOKEN)
_USER_SCHEMA = vol.Schema({**_TOKEN, vol.Optional(CONF_GROUP, default=""): str})


class VinylLibraryConfigFlow(ConfigFlow, domain=DOMAIN):
    VERSION = 1

    @staticmethod
    @callback
    def async_get_options_flow(config_entry: ConfigEntry) -> OptionsFlow:
        return VinylLibraryOptionsFlow()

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
                    options={CONF_GROUP: user_input.get(CONF_GROUP, "").strip()}
                    if user_input.get(CONF_GROUP, "").strip()
                    else {},
                )
        return self.async_show_form(
            step_id="user",
            data_schema=_USER_SCHEMA,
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


class VinylLibraryOptionsFlow(OptionsFlow):
    """Accounts sharing a Group name have their Collections combined."""

    async def async_step_init(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        if user_input is not None:
            return self.async_create_entry(
                data={CONF_GROUP: user_input.get(CONF_GROUP, "").strip()}
            )
        return self.async_show_form(
            step_id="init",
            data_schema=self.add_suggested_values_to_schema(
                vol.Schema({vol.Optional(CONF_GROUP, default=""): str}), self.config_entry.options
            ),
        )
