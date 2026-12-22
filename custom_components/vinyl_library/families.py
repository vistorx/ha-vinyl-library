"""Shelves for genre shelving: the Discogs genres, plus optional shelves you switch on.

Out of the box every Record goes to one of the Discogs genres, nothing to set. On top of that there
are optional shelves ("rayons": French chanson, metal, jazz by period, ...), each an on/off switch.
Both are *Families*: a named set of Discogs styles and genres.

A Record is claimed in two steps, precise before broad:

1. the first switched-on shelf, by priority, that lists one of the Record's **styles**;
2. otherwise the shelf of its **genre**: the genre its styles point to (see `taxonomy`), or, when
   no style says, the best-ranked of the genres Discogs lists. The order Discogs lists genres in
   carries no meaning and is never used.

An advanced user can replace everything by a custom list. A record can also be put on a shelf by
hand, whatever the rules say.
"""

from __future__ import annotations

import re
from collections.abc import Callable
from dataclasses import dataclass, field, replace
from typing import Any

from .models import Record
from .taxonomy import primary_genre

CUSTOM = "custom"
GENRE_GROUPS = "genre_groups"
LEGACY_PRESETS = frozenset({"cross_genre", "rock_only", "discogs_genres"})  # earlier versions
MAX_FAMILIES = 40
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
    optional: bool = False  # an optional shelf is off until switched on

    def label(self, language: str) -> str:
        return self.names.get(language.split("-")[0]) or self.name

    def as_dict(self, enabled: bool | None = None) -> dict[str, Any]:
        return {
            "id": self.id,
            "name": self.name,
            "names": dict(self.names),
            "styles": sorted(self.styles),
            "genres": sorted(self.genres),
            "enabled": self.enabled if enabled is None else enabled,
            "priority": self.priority,
            "optional": self.optional,
        }


@dataclass(frozen=True, slots=True)
class FamilyConfig:
    preset: str
    families: tuple[Family, ...]  # shelf order
    overrides: dict[str, str] = field(default_factory=dict)  # record key -> family id
    toggles: dict[str, bool] = field(default_factory=dict)  # optional family id -> switched on

    def is_on(self, family: Family) -> bool:
        return self.toggles.get(family.id, family.enabled)

    def as_dict(self) -> dict[str, Any]:
        return {
            "preset": self.preset,
            "families": [f.as_dict(self.is_on(f)) for f in self.families],
            "overrides": dict(self.overrides),
            "toggles": dict(self.toggles),
        }

    def to_storage(self) -> dict[str, Any]:
        """A preset is rebuilt from the code, so only a custom list needs its families saved."""
        data = {
            "preset": self.preset,
            "overrides": dict(self.overrides),
            "toggles": dict(self.toggles),
        }
        data["families"] = (
            [f.as_dict(self.is_on(f)) for f in self.families] if self.preset == CUSTOM else []
        )
        return data

    def by_id(self) -> dict[str, Family]:
        return {f.id: f for f in self.families}


# ---------------------------------------------------------------- the shelves

# Which broad genre claims a Record when no style says: lower first.
_GENRE_RANK = {
    "Reggae": 1, "Rock": 2, "Jazz": 3, "Funk / Soul": 4, "Pop": 5, "Classical": 6,
    "Electronic": 7, "Hip Hop": 8,
}  # fmt: skip
_GENRE_FR = {"Classical": "Classique", "Electronic": "Électronique"}
_OTHER_GENRES = ("Non-Music", "Children's", "Brass & Military")

