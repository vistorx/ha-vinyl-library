"""Discogs API client: the only code that sends requests to Discogs."""

from __future__ import annotations

import re
from asyncio import Lock
from asyncio import sleep as _sleep
from collections import deque
from time import monotonic as _monotonic
from typing import Any

import aiohttp
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers.aiohttp_client import async_get_clientsession

from .const import DOMAIN
from .models import (
    FIELD_MEDIA_CONDITION,
    FIELD_NOTES,
    FIELD_SLEEVE_CONDITION,
    DiscogsIdentity,
    Record,
)

API_URL = "https://api.discogs.com"
USER_AGENT = "ha-vinyl-library/0.1 +https://github.com/vistorx/ha-vinyl-library"
PAGE_SIZE = 100
SEARCH_SIZE = 20
UNCATEGORIZED_FOLDER = 1
MAX_REQUESTS_PER_MINUTE = 60
RATE_LIMIT_PERIOD = 60.0
MAX_RATE_LIMIT_RETRIES = 3
DEFAULT_RETRY_AFTER = 60.0
MAX_RETRY_AFTER = 120.0
REQUEST_TIMEOUT = aiohttp.ClientTimeout(total=30)


class DiscogsError(Exception):
    """Any failure talking to Discogs."""


class DiscogsAuthError(DiscogsError):
    """The token was rejected."""


class DiscogsUnavailableError(DiscogsError):
    """Discogs could not be reached, or gave an error or an unusable answer."""


class RateLimiter:
    """Sliding window shared by every Account: Discogs throttles by source address."""

    def __init__(self) -> None:
        self._sent: deque[float] = deque()
        self._lock = Lock()

    async def acquire(self) -> None:
        """Return once one more request may be sent without exceeding the limit."""
        async with self._lock:
            while True:
                now = _monotonic()
                while self._sent and self._sent[0] <= now - RATE_LIMIT_PERIOD:
                    self._sent.popleft()
                if len(self._sent) < MAX_REQUESTS_PER_MINUTE:
                    self._sent.append(now)
                    return
                await _sleep(self._sent[0] + RATE_LIMIT_PERIOD - now)


_RATE_LIMITER_KEY = f"{DOMAIN}_rate_limiter"


@callback
def async_create_client(hass: HomeAssistant, token: str) -> DiscogsClient:
    """A client for one token, sharing the single rate limiter of all Accounts."""
    limiter = hass.data.setdefault(_RATE_LIMITER_KEY, RateLimiter())
    return DiscogsClient(async_get_clientsession(hass), token, limiter)


