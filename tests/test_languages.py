"""Languages: every one is a set of files, complete, and found by the same rules everywhere (#5)."""

import json
import re
from pathlib import Path

import pytest

from custom_components.vinyl_library import families, genres, names, shelving, sortinfo
from custom_components.vinyl_library.models import Record

ROOT = Path(__file__).parent.parent
COMPONENT = ROOT / "custom_components" / "vinyl_library"
TRANSLATIONS = COMPONENT / "translations"
FRONTEND = ROOT / "frontend" / "src" / "locales"
LANGUAGES = names.LANGUAGES


def _leaves(node: dict, prefix: str = "") -> dict[str, str]:
    out: dict[str, str] = {}
    for key, value in node.items():
        path = f"{prefix}.{key}" if prefix else key
        if isinstance(value, dict):
            out.update(_leaves(value, path))
        else:
            out[path] = value
    return out


def test_english_and_french_are_there_and_english_is_first() -> None:
    assert LANGUAGES[0] == "en" and "fr" in LANGUAGES
    assert list(LANGUAGES[1:]) == sorted(LANGUAGES[1:])


# ---- which language a Home Assistant language is


@pytest.mark.parametrize(
    ("asked", "found"),
    [
        ("en", "en"),
        ("fr", "fr"),
        ("fr-FR", "fr"),
        ("FR", "fr"),
        ("fr_CA", "fr"),
        (None, "en"),
        ("", "en"),
        ("tlh", "en"),  # nobody translated it: English, never a missing word
        ("en-GB", "en"),
    ],
)
def test_a_language_is_found_by_its_code_then_its_base_language_then_english(asked, found) -> None:
    assert names.resolve_language(asked) == found


@pytest.mark.parametrize(
    ("asked", "found"),
    [("pt-BR", "pt"), ("zh-CN", "zh-Hans"), ("zh-Hans", "zh-Hans"), ("no", "nb"), ("nn", "nb")],
)
def test_regional_and_legacy_codes_reach_the_language_that_covers_them(asked, found) -> None:
    if found in LANGUAGES:  # only once that language exists
        assert names.resolve_language(asked) == found


# ---- the words the backend writes into the data


@pytest.mark.parametrize("language", LANGUAGES)
def test_every_language_has_the_same_names_as_english(language) -> None:
    mine, english = names.NAMES[language], names.NAMES["en"]
    assert mine.language and mine.other and mine.preset
    assert mine.compilations and mine.soundtracks
    assert set(mine.shelves) == set(english.shelves) == {r[1] for r in families._RAYONS}
    assert all(mine.shelves.values())
    assert set(mine.genres) <= set(families.DISCOGS_GENRES)  # only Discogs genres are renamed


@pytest.mark.parametrize("language", LANGUAGES)
def test_the_trigrams_of_the_two_last_shelves_are_three_letters_or_digits(language) -> None:
    mine = names.NAMES[language]
    for trigram in (mine.compilations_trigram, mine.soundtracks_trigram):
        assert re.fullmatch(r"[A-Z0-9]{3}", trigram), trigram
    assert mine.compilations_trigram != mine.soundtracks_trigram


@pytest.mark.parametrize("language", [code for code in LANGUAGES if code != "en"])
def test_a_translated_shelf_is_not_left_in_english(language) -> None:
    mine, english = names.NAMES[language], names.NAMES["en"]
    same = [k for k, v in mine.shelves.items() if v == english.shelves[k]]
    # a few are international words (Metal, Soul...); most are not
    assert len(same) <= 6, same
    assert mine.preset != english.preset


@pytest.mark.parametrize("language", LANGUAGES)
def test_the_files_of_a_language_are_valid_json_with_only_known_keys(language) -> None:
    data = json.loads((COMPONENT / "names" / f"{language}.json").read_text(encoding="utf-8"))
    assert set(data) == {
        "language", "other", "compilations", "soundtracks", "preset", "genres", "shelves",
    }  # fmt: skip
    assert set(data["compilations"]) == set(data["soundtracks"]) == {"name", "trigram"}


# ---- one set of files per layer, for the same languages