# (shelf of genre, id, English name, French name, priority, styles). Optional shelves, in the
# order they sit on the shelf: next to their genre. Priority: the more specific, the lower.
_RAYONS: tuple[tuple[str, str, str, str, int, set[str]], ...] = (
    ("Blues", "blues", "Traditional blues", "Blues traditionnel", 17,
     {"Delta Blues", "Country Blues", "Electric Blues", "Chicago Blues", "Texas Blues"}),
    ("Electronic", "dance", "House, techno & dance", "House, techno & dance", 10,
     {"House", "Techno", "Electro House", "Progressive House", "Trance", "Deep House",
      "Tech House", "Jungle", "Drum n Bass", "Breakbeat", "New Beat"}),
    ("Electronic", "ambient", "Ambient & experimental", "Ambient & expérimental", 11,
     {"Ambient", "Drone", "Experimental", "Noise", "IDM", "Abstract", "Chiptune"}),
    ("Folk, World, & Country", "world", "Africa & world", "Afrique & monde", 18,
     {"Afrobeat", "African", "Highlife", "Raï", "Soukous"}),
    ("Funk / Soul", "soul", "Soul & smooth jazz", "Soul & smooth jazz", 6,
     {"Soul", "Smooth Jazz", "Jazzdance", "Gospel"}),
    ("Funk / Soul", "funk_disco", "Funk & disco", "Funk & disco", 7,
     {"Funk", "Disco", "Boogie", "P.Funk"}),
    ("Jazz", "jazz_swing", "Jazz: swing & classic", "Jazz swing & classique", 12,
     {"Swing", "Big Band", "Dixieland", "Ragtime"}),
    ("Jazz", "jazz_bop", "Jazz: bop, hard bop & post bop", "Jazz bop, hard bop & post bop", 14,
     {"Bop", "Hard Bop", "Post Bop", "Cool Jazz", "Modal"}),
    ("Jazz", "jazz_fusion", "Jazz: fusion & jazz-rock", "Jazz fusion & jazz-rock", 15,
     {"Fusion", "Jazz-Rock", "Jazz-Funk", "Contemporary Jazz"}),
    ("Jazz", "jazz_free", "Jazz: free & improvisation", "Free jazz & improvisation", 13,
     {"Free Jazz", "Free Improvisation", "Avant-garde Jazz"}),
    ("Jazz", "jazz_latin", "Jazz: latin & bossa", "Jazz latin & bossa", 16,
     {"Latin Jazz", "Bossa Nova", "Afro-Cuban Jazz"}),
    ("Pop", "chanson", "French chanson", "Chanson française", 1, {"Chanson"}),
    ("Reggae", "reggae", "Reggae, ska & dub", "Reggae, ska & dub", 5,
     {"Roots Reggae", "Reggae", "Reggae-Pop", "Dub", "Ska", "Rocksteady", "Calypso"}),
    ("Rock", "metal", "Metal", "Metal", 2,
     {"Heavy Metal", "Black Metal", "Death Metal", "Doom Metal", "Funk Metal", "Nu Metal",
      "Speed Metal", "Viking Metal", "Thrash", "Grindcore", "Metalcore", "Power Metal",
      "Progressive Metal", "Sludge Metal"}),
    ("Rock", "alternative", "Alternative, indie, new wave & punk",
     "Alternatif, indie, new wave & punk", 3,
     {"Alternative Rock", "Indie Rock", "Indie Pop", "New Wave", "Post-Punk", "Punk", "Hardcore",
      "Grunge", "Shoegaze"}),
    ("Rock", "classic", "Blues, folk, hard & prog rock", "Rock blues, folk, hard, psyché & prog", 4,
     {"Blues Rock", "Hard Rock", "Classic Rock", "Rockabilly", "Rock & Roll", "Mod", "Beat",
      "Folk Rock", "Country Rock", "Psychedelic Rock", "Prog Rock", "Rock Opera",
      "Symphonic Rock", "Arena Rock", "Garage Rock", "Southern Rock", "Rhythm & Blues",
      "Avantgarde"}),
    ("Rock", "pop_rock", "Pop rock", "Pop rock", 5, {"Pop Rock", "Soft Rock", "Art Rock"}),
    ("Stage & Screen", "screen", "Soundtracks & video games", "Bandes originales & jeux vidéo", 9,
     {"Soundtrack", "Score", "Musical", "Theme", "Anison", "Video Game Music"}),
    ("Non-Music", "spoken", "Comedy & spoken word", "Humour & parlé", 8,
     {"Comedy", "Spoken Word", "Audiobook", "Dialogue", "Monolog", "Interview"}),
)  # fmt: skip

PRESET_NAMES = {
    GENRE_GROUPS: {
        "en": "Discogs genres, with optional shelves",
        "fr": "Genres Discogs, avec rayons en option",
    },
}


def _slug(genre: str) -> str:
    return "genre_" + re.sub(r"[^a-z0-9]+", "_", genre.casefold()).strip("_")


def _genre_family(genre: str, genres: tuple[str, ...]) -> Family:
    other = genre == "Non-Music"
    en = "Other" if other else genre
    fr = "Autre" if other else _GENRE_FR.get(genre, genre)
    return Family(
        "genre_other" if other else _slug(genre),
        en,
        frozenset(),
        frozenset(genres),
        True,
        100 + _GENRE_RANK.get(genre, 20),
        {"en": en, "fr": fr},
    )


