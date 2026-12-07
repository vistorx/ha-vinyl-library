"""Groups of Discogs genres and styles: how a Record finds its section in genre shelving.

A **Family** (shown as a group in the panel) is a named set of Discogs *styles* and *genres*.
A Record is claimed in two passes, so that precise information beats broad information:

1. the first group, by priority, that lists one of the Record's **styles**;
2. otherwise the first group, by priority, that lists **any** of the Record's **genres**.

The order Discogs lists a Record's genres in carries no meaning, so it is never used: the
priority of the groups decides. Groups are shelved in list order. One list is shared by the whole
installation; it can be a preset, or edited freely (a custom list), group by group.
"""

from __future__ import annotations

import re
from dataclasses import dataclass, field, replace
from typing import Any

from .genres import display_genre, is_shown_last
from .models import Record

CUSTOM = "custom"
GENRE_GROUPS = "genre_groups"
DISCOGS_GENRES_PRESET = "discogs_genres"
LEGACY_PRESETS = frozenset({"cross_genre", "rock_only"})  # presets of 0.2.0 and 0.2.1
MAX_FAMILIES = 30
MAX_STYLES = 80
MAX_GENRES = 15
MAX_NAME = 60
_ID = re.compile(r"^[a-z0-9_]{1,40}$")

# The fifteen genres Discogs has (https://reference.discogs.com/wiki/style-guide).
DISCOGS_GENRES = (
    "Blues", "Brass & Military", "Children's", "Classical", "Electronic",
    "Folk, World, & Country", "Funk / Soul", "Hip Hop", "Jazz", "Latin", "Non-Music", "Pop",
    "Reggae", "Rock", "Stage & Screen",
)  # fmt: skip


@dataclass(frozen=True, slots=True)
class Family:
    id: str
    name: str
    styles: frozenset[str] = frozenset()
    genres: frozenset[str] = frozenset()
    enabled: bool = True
    priority: int = 100  # lower claims first; ties are broken by shelf order
    names: dict[str, str] = field(default_factory=dict)  # preset translations, by language

    def label(self, language: str) -> str:
        return self.names.get(language.split("-")[0]) or self.name

    def as_dict(self) -> dict[str, Any]:
        return {
            "id": self.id,
            "name": self.name,
            "names": dict(self.names),
            "styles": sorted(self.styles),
            "genres": sorted(self.genres),
            "enabled": self.enabled,
            "priority": self.priority,
        }


@dataclass(frozen=True, slots=True)
class FamilyConfig:
    preset: str
    families: tuple[Family, ...]  # shelf order
    overrides: dict[str, str] = field(default_factory=dict)  # record key -> family id

    def as_dict(self) -> dict[str, Any]:
        return {
            "preset": self.preset,
            "families": [f.as_dict() for f in self.families],
            "overrides": dict(self.overrides),
        }

    def by_id(self) -> dict[str, Family]:
        return {f.id: f for f in self.families}


# ---------------------------------------------------------------- presets

_CLASSIC_STYLES = {
    "Blues Rock", "Hard Rock", "Classic Rock", "Rockabilly", "Rock & Roll", "Mod", "Beat",
    "Folk Rock", "Country Rock", "Psychedelic Rock", "Prog Rock", "Rock Opera", "Symphonic Rock",
    "Arena Rock", "Garage Rock", "Southern Rock", "Rhythm & Blues", "Avantgarde",
}  # fmt: skip
_ALTERNATIVE_STYLES = {
    "Alternative Rock", "Indie Rock", "Indie Pop", "New Wave", "Post-Punk", "Punk", "Hardcore",
    "Grunge", "Shoegaze", "Nu Metal",
}  # fmt: skip
_POP_ROCK_STYLES = {"Pop Rock", "Soft Rock", "Art Rock"}
_SOUL_STYLES = {"Soul", "Smooth Jazz", "Jazzdance", "Disco", "Gospel"}
_REGGAE_STYLES = {"Roots Reggae", "Reggae", "Reggae-Pop", "Dub", "Ska", "Rocksteady", "Calypso"}

# Which broad genre claims a Record that no style placed: lower first. Jazz ranks before Pop and
# Funk / Soul so that a Jazz record also filed under Pop stays on the jazz shelf.
_GENRE_PRIORITY = {
    "Reggae": 5, "Rock": 6, "Jazz": 7, "Funk / Soul": 9, "Pop": 10, "Classical": 11,
    "Electronic": 12, "Hip Hop": 13,
}  # fmt: skip
_OTHER_PRIORITY = 14
_OTHER_GENRES = {"Blues", "Brass & Military", "Children's", "Folk, World, & Country", "Latin"} | {
    "Non-Music",
    "Stage & Screen",
}

PRESET_NAMES = {
    GENRE_GROUPS: {
        "en": "Groups of Discogs genres and styles (recommended)",
        "fr": "Groupes de genres et styles Discogs (recommandé)",
    },
    DISCOGS_GENRES_PRESET: {
        "en": "Discogs genres only, one shelf each",
        "fr": "Genres Discogs seuls, une étagère chacun",
    },
}


def _fam(id_, en, fr, priority, styles=(), genres=()) -> Family:
    return Family(
        id_, en, frozenset(styles), frozenset(genres), True, priority, {"en": en, "fr": fr}
    )


def _genre_group(genre: str) -> Family:
    slug = re.sub(r"[^a-z0-9]+", "_", genre.casefold()).strip("_")
    priority = _GENRE_PRIORITY.get(genre, _OTHER_PRIORITY)
    return _fam(
        slug, display_genre(genre, "en"), display_genre(genre, "fr"), priority, genres={genre}
    )


