"""Families: a few named groups of Discogs styles, to shelve across genres.

A Family says "these styles belong together on the shelf" (for example every Chanson, whatever
the genre Discogs filed it under). The first enabled Family, by priority, that shares a style with
a Record claims it. Families are shelved in list order. One list is shared by the whole
installation, and it can be replaced by a preset, edited, or switched off family by family.
"""

from __future__ import annotations

import re
from dataclasses import dataclass, field, replace
from typing import Any

from .models import Record

CUSTOM = "custom"
MAX_FAMILIES = 20
MAX_STYLES = 80
MAX_GENRES = 10
MAX_NAME = 60
_ID = re.compile(r"^[a-z0-9_]{1,40}$")


@dataclass(frozen=True, slots=True)
class Family:
    id: str
    name: str
    styles: frozenset[str]
    genres: frozenset[str] = frozenset()  # empty: any genre
    enabled: bool = True
    priority: int = 100  # lower wins; ties are broken by shelf order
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
    heavy_only: bool  # True: families only cut a genre that is over 30 % of the library
    families: tuple[Family, ...]  # shelf order
    overrides: dict[str, str] = field(default_factory=dict)  # record key -> family id

    def as_dict(self) -> dict[str, Any]:
        return {
            "preset": self.preset,
            "heavy_only": self.heavy_only,
            "families": [f.as_dict() for f in self.families],
            "overrides": dict(self.overrides),
        }

    def by_id(self) -> dict[str, Family]:
        return {f.id: f for f in self.families}


def _fam(id_: str, en: str, fr: str, styles: set[str], priority: int, genres=()) -> Family:
    return Family(
        id_, en, frozenset(styles), frozenset(genres), True, priority, {"en": en, "fr": fr}
    )


_CLASSIC_STYLES = {
    "Blues Rock",
    "Hard Rock",
    "Classic Rock",
    "Rockabilly",
    "Rock & Roll",
    "Mod",
    "Beat",
    "Folk Rock",
    "Country Rock",
    "Psychedelic Rock",
    "Prog Rock",
    "Rock Opera",
    "Symphonic Rock",
    "Arena Rock",
    "Garage Rock",
    "Southern Rock",
    "Rhythm & Blues",
    "Avantgarde",
}
_ALTERNATIVE_BASE = {
    "Alternative Rock", "Indie Rock", "Indie Pop", "New Wave", "Post-Punk", "Punk",
    "Hardcore", "Grunge", "Shoegaze",
}  # fmt: skip
# Ska is reggae's cousin on the shelf; it only sat with punk in the 0.1.3 "rock only" behaviour.
_ALTERNATIVE_STYLES = _ALTERNATIVE_BASE | {"Nu Metal"}
_ALTERNATIVE_STYLES_0_1_3 = _ALTERNATIVE_BASE | {"Ska"}
_SOUL_STYLES = {"Soul", "Smooth Jazz", "Jazzdance", "Disco", "Gospel"}
_REGGAE_STYLES = {"Roots Reggae", "Reggae", "Reggae-Pop", "Dub", "Ska", "Rocksteady", "Calypso"}

CROSS_GENRE = "cross_genre"
ROCK_ONLY = "rock_only"

_PRESET_NAMES = {
    CROSS_GENRE: {
        "en": "Families across genres (recommended)",
        "fr": "Familles transversales (recommandé)",
    },
    ROCK_ONLY: {
        "en": "Rock only, when rock is a big genre (previous behaviour)",
        "fr": "Rock seulement, quand le rock est un gros genre (comportement précédent)",
    },
}


