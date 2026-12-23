# Translating Vinyl Library

Vinyl Library follows the language of Home Assistant. This page is for anyone who wants to **correct a translation or add a language**. The languages that exist are listed in the [README](../README.md#languages).

A language is **four JSON files**. All four are needed for a language to exist (a test fails otherwise), and each must have exactly the keys of the English file:

| File | What it translates | Strings |
|---|---|---|
| `custom_components/vinyl_library/translations/<code>.json` | what Home Assistant shows: entity names, the setup and options forms, services, error messages | about 100 |
| `custom_components/vinyl_library/names/<code>.json` | the words the integration writes into the shelving: the *Other* shelf, *Compilations* and *Soundtracks* with their trigrams, the names of the 19 optional shelves | about 30 |
| `frontend/src/locales/panel/<code>.json` | the sidebar panel | 106 |
| `frontend/src/locales/cards/<code>.json` | the dashboard cards | 23 |

`<code>` is the language code Home Assistant uses (`de`, `es`, `pt`, `nb`, `zh-Hans`...). A regional code finds its language (`pt-BR` shows `pt`); a language nobody translated shows English, never an empty word.

## Correct a translation

Edit the text in the file, keep the keys. Run the checks below. Open a pull request: say which language and, if you can, that you speak it. Translations other than English and French are machine-written and have **not** been reviewed by native speakers, so corrections are the most useful contribution.

## Add a language

1. Copy the four English files to `<code>.json` and translate the **values**, never the keys.
2. Add the language to the table of the README *Languages* section (a test checks that every language is there). Nothing else to register: the panel, the cards and the backend find the files by themselves, and a card fetches only the file of the language it is shown in.
3. Run the checks, then look at the panel and the cards in that language: a long word must not break a button or a row.

## Checks

```bash
.venv/bin/pytest tests/test_languages.py      # every file of every language, same keys, same placeholders
cd frontend && npx tsc --noEmit && npm test   # the keys, the plural forms, the fallbacks
```

What they check: same keys as English, no empty value, the placeholders (`{reason}`) kept as they are, no long sentence left in English, the trigrams (3 letters or digits, `A-Z` and `0-9` only, two different ones), the three layers covering the same languages.

## Rules for the words

- **Do not translate**: *Vinyl Library*, *Discogs*, *Home Assistant*, the names of Discogs genres and styles (they are data from Discogs), the Discogs grades (*Mint*, *Near Mint*...), `{placeholders}` and the `✓` sign.
- **One word per concept, used everywhere**, with the sense below. These are the words people see; the code has other names for some of them.

| English | Meaning | Note |
|---|---|---|
| record | one physical disc of the collection (a vinyl, a CD, a cassette) | never "album" or "release" |
| collection | all the records of an account or group | |
| account | a Discogs account | |
| group | several accounts whose collections are combined | |
| owner | the Discogs account that owns a record | |
| play, *mark as played* | one listening of a record that you log | |
| pick, *play something* | the app chooses a record at random for you; it logs nothing | the tab *Pick* |
| rediscover | a pick among the records you never or rarely play | |
| shelving | how to put the records away, tab and feature | |
| shelf | one section of the shelving (*Jazz*, *A*, *1970s*) | |
| optional shelf | a shelf that is off until you switch it on (French *rayon*) | |
| trigram | the first three letters of the name a record is filed under (`DAV`) | a short code, not a word to translate literally if the language has a shop term |
| filed under, sort name | the name a record is filed under (*Davis, Miles*) | |
| format | Vinyl, CD, cassette... | |
| media condition, sleeve condition | the grade of the disc and of its sleeve | |

- **Plurals**: the three strings that count records (`records`, `familyRecords`, `artistRecords` in the panel file) are written in the ICU form Home Assistant uses, `{count, plural, one {# disque} other {# disques}}`, with one entry for every form your language has: `one` and `other` for most, `one`, `few`, `many` and `other` for Polish, Czech or Russian, only `other` for Japanese or Chinese. `#` is the number. A test lists the forms your language needs and fails if one is missing. Everywhere else, write wording that is correct for any number.
- **Be short where the interface is small**: buttons, tabs, filters and chips should not be much longer than the English; sentences may be as long as they need.
- **Use the tone of the Home Assistant interface in that language**, and the usual word of that language's record collectors rather than a literal one.
- **Write the punctuation of your language**: a space before `:` or `?` where the language has one (French), quotation marks, the ellipsis. A colon that ends a label (*Last played*) is part of the text.
- **Trigrams of the two last shelves** (`names/<code>.json`): the abbreviation record shops use there for *Various artists* and for *Soundtracks* (`VAR`, `OST`; `DIV`, `BOF` in French), three capital letters or digits, no accent.
- **The `genres` entry of `names/<code>.json`** renames a genre shelf (`Classical` to `Classique`). Leave it empty `{}` unless the shelf order stays alphabetical in your language: shelves are ordered by the English genre name.
