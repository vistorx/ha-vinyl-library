"""How Discogs genres are shown to the user."""

from __future__ import annotations

from .names import NAMES, resolve_language

# Discogs names a few genres in a way we do not want to show.
DISPLAY_NAMES: dict[str, dict[str, str]] = {
    "Non-Music": {code: names.other for code, names in NAMES.items()},
}


def display_genre(genre: str, language: str = "en") -> str:
    names = DISPLAY_NAMES.get(genre)
    if names is None:
        return genre
    return names[resolve_language(language)]


def is_shown_last(genre: str) -> bool:
    """Catch-all genres go after the real ones on the shelf."""
    return genre in DISPLAY_NAMES


def genre_matches(genres: tuple[str, ...], wanted: str) -> bool:
    """A genre filter accepts the Discogs name or any friendly name, in any case."""
    wanted = wanted.casefold()
    for genre in genres:
        if genre.casefold() == wanted:
            return True
        if any(name.casefold() == wanted for name in DISPLAY_NAMES.get(genre, {}).values()):
            return True
    return False