def test_the_three_layers_cover_exactly_the_same_languages() -> None:
    backend = {p.stem for p in TRANSLATIONS.glob("*.json")}
    assert backend == set(LANGUAGES)
    for layer in ("panel", "cards"):
        found = {p.stem for p in (FRONTEND / layer).glob("*.json")}
        assert found == set(LANGUAGES), layer


@pytest.mark.parametrize("language", LANGUAGES)
def test_the_translation_of_home_assistant_pages_is_complete(language) -> None:
    english = _leaves(json.loads((TRANSLATIONS / "en.json").read_text(encoding="utf-8")))
    mine = _leaves(json.loads((TRANSLATIONS / f"{language}.json").read_text(encoding="utf-8")))
    assert set(mine) == set(english)
    placeholder = re.compile(r"\{[a-z_]+\}")
    for key, text in mine.items():
        assert isinstance(text, str) and text.strip(), key
        assert set(placeholder.findall(text)) == set(placeholder.findall(english[key])), key


@pytest.mark.parametrize("language", [code for code in LANGUAGES if code != "en"])
def test_long_sentences_are_translated(language) -> None:
    english = _leaves(json.loads((TRANSLATIONS / "en.json").read_text(encoding="utf-8")))
    mine = _leaves(json.loads((TRANSLATIONS / f"{language}.json").read_text(encoding="utf-8")))
    untranslated = [k for k, v in english.items() if len(v) > 30 and mine[k] == v]
    assert not untranslated, untranslated


# ---- the language reaches the data


def _record(i: int, artist_ids: tuple[int, ...], styles: tuple[str, ...] = ()) -> Record:
    return Record(
        account_id="1", instance_id=i, release_id=i, folder_id=1, title=f"T{i}", artists=("A",),
        year=1970, labels=(), genres=("Rock",), styles=styles, media_condition=None,
        sleeve_condition=None, notes="", date_added="", cover_url=None, thumb_url=None,
        artist_ids=artist_ids,
    )  # fmt: skip


@pytest.mark.parametrize("language", LANGUAGES)
def test_the_last_shelves_and_their_trigrams_follow_the_language(language) -> None:
    mine = names.NAMES[language]
    records = [
        _record(1, (100,)),
        _record(2, (sortinfo.VARIOUS_ID,)),
        _record(3, (101,), ("Soundtrack",)),
    ]
    result = shelving.shelve(records, "artist", language)
    labels = {s["label"]: s for s in result["sections"]}
    assert mine.compilations in labels and mine.soundtracks in labels
    place = sortinfo.Sorter(sortinfo.SortInfo(None), language).place(records[1])  # type: ignore[arg-type]
    assert place.trigram == mine.compilations_trigram


@pytest.mark.parametrize("language", LANGUAGES)
def test_the_other_shelf_and_the_optional_shelves_follow_the_language(language) -> None:
    mine = names.NAMES[language]
    assert genres.display_genre("Non-Music", language) == mine.other
    config = families.default_config()
    by_id = config.by_id()
    for id_, shelf_name in mine.shelves.items():
        assert by_id[id_].label(language) == shelf_name
    assert by_id["genre_other"].label(language) == mine.other
    for genre, shelf_name in mine.genres.items():
        slug = families._slug(genre)
        if slug in by_id:
            assert by_id[slug].label(language) == shelf_name


def test_a_regional_code_gets_the_names_of_its_language() -> None:
    config = families.default_config()
    assert config.by_id()["chanson"].label("fr-CA") == names.NAMES["fr"].shelves["chanson"]
    assert genres.display_genre("Non-Music", "fr-BE") == names.NAMES["fr"].other


def test_an_unknown_language_falls_back_to_english_everywhere() -> None:
    config = families.default_config()
    english = names.NAMES["en"]
    assert genres.display_genre("Non-Music", "tlh") == english.other
    assert config.by_id()["metal"].label("tlh") == english.shelves["metal"]
    sorter = sortinfo.Sorter(sortinfo.SortInfo(None), "tlh")  # type: ignore[arg-type]
    assert sorter.tier_name(sortinfo.TIER_COMPILATION) == english.compilations


def test_a_friendly_genre_name_in_any_language_still_matches_the_discogs_genre() -> None:
    for language in LANGUAGES:
        assert genres.genre_matches(("Non-Music",), names.NAMES[language].other), language