def preset_config(preset: str) -> FamilyConfig:
    if preset == ROCK_ONLY:
        # The 0.1.3 behaviour: only a heavy Rock genre is cut, chanson staying with pop rock.
        rock = ("Rock",)
        pop_en, pop_fr = "Pop rock & French chanson", "Pop rock & chanson française"
        return FamilyConfig(
            ROCK_ONLY,
            True,
            (
                _fam("classic", "Classic & roots rock", "Rock classique & racines",
                     _CLASSIC_STYLES, 3, rock),
                _fam("alternative", "Alternative, indie, new wave & punk",
                     "Alternatif, indie, new wave & punk", _ALTERNATIVE_STYLES_0_1_3, 2, rock),
                _fam("chanson", pop_en, pop_fr, {"Chanson"}, 1, rock),
                _fam("pop_rock", pop_en, pop_fr,
                     {"Pop Rock", "Soft Rock", "Art Rock", "Europop", "Synth-pop"}, 4, rock),
            ),
        )  # fmt: skip
    return FamilyConfig(
        CROSS_GENRE,
        False,
        (
            _fam("classic", "Classic & roots rock", "Rock classique & racines", _CLASSIC_STYLES, 3),
            _fam("alternative", "Alternative, indie, new wave & punk",
                 "Alternatif, indie, new wave & punk", _ALTERNATIVE_STYLES, 2),
            _fam("pop_rock", "Pop rock", "Pop rock", {"Pop Rock", "Soft Rock", "Art Rock"}, 4),
            _fam("chanson", "French chanson", "Chanson française", {"Chanson"}, 1),
            _fam("soul", "Soul & smooth jazz", "Soul & smooth jazz", _SOUL_STYLES, 5),
            _fam("reggae", "Reggae, ska & dub", "Reggae, ska & dub", _REGGAE_STYLES, 5),
        ),
    )  # fmt: skip


def presets() -> list[dict[str, Any]]:
    return [{"id": pid, "names": names} for pid, names in _PRESET_NAMES.items()]


def default_config() -> FamilyConfig:
    return preset_config(CROSS_GENRE)


def _text_list(value: Any, limit: int, what: str) -> frozenset[str]:
    if not isinstance(value, list) or len(value) > limit:
        raise ValueError(f"{what}: a list of at most {limit} entries is expected")
    cleaned = {str(v).strip() for v in value if str(v).strip()}
    if any(len(v) > 80 for v in cleaned):
        raise ValueError(f"{what}: an entry is too long")
    return frozenset(cleaned)


def parse_families(raw: Any, previous: dict[str, Family] | None = None) -> tuple[Family, ...]:
    """Validate a list of families coming from the user; raises ValueError."""
    if not isinstance(raw, list) or len(raw) > MAX_FAMILIES:
        raise ValueError(f"at most {MAX_FAMILIES} families")
    previous = previous or {}
    families: list[Family] = []
    seen: set[str] = set()
    for item in raw:
        if not isinstance(item, dict):
            raise ValueError("a family must be an object")
        id_ = str(item.get("id", ""))
        if not _ID.match(id_) or id_ in seen:
            raise ValueError(f"invalid or duplicate family id: {id_!r}")
        seen.add(id_)
        name = str(item.get("name", "")).strip()
        if not name or len(name) > MAX_NAME:
            raise ValueError("a family needs a name of at most 60 characters")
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
    """
    try:
        preset = str(data.get("preset", CUSTOM))
        if preset in _PRESET_NAMES:
            ids = {f.id for f in preset_config(preset).families}
            overrides = {k: v for k, v in dict(data.get("overrides", {})).items() if v in ids}
            return replace(preset_config(preset), overrides=overrides)
        families = parse_families(data["families"])
        known = {f.id: f for f in preset_config(data.get("preset", CROSS_GENRE)).families}
        families = tuple(
            replace(f, names=known[f.id].names)
            if f.id in known and known[f.id].name == f.name
            else f
            for f in families
        )
        ids = {f.id for f in families}
        overrides = {k: v for k, v in dict(data.get("overrides", {})).items() if v in ids}
        return FamilyConfig(str(data["preset"]), bool(data["heavy_only"]), families, overrides)
    except KeyError, TypeError, ValueError:
        return default_config()


def classify(record: Record, config: FamilyConfig) -> Family | None:
    """The Family that claims a Record: a forced one, else the best match among enabled ones."""
    by_id = config.by_id()
    forced = by_id.get(config.overrides.get(record.key, ""))
    if forced is not None and forced.enabled:
        return forced
    genre = record.genres[0] if record.genres else ""
    wanted = set(record.styles)
    order = {f.id: i for i, f in enumerate(config.families)}
    candidates = [
        f
        for f in config.families
        if f.enabled and f.styles & wanted and (not f.genres or genre in f.genres)
    ]
    if not candidates:
        return None
    return min(candidates, key=lambda f: (f.priority, order[f.id]))
