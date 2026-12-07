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
