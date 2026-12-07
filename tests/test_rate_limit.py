import pytest
from homeassistant.core import HomeAssistant
from pytest_homeassistant_custom_component.test_util.aiohttp import (
    AiohttpClientMocker,
    AiohttpClientMockResponse,
)

from custom_components.vinyl_library import discogs

from .discogs_fixtures import API, collection_page, release_item
from .helpers import add_account

PAGES_PER_ACCOUNT = 40


class FakeClock:
    """Replaces wall-clock time, the one non-HTTP boundary of the Discogs client."""

    def __init__(self) -> None:
        self.now = 0.0

    def monotonic(self) -> float:
        return self.now

    async def sleep(self, seconds: float) -> None:
        self.now += seconds


@pytest.fixture
def clock(monkeypatch: pytest.MonkeyPatch) -> FakeClock:
    clock = FakeClock()
    monkeypatch.setattr(discogs, "_monotonic", clock.monotonic)
    monkeypatch.setattr(discogs, "_sleep", clock.sleep)
    return clock


async def test_two_accounts_together_never_exceed_60_requests_per_minute(
    hass: HomeAssistant, aioclient_mock: AiohttpClientMocker, clock: FakeClock
) -> None:
    request_times: list[float] = []

    def serve():
        async def respond(method, url, data):
            request_times.append(clock.now)
            page = int(url.query["page"])
            item = release_item(page, 1000 + page, f"Title {page}", "Artist")
            return AiohttpClientMockResponse(
                method,
                url,
                json=collection_page(
                    [item], page=page, pages=PAGES_PER_ACCOUNT, total=PAGES_PER_ACCOUNT
                ),
            )

        return respond

    for number, username in enumerate(("first", "second"), start=1):
        aioclient_mock.get(
            f"{API}/users/{username}/collection/folders/0/releases",
            side_effect=serve(),
        )
        await add_account(hass, username=username, user_id=number, token=f"token-{username}")

    assert len(request_times) == 2 * PAGES_PER_ACCOUNT
    for index, moment in enumerate(request_times):
        in_last_minute = [t for t in request_times[: index + 1] if t > moment - 60]
        assert len(in_last_minute) <= 60
    assert hass.states.get("sensor.first_records").state == "40"
    assert hass.states.get("sensor.second_records").state == "40"
