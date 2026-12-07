"""Read-only check against two real Discogs accounts.

Skipped unless DISCOGS_TOKEN and DISCOGS_TOKEN2 are set. It never writes to Discogs.
"""

import os

import pytest
from homeassistant.core import HomeAssistant
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.vinyl_library.const import CONF_API_TOKEN, CONF_USERNAME, DOMAIN

from ..helpers import call_ws

TOKEN1 = os.environ.get("DISCOGS_TOKEN")
TOKEN2 = os.environ.get("DISCOGS_TOKEN2")

pytestmark = pytest.mark.skipif(
    not (TOKEN1 and TOKEN2), reason="needs DISCOGS_TOKEN and DISCOGS_TOKEN2"
)


async def _identity(token: str) -> tuple[int, str]:
    import aiohttp

    async with (
        aiohttp.ClientSession() as session,
        session.get(
            "https://api.discogs.com/oauth/identity",
            headers={
                "Authorization": f"Discogs token={token}",
                "User-Agent": "ha-vinyl-library-test/0.1",
            },
        ) as response,
    ):
        data = await response.json()
    return data["id"], data["username"]


async def _add(hass: HomeAssistant, token: str, group: str | None = None) -> MockConfigEntry:
    user_id, username = await _identity(token)
    entry = MockConfigEntry(
        domain=DOMAIN,
        title=username,
        unique_id=str(user_id),
        data={CONF_API_TOKEN: token, CONF_USERNAME: username},
        options={"group": group} if group else {},
    )
    entry.add_to_hass(hass)
    await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    return entry


@pytest.fixture
async def real_session(monkeypatch: pytest.MonkeyPatch, hass: HomeAssistant):
    """The test harness blocks DNS; give the integration a plain, real HTTP session."""
    import socket

    import aiohttp
    import pytest_socket
    from pytest_homeassistant_custom_component import plugins

    from custom_components.vinyl_library import discogs

    monkeypatch.setattr(socket, "getaddrinfo", plugins._real_getaddrinfo)
    pytest_socket.enable_socket()
    pytest_socket.socket_allow_hosts(["127.0.0.1", "api.discogs.com"], allow_unix_socket=True)

    async with aiohttp.ClientSession() as session:
        monkeypatch.setattr(discogs, "async_get_clientsession", lambda hass: session)
        yield session


@pytest.mark.parametrize("group", [None, "Test group"])
async def test_two_real_accounts_side_by_side(
    hass: HomeAssistant, hass_ws_client, real_session, group
) -> None:
    first = await _add(hass, TOKEN1, group)
    second = await _add(hass, TOKEN2, group)

    scopes = (await call_ws(hass_ws_client, hass, {"type": "vinyl_library/scopes"}))["result"]
    counts = {}
    for scope in scopes:
        answer = await call_ws(
            hass_ws_client,
            hass,
            {"type": "vinyl_library/records", "scope": scope["key"], "limit": 500},
        )
        counts[scope["name"]] = (
            answer["result"]["total"],
            {r["owner"] for r in answer["result"]["records"]},
        )
    print("SCOPES", {k: (v[0], sorted(v[1])) for k, v in counts.items()})

    if group:
        assert list(counts) == [group]
        total, owners = counts[group]
        assert total == counts_alone(first) + counts_alone(second)
        assert owners == {first.title, second.title}
        assert hass.states.get("sensor.test_group_records").state == str(total)
    else:
        assert {name for name in counts} == {first.title, second.title}
        for entry in (first, second):
            assert hass.states.get(f"sensor.{entry.title}_records").state == str(
                counts[entry.title][0]
            )


def counts_alone(entry: MockConfigEntry) -> int:
    return len(entry.runtime_data.data)
