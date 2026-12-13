"""Normalised data held by the integration."""

from __future__ import annotations

from dataclasses import dataclass
from typing import Any

# Discogs' own Goldmine grades, exactly as its collection custom fields offer them.
MEDIA_GRADES = (
    "Mint (M)",
    "Near Mint (NM or M-)",
    "Very Good Plus (VG+)",
    "Very Good (VG)",
    "Good Plus (G+)",
    "Good (G)",
    "Fair (F)",
    "Poor (P)",
)
SLEEVE_GRADES = ("Generic", "No Cover", *MEDIA_GRADES)

# Ids of the three default collection custom fields every Discogs account has.
FIELD_MEDIA_CONDITION = 1
FIELD_SLEEVE_CONDITION = 2
FIELD_NOTES = 3


@dataclass(frozen=True, slots=True)
class DiscogsIdentity:
    """The Discogs user a token belongs to."""

    user_id: int
    username: str


@dataclass(frozen=True, slots=True)
class Record:
    """One physical copy of a Release owned by an Account."""

    account_id: str
    instance_id: int
    release_id: int
    folder_id: int
    title: str
    artists: tuple[str, ...]
    year: int
    labels: tuple[str, ...]
    genres: tuple[str, ...]
    styles: tuple[str, ...]
    media_condition: str | None
    sleeve_condition: str | None
    notes: str
    date_added: str
    cover_url: str | None
    thumb_url: str | None
    artist_ids: tuple[int, ...] = ()
    formats: tuple[str, ...] = ()  # the format names and descriptions: Vinyl, LP, Compilation...
    format_names: tuple[str, ...] = ()  # the format names alone: Vinyl, CD, Cassette...

    @property
    def key(self) -> str:
        return f"{self.account_id}:{self.instance_id}"

    @property
    def artist(self) -> str:
        return ", ".join(self.artists)

    def as_dict(self) -> dict[str, Any]:
        return {
            "key": self.key,
            "account_id": self.account_id,
            "instance_id": self.instance_id,
            "release_id": self.release_id,
            "title": self.title,
            "artist": self.artist,
            "artists": list(self.artists),
            "year": self.year,
            "labels": list(self.labels),
            "genres": list(self.genres),
            "styles": list(self.styles),
            "media_condition": self.media_condition,
            "sleeve_condition": self.sleeve_condition,
            "notes": self.notes,
            "date_added": self.date_added,
            "cover_url": self.cover_url,
            "thumb_url": self.thumb_url,
            "formats": list(self.format_names),
        }
