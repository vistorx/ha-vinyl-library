"""Style families: a few coherent groups instead of one section per Discogs style.

A heavy genre that has families is cut into them. The first family (in the order listed) that
shares a style with a Record wins, so the order below is a priority and is also the shelf order.
"""

from __future__ import annotations

from dataclasses import dataclass


@dataclass(frozen=True, slots=True)
class Family:
    key: str
    styles: frozenset[str]
    names: dict[str, str]  # language -> label; "en" is the fallback


# Priority order, which is not the shelf order: chanson first (it is a style that crosses genres),
# then alternative and punk, then the classic roots, and pop rock last because it is on everything.
_CHANSON = Family(
    "chanson",
    frozenset({"Chanson"}),
    {"en": "Pop rock & French chanson", "fr": "Pop rock & chanson française"},
)
_ALTERNATIVE = Family(
    "alternative",
    frozenset(
        {
            "Alternative Rock",
            "Indie Rock",
            "Indie Pop",
            "New Wave",
            "Post-Punk",
            "Punk",
            "Ska",
            "Hardcore",
            "Grunge",
            "Shoegaze",
        }
    ),
    {
        "en": "Alternative, indie, new wave & punk",
        "fr": "Alternatif, indie, new wave & punk",
    },
)
_CLASSIC = Family(
    "classic",
    frozenset(
        {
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
    ),
    {"en": "Classic & roots rock", "fr": "Rock classique & racines"},
)
_POP_ROCK = Family(
    "pop_rock",
    frozenset({"Pop Rock", "Soft Rock", "Art Rock", "Europop", "Synth-pop"}),
    {"en": "Pop rock & French chanson", "fr": "Pop rock & chanson française"},
)

# genre -> (families in priority order, key of the family each one is shelved as, in shelf order)
FAMILIES: dict[str, tuple[tuple[Family, ...], tuple[str, ...]]] = {
    "Rock": (
        (_CHANSON, _ALTERNATIVE, _CLASSIC, _POP_ROCK),
        ("classic", "alternative", "chanson", "pop_rock"),
    ),
}


def family_of(genre: str, styles: tuple[str, ...]) -> Family | None:
    """The family of a Record inside a genre that has families; None if no style matches."""
    entry = FAMILIES.get(genre)
    if entry is None:
        return None
    wanted = set(styles)
    for family in entry[0]:
        if family.styles & wanted:
            return _shelved_as(family)
    return None


def _shelved_as(family: Family) -> Family:
    """Chanson and pop rock are one shelf: they share the label of the chanson family."""
    return _CHANSON if family.key == "pop_rock" else family


def shelf_order(genre: str, family: Family) -> int:
    order = FAMILIES[genre][1]
    return order.index(family.key if family.key in order else "chanson")


def label_of(family: Family, language: str) -> str:
    return family.names.get(language.split("-")[0], family.names["en"])
