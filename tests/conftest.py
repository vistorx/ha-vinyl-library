import pytest

from custom_components.vinyl_library import discogs


@pytest.fixture(autouse=True)
def auto_enable_custom_integrations(enable_custom_integrations):
    """Let Home Assistant load the integration under test."""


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