def preset_config(preset: str = GENRE_GROUPS) -> FamilyConfig:
    by_genre: dict[str, list[Family]] = {}
    for home, id_, en, fr, priority, styles in _RAYONS:
        by_genre.setdefault(home, []).append(
            Family(
                id_, en, frozenset(styles), frozenset(), False, priority, {"en": en, "fr": fr}, True
            )
        )
    # One shelf per Discogs genre, alphabetical; the catch-all "Other" (Non-Music, Children's,
    # Brass & Military) goes last. Optional shelves come right before their genre.
    real = [g for g in DISCOGS_GENRES if g not in _OTHER_GENRES]
    ordered = sorted(real, key=lambda g: g.casefold())
    families: list[Family] = []
    for genre in ordered:
        families += by_genre.pop(genre, [])
        families.append(_genre_family(genre, (genre,)))
    families += by_genre.pop("Non-Music", [])
    families.append(_genre_family("Non-Music", _OTHER_GENRES))
    assert not by_genre, by_genre
    return FamilyConfig(GENRE_GROUPS, tuple(families))


def presets() -> list[dict[str, Any]]:
    return [{"id": pid, "names": names} for pid, names in PRESET_NAMES.items()]


def default_config() -> FamilyConfig:
    return preset_config()


# ---------------------------------------------------------------- user input and storage


def _text_list(value: Any, limit: int, what: str) -> frozenset[str]:
    if not isinstance(value, list) or len(value) > limit:
        raise ValueError(f"{what}: a list of at most {limit} entries is expected")
    cleaned = {str(v).strip() for v in value if str(v).strip()}
    if any(len(v) > 80 for v in cleaned):
        raise ValueError(f"{what}: an entry is too long")
    return frozenset(cleaned)


def parse_families(raw: Any, previous: dict[str, Family] | None = None) -> tuple[Family, ...]:
    """Validate a list of shelves coming from the user; raises ValueError."""
    if not isinstance(raw, list) or len(raw) > MAX_FAMILIES:
        raise ValueError(f"at most {MAX_FAMILIES} shelves")
    previous = previous or {}
    families: list[Family] = []
    seen: set[str] = set()
    for item in raw:
        if not isinstance(item, dict):
            raise ValueError("a shelf must be an object")
        id_ = str(item.get("id", ""))
        if not _ID.match(id_) or id_ in seen:
            raise ValueError(f"invalid or duplicate shelf id: {id_!r}")
        seen.add(id_)
        name = str(item.get("name", "")).strip()
        if not name or len(name) > MAX_NAME:
            raise ValueError("a shelf needs a name of at most 60 characters")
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

    A preset is never frozen in storage: it is rebuilt from the code, so an update that adds or
    improves a shelf reaches everybody. Only a custom list is read back as it was saved. The
    switches and the record-by-record choices are kept as long as their shelf still exists.
    """
    try:
        preset = str(data.get("preset", CUSTOM))
        if preset in LEGACY_PRESETS:
            preset = GENRE_GROUPS
        if preset == CUSTOM:
            config = FamilyConfig(CUSTOM, parse_families(data["families"]))
        else:
            config = preset_config()
        ids = {f.id for f in config.families}
        optional = {f.id for f in config.families if f.optional}
        stored = dict(data.get("overrides", {}))
        toggles = {k: bool(v) for k, v in dict(data.get("toggles", {})).items() if k in optional}
        return replace(
            config,
            overrides={k: v for k, v in stored.items() if v in ids},
            toggles=toggles if preset != CUSTOM else {},
        )
    except KeyError, TypeError, ValueError:
        return default_config()


# ---------------------------------------------------------------- classification


def classifier(config: FamilyConfig) -> Callable[[Record], Family | None]:
    """`classify` for one configuration, with what does not depend on the Record worked out once.

    Use it to classify many Records: the lookups are built a single time, not once per Record.
    """
    by_id = config.by_id()
    order = {f.id: i for i, f in enumerate(config.families)}
    on = [f for f in config.families if config.is_on(f)]

    def classify_one(record: Record) -> Family | None:
        forced = by_id.get(config.overrides.get(record.key, ""))
        if forced is not None:
            return forced  # a choice made for one record is always honoured
        styles = set(record.styles)
        by_style = [f for f in on if f.styles & styles]
        if by_style:
            return min(by_style, key=lambda f: (f.priority, order[f.id]))
        primary = primary_genre(record.styles, record.genres)
        for wanted in ({primary} if primary else set(), set(record.genres)):
            by_genre = [f for f in on if f.genres & wanted]
            if by_genre:
                return min(by_genre, key=lambda f: (f.priority, order[f.id]))
        return None

    return classify_one


def classify(record: Record, config: FamilyConfig) -> Family | None:
    """The shelf that claims a Record: a chosen one, else by style, else by genre."""
    return classifier(config)(record)