def preset_config(preset: str) -> FamilyConfig:
    if preset == DISCOGS_GENRES_PRESET:
        ordered = sorted(DISCOGS_GENRES, key=lambda g: (is_shown_last(g), g.casefold()))
        return FamilyConfig(DISCOGS_GENRES_PRESET, tuple(_genre_group(g) for g in ordered))
    return FamilyConfig(
        GENRE_GROUPS,
        (
            _fam("classic", "Classic & roots rock", "Rock classique & racines", 3,
                 _CLASSIC_STYLES),
            _fam("alternative", "Alternative, indie, new wave & punk",
                 "Alternatif, indie, new wave & punk", 2, _ALTERNATIVE_STYLES),
            _fam("pop_rock", "Pop rock", "Pop rock", 4, _POP_ROCK_STYLES),
            _fam("chanson", "French chanson", "Chanson française", 1, {"Chanson"}),
            _fam("soul", "Soul & smooth jazz", "Soul & smooth jazz", 9, _SOUL_STYLES,
                 {"Funk / Soul"}),
            _fam("reggae", "Reggae, ska & dub", "Reggae, ska & dub", 5, _REGGAE_STYLES,
                 {"Reggae"}),
            _fam("rock", "Rock", "Rock", 6, genres={"Rock"}),
            _fam("jazz", "Jazz", "Jazz", 7, genres={"Jazz"}),
            _fam("pop", "Pop", "Pop", 10, genres={"Pop"}),
            _fam("classical", "Classical", "Classique", 11, genres={"Classical"}),
            _fam("electronic", "Electronic", "Électronique", 12, genres={"Electronic"}),
            _fam("hip_hop", "Hip Hop", "Hip Hop", 13, genres={"Hip Hop"}),
            _fam("other", "Other", "Autre", _OTHER_PRIORITY, genres=_OTHER_GENRES),
        ),
    )  # fmt: skip


def presets() -> list[dict[str, Any]]:
    return [{"id": pid, "names": names} for pid, names in PRESET_NAMES.items()]


def default_config() -> FamilyConfig:
    return preset_config(GENRE_GROUPS)


# ---------------------------------------------------------------- user input and storage


def _text_list(value: Any, limit: int, what: str) -> frozenset[str]:
    if not isinstance(value, list) or len(value) > limit:
        raise ValueError(f"{what}: a list of at most {limit} entries is expected")
    cleaned = {str(v).strip() for v in value if str(v).strip()}
    if any(len(v) > 80 for v in cleaned):
        raise ValueError(f"{what}: an entry is too long")
    return frozenset(cleaned)


def parse_families(raw: Any, previous: dict[str, Family] | None = None) -> tuple[Family, ...]:
    """Validate a list of groups coming from the user; raises ValueError."""
    if not isinstance(raw, list) or len(raw) > MAX_FAMILIES:
        raise ValueError(f"at most {MAX_FAMILIES} groups")
    previous = previous or {}
    families: list[Family] = []
    seen: set[str] = set()
    for item in raw:
        if not isinstance(item, dict):
            raise ValueError("a group must be an object")
        id_ = str(item.get("id", ""))
        if not _ID.match(id_) or id_ in seen:
            raise ValueError(f"invalid or duplicate group id: {id_!r}")
        seen.add(id_)
        name = str(item.get("name", "")).strip()
        if not name or len(name) > MAX_NAME:
            raise ValueError("a group needs a name of at most 60 characters")
        priority = item.get("priority", 100)
        if isinstance(priority, bool) or not isinstance(priority, int):
            raise ValueError("priority must be a whole number")
        enabled = item.get("enabled", True)
        if not isinstance(enabled, bool):
            raise ValueError("enabled must be true or false")
        before = previous.get(id_)
        # A preset keeps its translations until the user renames it.
        names = before.names if before and before.name == name else {}
        families.append(
            Family(
                id_,
                name,
                _text_list(item.get("styles", []), MAX_STYLES, "styles"),
                _text_list(item.get("genres", []), MAX_GENRES, "genres"),
                enabled,
                priority,
                dict(names),
            )
        )
    return tuple(families)


def config_from_data(data: dict[str, Any]) -> FamilyConfig:
    """Rebuild a stored configuration; anything unreadable falls back to the default.

    A preset is never frozen in storage: it is rebuilt from the code, so an update that improves
    a preset reaches everybody who uses it. Only a custom list is read back as it was saved.
    The record-by-record choices are kept whatever happens, as long as their group still exists.
    """
    try:
        preset = str(data.get("preset", CUSTOM))
        stored = dict(data.get("overrides", {}))
        if preset in LEGACY_PRESETS:
            preset = GENRE_GROUPS
        if preset in PRESET_NAMES:
            config = preset_config(preset)
        else:
            config = FamilyConfig(CUSTOM, parse_families(data["families"]))
        ids = {f.id for f in config.families}
        return replace(config, overrides={k: v for k, v in stored.items() if v in ids})
    except KeyError, TypeError, ValueError:
        return default_config()


# ---------------------------------------------------------------- classification


def classify(record: Record, config: FamilyConfig) -> Family | None:
    """The group that claims a Record: a forced one, else by style, else by genre."""
    by_id = config.by_id()
    forced = by_id.get(config.overrides.get(record.key, ""))
    if forced is not None and forced.enabled:
        return forced
    order = {f.id: i for i, f in enumerate(config.families)}
    enabled = [f for f in config.families if f.enabled]
    for matches in (
        [f for f in enabled if f.styles & set(record.styles)],
        [f for f in enabled if f.genres & set(record.genres)],
    ):
        if matches:
            return min(matches, key=lambda f: (f.priority, order[f.id]))
    return None
