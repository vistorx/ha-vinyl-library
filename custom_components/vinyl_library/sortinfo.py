"""What the sorting knows: who is a person, who composed a record, and the corrections made by hand.

Persons and composers come from Discogs, one request each, kept for good. The corrections are the
user's and live next to them. Everything here is saved by the integration itself.
"""

from __future__ import annotations

import unicodedata
from dataclasses import dataclass
from functools import lru_cache
from typing import Any

from homeassistant.core import HomeAssistant
from homeassistant.helpers.storage import Store

from .const import DOMAIN
from .models import Record
from .sortname import sort_name, strip_article, trigram

STORAGE_VERSION = 1
VARIOUS_ID = 194  # the Discogs artist "Various"
KIND_PERSON = "person"
KIND_GROUP = "group"
KIND_UNKNOWN = "unknown"
TIER_ARTIST, TIER_COMPILATION, TIER_SOUNDTRACK = 0, 1, 2

_TIER_NAMES = {
    "en": {TIER_COMPILATION: "Compilations / Various artists", TIER_SOUNDTRACK: "Soundtracks"},
    "fr": {
        TIER_COMPILATION: "Compilations / Divers artistes",
        TIER_SOUNDTRACK: "Bandes originales",
    },
}
_TIER_TRIGRAMS = {
    "en": {TIER_COMPILATION: "VAR", TIER_SOUNDTRACK: "OST"},
    "fr": {TIER_COMPILATION: "DIV", TIER_SOUNDTRACK: "BOF"},
}


@lru_cache(maxsize=16384)
def fold(text: str) -> str:
    """Case and accents ignored, for comparing."""
    plain = unicodedata.normalize("NFKD", text.casefold())
    return "".join(c for c in plain if not unicodedata.combining(c))


class SortInfo:
    """Saved knowledge about artists and composers, and the user's corrections."""

    def __init__(self, hass: HomeAssistant | None) -> None:
        self._store: Store[dict[str, Any]] | None = (
            Store(hass, STORAGE_VERSION, f"{DOMAIN}.sorting") if hass is not None else None
        )
        self.kinds: dict[str, str] = {}
        self.composers: dict[str, str] = {}
        self.overrides: dict[str, dict[str, str]] = {}

    async def async_load(self) -> None:
        if self._store is None:
            return
        data = await self._store.async_load() or {}
        self.kinds = dict(data.get("kinds", {}))
        self.composers = dict(data.get("composers", {}))
        self.overrides = {k: dict(v) for k, v in data.get("overrides", {}).items()}

    def _save(self) -> None:
        if self._store is not None:
            self._store.async_delay_save(self._as_data, 1)

    def _as_data(self) -> dict[str, Any]:
        return {"kinds": self.kinds, "composers": self.composers, "overrides": self.overrides}

    def set_kind(self, artist_id: int | str, kind: str) -> None:
        self.kinds[str(artist_id)] = kind
        self._save()

    def set_composer(self, release_id: int | str, name: str) -> None:
        self.composers[str(release_id)] = name
        self._save()

    def set_override(
        self, key: str, *, name: str | None = None, letters: str | None = None
    ) -> None:
        entry = {k: v for k, v in (("name", name), ("trigram", letters)) if v}
        if entry:
            self.overrides[key] = entry
        else:
            self.overrides.pop(key, None)
        self._save()

    def clear_override(self, key: str) -> None:
        if self.overrides.pop(key, None) is not None:
            self._save()


@dataclass(frozen=True, slots=True)
class Place:
    """Where a Record is filed: its tier, trigram and sort name, and what a correction targets."""

    tier: int
    trigram: str
    name: str
    key: str  # what a correction applies to; empty when it cannot be corrected
    subject: str  # the artist (or composer) as written
    overridden: bool = False


class Sorter:
    """Puts Records in order the way a record shop does (see sortname.py)."""

    def __init__(self, info: SortInfo, language: str = "en") -> None:
        self._info = info
        self._lang = "fr" if language.lower().startswith("fr") else "en"
        self._places: dict[str, Place] = {}

    def forget(self) -> None:
        """Drop the places worked out so far (a correction or a new answer changes them)."""
        self._places.clear()

    def tier_name(self, tier: int) -> str:
        return _TIER_NAMES[self._lang][tier]

    @staticmethod
    def _tier(record: Record) -> int:
        if any(style.casefold() == "soundtrack" for style in record.styles):
            return TIER_SOUNDTRACK
        # Discogs also tags "Compilation" the anthologies and posthumous albums of one artist,
        # who stay under his name: only the records by "Various" are compilations.
        if record.artist_ids[:1] == (VARIOUS_ID,):
            return TIER_COMPILATION
        return TIER_ARTIST

    def place(self, record: Record) -> Place:
        if record.key in self._places:
            return self._places[record.key]
        tier = self._tier(record)
        if tier != TIER_ARTIST:
            title = strip_article(record.title)
            place = Place(tier, _TIER_TRIGRAMS[self._lang][tier], title, "", record.artist)
        else:
            place = self._artist_place(record)
        self._places[record.key] = place
        return place

    def _artist_place(self, record: Record) -> Place:
        composer = ""
        if any(g.casefold() == "classical" for g in record.genres):
            composer = self._info.composers.get(str(record.release_id), "")
        if composer:
            written, person, key = composer, True, f"composer:{fold(composer)}"
        else:
            written = record.artists[0] if record.artists else ""
            first = record.artist_ids[0] if record.artist_ids else None
            person = first is not None and self._info.kinds.get(str(first)) == KIND_PERSON
            key = f"artist:{first}" if first is not None else f"name:{fold(written)}"
        override = self._info.overrides.get(key, {})
        name = override.get("name") or sort_name(written, person=person)
        letters = override.get("trigram", "").upper() or trigram(name)
        return Place(TIER_ARTIST, letters, name, key, written, bool(override))

    def order(self, record: Record) -> tuple:
        place = self.place(record)
        return (
            place.tier,
            place.trigram == "",
            place.trigram,
            fold(place.name),
            record.year,
            fold(record.title),
        )

    def label(self, record: Record) -> str:
        """The artist-mode shelf: a letter, 0–9, or the tier's own shelf."""
        place = self.place(record)
        if place.tier != TIER_ARTIST:
            return self.tier_name(place.tier)
        first = place.trigram[:1]
        if first.isdigit():
            return "0–9"
        return first if first.isalpha() else "#"
