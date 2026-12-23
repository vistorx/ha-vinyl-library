"""The words the backend writes into its data, one file per language (#5).

The pages of Home Assistant are translated by `translations/<code>.json`, the panel and the cards by
`frontend/src/locales`. What the shelving itself says (the *Other* shelf, *Compilations* and
*Soundtracks* with their trigrams, the names of the optional shelves) lives in `names/<code>.json`.
A Home Assistant language is matched to a file by one rule everywhere: the exact code, then its
base language (`pt-BR` finds `pt`), then English, so a word is never missing.
"""

from __future__ import annotations

import json
from dataclasses import dataclass
from pathlib import Path

DIRECTORY = Path(__file__).parent / "names"
DEFAULT = "en"
# Codes Home Assistant or a browser may use for a language we file under another code.
ALIASES = {"zh": "zh-Hans", "zh-cn": "zh-Hans", "zh-sg": "zh-Hans", "no": "nb", "nn": "nb"}
# Traditional Chinese is a written language of its own: English beats guessing.
_NOT_COVERED = {"zh-hant", "zh-tw", "zh-hk", "zh-mo"}


@dataclass(frozen=True, slots=True)
class Names:
    language: str  # the language's own name, for the lists
    other: str  # the catch-all shelf (Non-Music, no format)
    compilations: str
    compilations_trigram: str
    soundtracks: str
    soundtracks_trigram: str
    preset: str  # the name of the default set of shelves
    genres: dict[
        str, str
    ]  # Discogs genre -> the name of its shelf, when it is not the Discogs name
    shelves: dict[str, str]  # optional shelf id -> name


def _load(path: Path) -> Names:
    data = json.loads(path.read_text(encoding="utf-8"))
    return Names(
        language=data["language"],
        other=data["other"],
        compilations=data["compilations"]["name"],
        compilations_trigram=data["compilations"]["trigram"],
        soundtracks=data["soundtracks"]["name"],
        soundtracks_trigram=data["soundtracks"]["trigram"],
        preset=data["preset"],
        genres=dict(data["genres"]),
        shelves=dict(data["shelves"]),
    )


# Read once, when the module is imported (in an executor thread), never on the event loop.
_FOUND = {path.stem: _load(path) for path in sorted(DIRECTORY.glob("*.json"))}
LANGUAGES: tuple[str, ...] = (DEFAULT, *sorted(code for code in _FOUND if code != DEFAULT))
NAMES: dict[str, Names] = {code: _FOUND[code] for code in LANGUAGES}
_BY_LOWER = {code.lower(): code for code in LANGUAGES}


def resolve_language(language: str | None) -> str:
    """The language of ours that answers a Home Assistant (or browser) language."""
    if not language:
        return DEFAULT
    lowered = language.strip().replace("_", "-").lower()
    if lowered in _NOT_COVERED:
        return DEFAULT
    base = lowered.split("-")[0]
    for candidate in (lowered, ALIASES.get(lowered), base, ALIASES.get(base)):
        if candidate and candidate.lower() in _BY_LOWER:
            return _BY_LOWER[candidate.lower()]
    return DEFAULT


def for_language(language: str | None) -> Names:
    return NAMES[resolve_language(language)]
