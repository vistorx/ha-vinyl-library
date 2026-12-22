"""How an artist is filed: the sort name, and the trigram that goes on the shelf and the sleeve.

The rules are the ones of a record shop: a leading article is ignored, a person goes under the
family name (the last word, particles stay with the given names), a group under its name as it is
written. The trigram is the first three letters or digits of that sort name.
"""

from __future__ import annotations

import re
import unicodedata
from functools import lru_cache

# Followed by a space. "A-ha", "Lemon Jelly" and "Theatre of Tragedy" are not touched.
ARTICLES = ("the", "a", "an", "les", "le", "la", "los", "las", "el", "die", "der", "das")
ELIDED = ("l'", "l\u2019")
SUFFIXES = {"jr", "sr", "ii", "iii", "iv"}

_SPECIAL = {"ø": "o", "Ø": "O", "æ": "ae", "Æ": "AE", "œ": "oe", "Œ": "OE", "ß": "ss", "đ": "d"}


def strip_article(name: str) -> str:
    """'The Beatles' -> 'Beatles'; 'L'Impératrice' -> 'Impératrice'."""
    text = name.strip()
    lowered = text.casefold()
    for elided in ELIDED:
        if lowered.startswith(elided) and len(text) > len(elided):
            return text[len(elided) :].strip()
    first, _, rest = text.partition(" ")
    if rest.strip() and first.casefold() in ARTICLES:
        return rest.strip()
    return text


# A collection files the same few names again and again (every album of one artist): the answers
# below only depend on the text, so they are worked out once.
@lru_cache(maxsize=8192)
def sort_name(name: str, *, person: bool) -> str:
    """The name to file under: 'Davis, Miles' for a person, the written name for a group."""
    text = strip_article(name)
    if not person:
        return text
    words = text.split()
    while len(words) > 1 and words[-1].strip(".").casefold() in SUFFIXES:
        words.pop()
    if len(words) < 2:
        return " ".join(words)
    return f"{words[-1]}, {' '.join(words[:-1])}"


@lru_cache(maxsize=8192)
def trigram(filed: str) -> str:
    """The first three letters or digits, upper case, without accents."""
    text = "".join(_SPECIAL.get(c, c) for c in filed)
    folded = unicodedata.normalize("NFKD", text)
    letters = re.sub(
        r"[^0-9A-Za-z]", "", "".join(c for c in folded if not unicodedata.combining(c))
    )
    return letters[:3].upper()