class DiscogsClient:
    """Read access to one Account."""

    def __init__(
        self, session: aiohttp.ClientSession, token: str, rate_limiter: RateLimiter
    ) -> None:
        self._session = session
        self._rate_limiter = rate_limiter
        self._headers = {
            "Authorization": f"Discogs token={token}",
            "User-Agent": USER_AGENT,
        }

    async def _request(
        self,
        method: str,
        path: str,
        params: dict[str, Any] | None = None,
        body: dict[str, Any] | None = None,
    ) -> dict[str, Any]:
        for attempt in range(MAX_RATE_LIMIT_RETRIES + 1):
            await self._rate_limiter.acquire()
            try:
                async with self._session.request(
                    method,
                    f"{API_URL}{path}",
                    params=params,
                    json=body,
                    headers=self._headers,
                    timeout=REQUEST_TIMEOUT,
                ) as response:
                    if response.status == 429 and attempt < MAX_RATE_LIMIT_RETRIES:
                        await _sleep(_retry_after(response))
                        continue
                    if response.status == 401:
                        raise DiscogsAuthError("Discogs rejected the token")
                    if response.status >= 400:
                        raise DiscogsUnavailableError(f"Discogs answered HTTP {response.status}")
                    if response.status == 204:
                        return {}
                    return await response.json()
            except (aiohttp.ClientError, TimeoutError) as err:
                raise DiscogsUnavailableError(str(err)) from err
        raise DiscogsUnavailableError("Discogs kept rate limiting the requests")  # pragma: no cover

    async def _get(self, path: str, params: dict[str, Any] | None = None) -> dict[str, Any]:
        return await self._request("GET", path, params)

    async def async_get_identity(self) -> DiscogsIdentity:
        data = await self._get("/oauth/identity")
        try:
            return DiscogsIdentity(user_id=data["id"], username=data["username"])
        except (KeyError, TypeError) as err:
            raise DiscogsUnavailableError("Unusable identity answer") from err

    async def async_get_collection(self, username: str, account_id: str) -> list[Record]:
        records: list[Record] = []
        page, pages = 1, 1
        while page <= pages:
            data = await self._get(
                f"/users/{username}/collection/folders/0/releases",
                {"per_page": PAGE_SIZE, "page": page},
            )
            try:
                pages = data["pagination"]["pages"]
                records.extend(_record_from_item(item, account_id) for item in data["releases"])
            except (KeyError, TypeError) as err:
                raise DiscogsUnavailableError("Unusable collection answer") from err
            page += 1
        return records

    async def async_set_field(
        self, username: str, record: Record, field_id: int, value: str
    ) -> None:
        """Write one collection custom field (a grade or the notes) of one Record."""
        await self._request(
            "POST",
            f"/users/{username}/collection/folders/{record.folder_id}/releases/"
            f"{record.release_id}/instances/{record.instance_id}/fields/{field_id}",
            body={"value": value},
        )

    async def async_add_release(self, username: str, release_id: int) -> int:
        """Add a Release to the "Uncategorized" folder; returns the new instance id."""
        data = await self._request(
            "POST",
            f"/users/{username}/collection/folders/{UNCATEGORIZED_FOLDER}/releases/{release_id}",
        )
        try:
            return int(data["instance_id"])
        except (KeyError, TypeError, ValueError) as err:
            raise DiscogsUnavailableError("Unusable answer when adding a release") from err

    async def async_remove_record(self, username: str, record: Record) -> None:
        await self._request(
            "DELETE",
            f"/users/{username}/collection/folders/{record.folder_id}/releases/"
            f"{record.release_id}/instances/{record.instance_id}",
        )

    async def async_search_releases(
        self, *, query: str | None = None, barcode: str | None = None, catno: str | None = None
    ) -> list[dict[str, Any]]:
        params: dict[str, Any] = {"type": "release", "per_page": SEARCH_SIZE}
        for name, value in (("q", query), ("barcode", barcode), ("catno", catno)):
            if value:
                params[name] = value
        data = await self._get("/database/search", params)
        try:
            return [_search_result(item) for item in data["results"]]
        except (KeyError, TypeError) as err:
            raise DiscogsUnavailableError("Unusable search answer") from err


def _search_result(item: dict[str, Any]) -> dict[str, Any]:
    artist, _, title = str(item["title"]).partition(" - ")
    return {
        "release_id": item["id"],
        "artist": _clean_name(artist) if title else "",
        "title": title or artist,
        "year": item.get("year"),
        "formats": [fmt for fmt in item.get("format", [])],
        "labels": list(dict.fromkeys(item.get("label", []))),
        "catno": item.get("catno", ""),
        "country": item.get("country", ""),
        "thumb_url": item.get("thumb") or None,
    }


def _retry_after(response: aiohttp.ClientResponse) -> float:
    try:
        wait = float(response.headers.get("Retry-After", DEFAULT_RETRY_AFTER))
    except ValueError:
        wait = DEFAULT_RETRY_AFTER
    return min(max(wait, 1.0), MAX_RETRY_AFTER)


_DISAMBIGUATION = re.compile(r"\s\(\d+\)$")


def _clean_name(name: str) -> str:
    """Drop Discogs' numeric disambiguation suffix, as in "Prince (2)"."""
    return _DISAMBIGUATION.sub("", name)


def _record_from_item(item: dict[str, Any], account_id: str) -> Record:
    info = item["basic_information"]
    fields = {note["field_id"]: note.get("value") for note in item.get("notes", [])}
    return Record(
        account_id=account_id,
        instance_id=item["instance_id"],
        release_id=item["id"],
        folder_id=item.get("folder_id", 1),
        title=info["title"],
        artists=tuple(_clean_name(artist["name"]) for artist in info.get("artists", [])),
        year=info.get("year") or 0,
        labels=tuple(dict.fromkeys(label["name"] for label in info.get("labels", []))),
        genres=tuple(info.get("genres", [])),
        styles=tuple(info.get("styles", [])),
        media_condition=fields.get(FIELD_MEDIA_CONDITION) or None,
        sleeve_condition=fields.get(FIELD_SLEEVE_CONDITION) or None,
        notes=fields.get(FIELD_NOTES) or "",
        date_added=item.get("date_added", ""),
        cover_url=info.get("cover_image") or None,
        thumb_url=info.get("thumb") or None,
    )
