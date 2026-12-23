# Shelving: settings and advanced options

The Shelving tab works with nothing set up (see the *Shelving* section of the [README](../README.md#shelving)). This page lists **everything that can be changed**, where to change it, who may, and what happens to a record when you do. The reasons behind the rules are in the decisions: [ADR 0006](adr/0006-shelving-families-across-genres.md) (genre shelves), [ADR 0009](adr/0009-filing-rules-and-trigram.md) (filing rules and trigram) and [ADR 0010](adr/0010-formats.md) (formats).

- [Where the settings are](#where-the-settings-are)
- [The four modes](#the-four-modes)
- [Genre mode: how a record gets its shelf](#genre-mode-how-a-record-gets-its-shelf)
- [Optional shelves](#optional-shelves)
- [Advanced: your own list of shelves](#advanced-your-own-list-of-shelves)
- [One record on another shelf](#one-record-on-another-shelf)
- [Filing inside a shelf: sort name and trigram](#filing-inside-a-shelf-sort-name-and-trigram)
- [Formats](#formats) and [All accounts together](#all-accounts-together)
- [From automations and scripts](#from-automations-and-scripts)
- [What is stored, and where](#what-is-stored-and-where)
- [Questions](#questions)

## Where the settings are

Changing a setting needs an **administrator**. Everybody else sees the result and can read the shelves.

| What | Where | Applies to |
|---|---|---|
| Shelving mode (artist, genre, style, year) | *Shelving* tab, the four buttons, or the **Shelving mode** `select` entity | one collection (a group, or an account on its own) |
| Optional shelves, on or off | *Shelving* tab > **Settings** > **Optional shelves**, in genre mode only | every collection |
| Your own list of shelves | *Shelving* tab > **Settings** > **Advanced: edit the shelves** | every collection |
| Put one record on another shelf | the record's sheet, *Put on another shelf* | that record |
| Where an artist is filed (sort name, trigram) | the record's sheet, *Filed under*, or the **Artists** button of the Shelving tab | that artist, all his albums |
| Leave a format out of the shelves | the options of the account (*Formats used*) | that account |

The mode is stored **per collection**; the shelves, the switches and the record-by-record choices are shared by all collections.

## The four modes

| Mode | A shelf is | Inside a shelf |
|---|---|---|
| **Artist** (default) | a letter A to Z, **0–9** for names that start with a digit, **#** for any other sign, then two shelves at the end: *Compilations / Various artists* (trigram `VAR`, `DIV` in French) and *Soundtracks* (`OST`, `BOF`) | by trigram, sort name, year, title |
| **Genre** | one of the genre shelves below | by trigram, sort name, year, title |
| **Style** | the record's **first style**, else its first genre, else *Unknown* (last) | same |
| **Year** | the decade (*1970s*); records with no year go last | by year first, then as above |

Compilations (artist *Various*) and soundtracks (style *Soundtrack*) are filed after the others inside their shelf. A long shelf shows the trigram where it starts and stops.

## Genre mode: how a record gets its shelf

Out of the box there is **one shelf per Discogs genre**, in alphabetical order. *Non-Music*, *Children's* and *Brass & Military* share an **Other** shelf, shown last. A record with no genre goes to *Unknown*, last of all.

Discogs lists several genres on a record in no meaningful order, so the first one is never used. A record is claimed in two steps, the precise before the broad:

1. **By style**: the first *switched-on* shelf, by priority, that lists one of the record's styles.
2. **By genre**: otherwise the shelf of its genre. The genre comes from its styles (*Chanson* is Pop, *New Wave* is Rock, ...); with no usable style, the best ranked of the genres Discogs lists (Reggae, Rock, Jazz, Funk / Soul, Pop, Classical, Electronic, Hip Hop, then the others). A style is only used to choose among the genres the record already has, never to add one.

A **lower priority number claims first**; between equal numbers the shelf higher in the list wins. A choice made for one record always wins over both steps.

## Optional shelves

Nineteen shelves that fit better than a big genre. They are **all off** for a new installation, because taste is never imposed. Each one sits right before its genre, and shows how many of your records it would take before you switch it on. Switch them on one by one: a record then leaves its genre for the shelf that fits it better (a metal record leaves *Rock* for *Metal*).

They are offered in genre mode, when you have not replaced the list (see below). The other modes are not changed by them.

| Sits with | Shelf (English / French) | Id | Priority | Styles it takes |
|---|---|---|---|---|
| Blues | Traditional blues / Blues traditionnel | `blues` | 17 | Chicago Blues, Country Blues, Delta Blues, Electric Blues, Texas Blues |
| Electronic | House, techno & dance | `dance` | 10 | Breakbeat, Deep House, Drum n Bass, Electro House, House, Jungle, New Beat, Progressive House, Tech House, Techno, Trance |
| Electronic | Ambient & experimental / Ambient & expérimental | `ambient` | 11 | Abstract, Ambient, Chiptune, Drone, Experimental, IDM, Noise |
| Folk, World, & Country | Africa & world / Afrique & monde | `world` | 18 | African, Afrobeat, Highlife, Raï, Soukous |
| Funk / Soul | Soul & smooth jazz | `soul` | 6 | Gospel, Jazzdance, Smooth Jazz, Soul |
| Funk / Soul | Funk & disco | `funk_disco` | 7 | Boogie, Disco, Funk, P.Funk |
| Jazz | Jazz: swing & classic / Jazz swing & classique | `jazz_swing` | 12 | Big Band, Dixieland, Ragtime, Swing |
| Jazz | Jazz: free & improvisation / Free jazz & improvisation | `jazz_free` | 13 | Avant-garde Jazz, Free Improvisation, Free Jazz |
| Jazz | Jazz: bop, hard bop & post bop / Jazz bop, hard bop & post bop | `jazz_bop` | 14 | Bop, Cool Jazz, Hard Bop, Modal, Post Bop |
| Jazz | Jazz: fusion & jazz-rock / Jazz fusion & jazz-rock | `jazz_fusion` | 15 | Contemporary Jazz, Fusion, Jazz-Funk, Jazz-Rock |
| Jazz | Jazz: latin & bossa / Jazz latin & bossa | `jazz_latin` | 16 | Afro-Cuban Jazz, Bossa Nova, Latin Jazz |
| Non-Music | Comedy & spoken word / Humour & parlé | `spoken` | 8 | Audiobook, Comedy, Dialogue, Interview, Monolog, Spoken Word |
| Pop | French chanson / Chanson française | `chanson` | 1 | Chanson |
| Reggae | Reggae, ska & dub | `reggae` | 5 | Calypso, Dub, Reggae, Reggae-Pop, Rocksteady, Roots Reggae, Ska |
| Rock | Metal | `metal` | 2 | Black Metal, Death Metal, Doom Metal, Funk Metal, Grindcore, Heavy Metal, Metalcore, Nu Metal, Power Metal, Progressive Metal, Sludge Metal, Speed Metal, Thrash, Viking Metal |
| Rock | Alternative, indie, new wave & punk / Alternatif, indie, new wave & punk | `alternative` | 3 | Alternative Rock, Grunge, Hardcore, Indie Pop, Indie Rock, New Wave, Post-Punk, Punk, Shoegaze |
| Rock | Blues, folk, hard & prog rock / Rock blues, folk, hard, psyché & prog | `classic` | 4 | Arena Rock, Avantgarde, Beat, Blues Rock, Classic Rock, Country Rock, Folk Rock, Garage Rock, Hard Rock, Mod, Prog Rock, Psychedelic Rock, Rhythm & Blues, Rock & Roll, Rock Opera, Rockabilly, Southern Rock, Symphonic Rock |
| Rock | Pop rock | `pop_rock` | 5 | Art Rock, Pop Rock, Soft Rock |
| Stage & Screen | Soundtracks & video games / Bandes originales & jeux vidéo | `screen` | 9 | Anison, Musical, Score, Soundtrack, Theme, Video Game Music |

The names are shown in the language of Home Assistant; this table gives English and French, the others are in `custom_components/vinyl_library/names/<code>.json` (see [Translating](translating.md)).

The shelves, their styles and priorities are **rebuilt from the code**, not saved: an update that adds a style or a shelf reaches everybody, and only your switches are kept.

## Advanced: your own list of shelves

*Settings > Advanced: edit the shelves* replaces the whole set. The editor opens on the shelves you have now (the optional ones included, with their on/off state), so you start from them and change what you want.

Each shelf has:

| Field | Meaning |
|---|---|
| **Enabled** | a shelf that is off is kept in the list but claims nothing |
| **Name** | what the shelf is called, at most 60 characters. The built-in shelves are translated; once you rename one, your name is used in every language |
| **Priority** | a whole number; the lowest claims first |
| **Discogs genres** | tick the genres this shelf takes *when no style matches* (at most 15) |
| **Styles** | comma-separated Discogs styles, *checked first* (at most 80, 80 characters each) |

The order of the list is the order of the shelves (move up, move down, delete, *Add a shelf*), at most **40 shelves**. *Styles on no shelf* lists the styles of your records that no shelf takes, with an *Add to...* menu to file one in a shelf at once. *Save the shelves* applies it.

What to know before saving:

- **The list is yours from then on**: the optional shelves and their switches go away, and updates no longer add or improve shelves. *Back to the default shelves* brings everything back, **and keeps your record-by-record choices** that point to a default shelf.
- **A record no shelf claims keeps its own genre** as its shelf (*Unknown* if it has none).
- **A big shelf is cut by style.** That only happens to records no shelf claims, when their genre holds more than **30 %** of the library and at least 5 records. The main styles that have at least 5 records become sections (*Rock › Punk*, *Rock › Grunge*, ...), the others go to *Rock › Other*, and a genre is never cut into more than 6 sections. With the default shelves, which claim every record, nothing is cut: a genre with 60 records stays one shelf.

## One record on another shelf

Two records can have the same styles and belong on different shelves (two albums that are only *Soft Rock*). Discogs has nothing to tell them apart, so an administrator can put **one record** on any shelf from its sheet: *Put on another shelf*. *Automatic* undoes it. The choice is kept in Home Assistant and follows the record. It survives *Back to the default shelves* when the shelf it points to is one of the default shelves; it is dropped when that shelf no longer exists (you deleted it from your own list).

## Filing inside a shelf: sort name and trigram

Records are filed like in a record shop, the same way everywhere:

- a leading article is ignored (*The Beatles* under B, *L'Impératrice* under I);
- a **person** goes under the family name, the last word (*Miles Davis* under D); a **group** under its name as written;
- **classical** records go under the **composer** credited on Discogs, else under the artist;
- inside an artist, albums go from the oldest to the newest.

The **trigram** is the first three letters or digits of the name a record is filed under, without accents (`DAV`, `BEA`, `100`). It is written next to the place of the record everywhere (*Jazz · 12 / 25 · DAV*), and orders the records of a shelf.

Discogs does not say whether an artist is a person or a group, so the extension asks, in the background, **25 artists every two minutes**, and keeps each answer for good. Until an artist is known he is filed as written; nothing waits for Discogs, and a Discogs that is down only delays the answers.

**Corrections.** When the automatic filing is wrong, an administrator corrects it for the artist (all his albums at once): from a record's sheet (*Filed under*) or from the **Artists** view of the Shelving tab, which lists every artist in shelf order.

- *Name to file under*: change it and the trigram follows.
- *Trigram*: type your own, **1 to 3 letters or digits** (they are upper-cased); it wins over the name.
- *Back to automatic* removes the correction.

## Formats

With several formats in one collection (vinyl, CD, cassette), **each format has its own shelves**, the most numerous first, with a heading *Vinyl (87)*. A CD is never filed between two LPs, and the rank (*3 / 12*) counts inside the format. A collection of a single format is shelved as above, with no format shown. A format switched off in the options of an account is left out. See [ADR 0010](adr/0010-formats.md).

## All accounts together

With several collections, the **All accounts together** box of the Shelving tab shelves the records of every account on **one set of shelves**, with the owner's name shown, whatever the groups. Nothing is saved: the mode you pick there is for that view only, and everyone may use it.

## From automations and scripts

| What | How |
|---|---|
| Read the shelves | service `vinyl_library.get_shelving` (response only), for the collection of `config_entry_id`: `mode`, `total` and the ordered `sections` (`label`, `format`, `count`, `first_rank`, `last_rank`, `span`, and the `records` with `key`, `title`, `artist`, `trigram`, `rank`, `of`) |
| Change the mode | the **Shelving mode** `select` entity: `artist`, `genre`, `style`, `year` |

The panel itself uses these WebSocket commands, all prefixed `vinyl_library/`. Those marked * need an administrator.

| Command | Does |
|---|---|
| `shelving` (`scope`, `mode`) | the shelves, for one collection or `all` |
| `set_setting`* (`scope`, `name: shelving_mode`, `value`) | saves the mode of a collection |
| `families` | the shelves with how many records each takes, the styles on no shelf |
| `set_rayon`* (`rayon`, `enabled`) | switches an optional shelf |
| `set_families`* (`families`) | saves your own list |
| `apply_preset`* (`preset: genre_groups`) | back to the default shelves |
| `set_family_override`* (`record`, `family` or `null`) | one record on another shelf |
| `sort_artists` | every artist in shelf order, with his trigram |
| `set_sort_override`* (`key`, `name`, `trigram`) | corrects where an artist is filed |

## What is stored, and where

In the `.storage` folder of Home Assistant, in a backup like the rest of your configuration:

| File | Holds |
|---|---|
| `vinyl_library.settings` | the mode of each collection (and the other per-collection settings) |
| `vinyl_library.families` | the optional shelves switched on, the record-by-record choices, and your own list if you made one |
| `vinyl_library.sorting` | who is a person or a group, the composers found, and your corrections |

Discogs is never written to for shelving: the shelves are a view of your collection. Deleting these files brings the defaults back; after deleting `vinyl_library.sorting`, the extension learns again, in the background, who is a person or a group.

## Questions

**I switched on an optional shelf and nothing moved.** Optional shelves only act in genre mode. In the other modes they are not used.

**A record is on the wrong shelf.** Look at its styles: the first style a switched-on shelf lists decides. Switch the shelf off, or put that record on another shelf from its sheet. A record whose first style belongs to a minor genre can land there (*Sandinista!* starts with Dub, which is Reggae).

**An artist is under the wrong letter.** Until Discogs has answered, the artist is filed as written, which is wrong for a person (*Miles Davis* under M). Wait a few minutes, or correct it in the **Artists** view.

**I need more than 40 shelves.** The list stops at 40; use styles to gather several into one shelf.

**I want the default shelves back.** *Back to the default shelves* in the Advanced editor. Your record-by-record choices are kept when they point to a default shelf.
