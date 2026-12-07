import json
from pathlib import Path

TRANSLATIONS = Path(__file__).parent.parent / "custom_components" / "vinyl_library" / "translations"


def _keys(node: dict, prefix: str = "") -> set[str]:
    keys: set[str] = set()
    for name, value in node.items():
        path = f"{prefix}.{name}" if prefix else name
        keys |= _keys(value, path) if isinstance(value, dict) else {path}
    return keys


def test_french_has_exactly_the_same_strings_as_english() -> None:
    english = json.loads((TRANSLATIONS / "en.json").read_text())
    french = json.loads((TRANSLATIONS / "fr.json").read_text())

    assert _keys(french) == _keys(english)


def _strings(node: dict) -> dict[str, str]:
    out: dict[str, str] = {}

    def walk(value, path: str) -> None:
        if isinstance(value, dict):
            for name, child in value.items():
                walk(child, f"{path}.{name}" if path else name)
        else:
            out[path] = value

    walk(node, "")
    return out


def _load(language: str) -> dict[str, str]:
    return _strings(json.loads((TRANSLATIONS / f"{language}.json").read_text()))


def test_the_retired_word_family_never_reaches_a_user() -> None:
    # What the code calls a Family is a "shelf" (étagère) or an optional shelf (rayon) to people.
    for language in ("en", "fr"):
        offenders = {k: v for k, v in _load(language).items() if "famil" in v.casefold()}
        assert not offenders, offenders


def test_english_does_not_capitalise_domain_words_in_the_middle_of_a_sentence() -> None:
    import re

    mid_sentence = re.compile(r"[a-z,] (Collections?|Accounts?|Groups?|Records?|Plays?)\b")
    offenders = {k: v for k, v in _load("en").items() if mid_sentence.search(v)}
    assert not offenders, offenders


def test_french_puts_a_space_before_double_punctuation() -> None:
    import re

    bad = re.compile(r"[^\s\u00a0{][:;?!]")
    offenders = {k: v for k, v in _load("fr").items() if bad.search(v)}
    assert not offenders, offenders


def test_long_french_sentences_are_really_translated() -> None:
    english = _load("en")
    untranslated = {k: v for k, v in _load("fr").items() if len(v) > 25 and v == english[k]}
    assert not untranslated, untranslated
