"""How an artist is filed: the sort name, and the trigram written on the shelf and the sleeve."""

import pytest

from custom_components.vinyl_library.sortname import sort_name, strip_article, trigram


@pytest.mark.parametrize(
    ("written", "filed"),
    [
        ("The Beatles", "Beatles"),
        ("Les Rita Mitsouko", "Rita Mitsouko"),
        ("Le Tigre", "Tigre"),
        ("La Femme", "Femme"),
        ("L'Impératrice", "Impératrice"),
        ("L’Impératrice", "Impératrice"),
        ("A Tribe Called Quest", "Tribe Called Quest"),
        ("An Horse", "Horse"),
        ("Die Ärzte", "Ärzte"),
        ("El Michels Affair", "Michels Affair"),
        ("Los Lobos", "Lobos"),
        ("the beatles", "beatles"),
    ],
)
def test_a_leading_article_is_ignored(written, filed) -> None:
    assert strip_article(written) == filed


@pytest.mark.parametrize(
    "name", ["Theatre of Tragedy", "Lemon Jelly", "Lakes", "A-ha", "Anthrax", "Elbow", "The", "Le"]
)
def test_a_word_that_only_starts_like_an_article_is_left_alone(name) -> None:
    assert strip_article(name) == name


@pytest.mark.parametrize(
    ("written", "filed"),
    [
        ("Miles Davis", "Davis, Miles"),
        ("Serge Gainsbourg", "Gainsbourg, Serge"),
        ("Stevie Wonder", "Wonder, Stevie"),
        ("Jean-Michel Jarre", "Jarre, Jean-Michel"),
        ("Johann Sebastian Bach", "Bach, Johann Sebastian"),
        ("Sammy Davis Jr.", "Davis, Sammy"),
        ("Martin Luther King Jr", "King, Martin Luther"),
    ],
)
def test_a_person_is_filed_under_the_family_name(written, filed) -> None:
    assert sort_name(written, person=True) == filed


@pytest.mark.parametrize(
    ("written", "filed"),
    [
        ("Antoine de Saint-Exupéry", "Saint-Exupéry, Antoine de"),
        ("Ludwig van Beethoven", "Beethoven, Ludwig van"),
        ("Charles de Gaulle", "Gaulle, Charles de"),
        ("Johann von Goethe", "Goethe, Johann von"),
    ],
)
def test_the_last_word_is_the_family_name_and_particles_stay_with_the_given_names(
    written, filed
) -> None:
    """'Antoine de Saint-Exupéry' is kept under 'Saint-Exupéry', 'van Beethoven' under 'Beethoven'."""
    assert sort_name(written, person=True) == filed


@pytest.mark.parametrize("written", ["Prince", "Sade", "2Pac", "Moby", "Cher"])
def test_a_one_word_name_is_filed_as_written(written) -> None:
    assert sort_name(written, person=True) == written


def test_an_article_is_dropped_before_looking_for_the_family_name() -> None:
    assert sort_name("The Weeknd", person=True) == "Weeknd"
    assert sort_name("The Beatles", person=False) == "Beatles"


@pytest.mark.parametrize(
    "written", ["Radiohead", "Daft Punk", "Pink Floyd", "10 000 Maniacs", "Simon & Garfunkel"]
)
def test_a_group_is_filed_as_it_is_written(written) -> None:
    assert sort_name(written, person=False) == written


def test_a_group_loses_its_article_but_nothing_else() -> None:
    assert sort_name("Les Rita Mitsouko", person=False) == "Rita Mitsouko"
    assert sort_name("The Rolling Stones", person=False) == "Rolling Stones"


@pytest.mark.parametrize(
    ("filed", "letters"),
    [
        ("Gainsbourg, Serge", "GAI"),
        ("Davis, Miles", "DAV"),
        ("Beatles", "BEA"),
        ("Rita Mitsouko", "RIT"),
        ("Saint-Exupéry, Antoine de", "SAI"),
        ("Ärzte", "ARZ"),
        ("Éluard, Paul", "ELU"),
        ("Øresund Space Collective", "ORE"),
        ("10 000 Maniacs", "100"),
        ("2Pac", "2PA"),
        ("U2", "U2"),
        ("Pink Floyd", "PIN"),
        ("", ""),
        ("???", ""),
    ],
)
def test_the_trigram_is_the_first_three_letters_or_digits_without_accents(filed, letters) -> None:
    assert trigram(filed) == letters


def test_the_trigram_ignores_spaces_and_punctuation_between_the_letters() -> None:
    assert trigram("A.B. Quintanilla") == "ABQ"
    assert trigram("Jay-Z") == "JAY"
