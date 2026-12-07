"""Normalised data held by the integration."""

from __future__ import annotations

from dataclasses import dataclass


@dataclass(frozen=True, slots=True)
class DiscogsIdentity:
    """The Discogs user a token belongs to."""

    user_id: int
    username: str


@dataclass(frozen=True, slots=True)
class Record:
    """One physical copy of a Release owned by an Account."""

    instance_id: int
    release_id: int
    title: str
    artists: tuple[str, ...]
