<p align="center">
  <img src="docs/brand/banner.png" alt="Vinyl Library: your Discogs collection, at home in Home Assistant" width="100%">
</p>

<p align="center">
  <a href="https://github.com/vistorx/ha-vinyl-library/releases"><img alt="Latest release" src="https://img.shields.io/github/v/release/vistorx/ha-vinyl-library?color=ff7a00"></a>
  <a href="https://github.com/vistorx/ha-vinyl-library/actions/workflows/tests.yml"><img alt="Tests" src="https://img.shields.io/github/actions/workflow/status/vistorx/ha-vinyl-library/tests.yml?branch=main&label=tests"></a>
  <img alt="Home Assistant 2026.10 or later" src="https://img.shields.io/badge/Home%20Assistant-2026.10%2B-41bdf5?logo=homeassistant&logoColor=white">
  <img alt="Installs through the Marketplace as a custom repository" src="https://img.shields.io/badge/Marketplace-custom%20repository-41bdf5">
</p>

<p align="center">
  <a href="https://github.com/sponsors/vistorx"><img src="docs/brand/sponsor.svg" alt="Support the project" width="240"></a>
</p>

# Vinyl Library

A Home Assistant integration that turns your **Discogs** vinyl collection into something you use every day: browse it, pick what to play, log what you listened to, get stats, rediscover the records you rarely or never play and see how to put them away.

Discogs stays the source of truth: your collection, grades and notes are read from and written to Discogs. Home Assistant only keeps a cache, plus the listening log, which Discogs cannot hold. Adding records is done on Discogs, which does it very well: they show up here at the next refresh.

Made for a private collector, not a library: nothing to describe, nothing to configure. Add your Discogs token and the sidebar panel is ready.

<p align="center">
  <a href="https://my.home-assistant.io/redirect/marketplace_repository/?owner=vistorx&repository=ha-vinyl-library&category=integration"><img src="https://my.home-assistant.io/badges/marketplace_repository.svg" alt="Open the repository in your Home Assistant Marketplace."></a>
</p>

Vinyl Library is not in the official catalog yet, so this button needs your GitHub account linked to Home Assistant (*Settings > Devices & services > Marketplace*). The steps, by button or by hand, are in [Installation](#installation).

## What you get

| Tab | What it does |
|---|---|
| **Collection** | Search and filter your records, as tiles or as a list, and open a sheet with the cover, details, grades, notes and plays. |
| **Pick** | Can't decide? Pick a record with the same filters, or ask for a **rediscovery**: something never played, or played longest ago. |
| **Shelving** | Shows how to put your records away, shelf by shelf, with where each shelf starts and stops. |
| **Stats** | Totals, share of records never played, plays per week, month and year, top records, artists and genres. |

## Screenshots

*Screenshots use example data: a small made-up collection of well-known albums, with generic covers.*

<p align="center"><img src="docs/screenshots/collection-filters.png" alt="Collection tab: tiles of covers, the filters open with genres ticked in a drop-down with the number of records of each, and decade chips" width="100%"></p>

**Collection**: the filters are filled with what you really own, with the number of records for each.

<p align="center"><img src="docs/screenshots/pick.png" alt="Pick tab: a picked record with its cover, category, place and last play, the two pick buttons on the left and Mark as played on the right" width="100%"></p>

**Pick**: the same filters (under *Refine the pick*), then one tap. You see where the record goes back.

<p align="center"><img src="docs/screenshots/shelving.png" alt="Shelving tab: the Vinyl shelves, then the CD shelves, one shelf per genre with its records in order" width="100%"></p>

**Shelving**: ordered shelves, one set per format, nothing to set up.

<p align="center"><img src="docs/screenshots/sheet.png" alt="Record sheet: cover, place, last play, grades and notes" width="100%"></p>

**Record sheet**: plays, shelf, grades and notes.

<p align="center"><img src="docs/screenshots/stats.png" alt="Stats tab: totals, plays per period, top records, artists and genres" width="100%"></p>

**Stats**: what you play, and what you never do.

<p align="center"><img src="docs/screenshots/collection-phone.png" alt="The collection on a phone" width="300"></p>

**On a phone**, the same panel fits the screen.

## Features

- **Discogs sync**: your collection is imported when you add an account and refreshed every 6 hours, or on demand.
- **Browse**: a "Vinyl Library" panel appears in the sidebar by itself, with search, covers and details. Every record shows its **category and its place in it** (for example *Jazz · 12 / 25*): where to find it, or where to put it back.
- **Filters that fit your collection**: the same on the Collection and Pick tabs, filled with what you really own. Tick as many **genres** and **styles** as you like, filter by **owner** (the Discogs account, when you have several), by **format** (Vinyl, CD, cassette: only when your collection holds several) and by **decade** (one tap each, with the number of records).
- **Formats**: a Discogs collection can hold CDs and cassettes next to the vinyl. Each format has its own shelves, a filter narrows the view, and in the options of an account you can untick a format to leave it out everywhere (collection, picks, cards, stats, shelves). Nothing changes on Discogs.
- **Collection management** (administrators): change the media and sleeve condition and the notes, remove a record.
- **Random pick**: with the same filters, or "not played for N days". A pick never logs a listening.
- **Listening log**: one tap on **Mark as played**, or log a play yourself with a date; delete a mistake.
- **Rediscovery**: a pick drawn among records never played and the ones played longest ago.
- **Dashboard cards**: a record to play tonight, picked at random, and one to rediscover. Put them wherever you like. See *Dashboard cards*.
- **Several accounts**: keep them separate, or combine them into a group.
- **17 languages**, following your Home Assistant language (see *Languages*).

## Shelving

Pick a mode in the Shelving tab: artist, genre, style or year. You get ordered sections with the rank of each record; no need to describe your furniture.

**Every setting, in one page**: the optional shelves, your own list of shelves, one record on another shelf, sort names and trigrams with their corrections, formats, and how to reach them from automations are in [Shelving: settings and advanced options](docs/shelving.md).

**Records are filed like in a record shop**, the same way everywhere:

- a leading article is ignored (*The Beatles* under B, *Les Rita Mitsouko* under R);
- a person goes under the **family name**, the last word (*Miles Davis* under D, *Ludwig van Beethoven* under B), a group under its name as written (*Daft Punk* under D);
- names that start with a digit come first, on a "0–9" shelf;
- **compilations** and **soundtracks** have their own two shelves at the end;
- **classical** records go under the composer, as credited on Discogs;
- albums of one artist go from the oldest to the newest.

Each record carries its **trigram**, the first three letters of the name it is filed under (*DAV*, *BEA*, *100*), written next to its place: *Jazz · 12 / 25 · DAV*. Whether an artist is a person or a group is asked of Discogs in the background and kept; until it is known, the artist is filed as written. An administrator can correct where an artist goes, from a record's sheet (*Filed under*) or from the **Artists** view of the Shelving tab, which lists every artist in shelf order. The correction applies to all his albums, is kept in Home Assistant and can be undone with one button.

- **Out of the box, genre mode** gives one shelf per Discogs genre, artists A to Z inside, with where a long shelf starts and stops. Nothing to set. Discogs lists several genres on a record in no meaningful order, so the extension uses the record's *styles* to pick the right one (Chanson is Pop, Soul is Funk / Soul, New Wave is Rock, ...).
- **Optional shelves** (administrators): switch on, one by one, shelves that fit better than a big genre: French chanson, metal, alternative/indie/punk, blues-folk-hard-prog rock, pop rock, reggae/ska/dub, soul and smooth jazz, funk and disco, jazz periods, house and techno, ambient, soundtracks and video games, comedy and spoken word, traditional blues, Africa and world. Each shows how many of your records it would take. They stay folded behind a button until you ask for them.
- **One record on a given shelf**: an administrator can put a single record on any shelf from its sheet. Under *Advanced*, you can replace everything by your own list.
- **One set of shelves per format**: with vinyl, CDs and cassettes in the same collection, each format has its own shelves, the most numerous first, so that a CD is never filed between two LPs. A single-format collection is shelved as above, with no format shown.
- **All accounts together**: with several accounts, shelve them on one set of shelves with the owner shown, without creating a group and without saving anything.
- Click a record to open its sheet; the back button of the browser, the phone or the Home Assistant app closes it and returns you to the list exactly where you were.
- Section names follow your Home Assistant language.

## Dashboard cards

Two cards show what the Pick tab shows, wherever you want them on a dashboard:

- **Play something**: a record picked at random.
- **Rediscover something**: a record you never or rarely play, with when you last played it.

<p align="center"><img src="docs/screenshots/daily-cards.png" alt="The two cards: a record played (green border) and a record to rediscover with when it was last played" width="100%"></p>

Each card shows the cover, the title, the artist, the year, the styles, and the **category and place** of the record. Two buttons, always the same colours and in the same place, on the cards and in the Pick tab:

- **Play something else** (or **Rediscover something else**), on the left in blue, picks another record. With nothing shown yet, the button reads *Play something* or *Rediscover something*.
- **Mark as played**, on the right and dark, logs a play and puts a **green border** on the cover. The border stays until you ask for another record; the button only changes its label to *Played ✓*.

A **new record is picked every night** (04:00 by default; change it with the *Daily pick time* entity). The card shows the same record all day, even after a restart, and follows changes made elsewhere right away.

To add one: *Edit dashboard > Add card*, then search for **Vinyl Library**. The cards are loaded by the integration itself, so there is no resource to add. The visual editor lets you choose the collection (a group or an account) and an optional title. In YAML:

```yaml
type: custom:vinyl-library-random-card        # or custom:vinyl-library-rediscovery-card
collection: group:home                        # optional: defaults to the first collection
title: Tonight                                # optional
```

**A notification with the record of the night**: [`daily-pick-notification.yaml`](docs/examples/daily-pick-notification.yaml) tells your phone about the new record, with an *I played it* button, and [`daily-pick-played-action.yaml`](docs/examples/daily-pick-played-action.yaml) logs the play when you tap it.

## Languages

Vinyl Library follows the language of Home Assistant: the panel, the dashboard cards, the pages of the integration (entities, setup, services) and the names of the shelves. What is not translated shows in English, never an empty word.

| Language | Code | Status |
|---|---|---|
| English | `en` | maintained by the author |
| Čeština | `cs` | machine-written, not yet reviewed |
| Dansk | `da` | machine-written, not yet reviewed |
| Deutsch | `de` | machine-written, not yet reviewed |
| Español | `es` | machine-written, not yet reviewed |
| Suomi | `fi` | machine-written, not yet reviewed |
| Français | `fr` | maintained by the author |
| Italiano | `it` | machine-written, not yet reviewed |
| 日本語 | `ja` | machine-written, not yet reviewed |
| Norsk bokmål | `nb` | machine-written, not yet reviewed |
| Nederlands | `nl` | machine-written, not yet reviewed |
| Polski | `pl` | machine-written, not yet reviewed |
| Português | `pt` | machine-written, not yet reviewed |
| Русский | `ru` | machine-written, not yet reviewed |
| Svenska | `sv` | machine-written, not yet reviewed |
| Türkçe | `tr` | machine-written, not yet reviewed |
| 简体中文 | `zh-Hans` | machine-written, not yet reviewed |

The languages other than English and French are machine-written and have not been reviewed by native speakers: expect a wrong or awkward word here and there. Corrections and new languages are welcome as a pull request, the steps are in [Translating](docs/translating.md).

## Installation

### With the Marketplace (formerly HACS)

[![Open the repository in your Home Assistant Marketplace.](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=vistorx&repository=ha-vinyl-library&category=integration)

Once it is installed and Home Assistant has restarted:

[![Start the setup of the Vinyl Library integration.](https://my.home-assistant.io/badges/config_flow_start.svg)](https://my.home-assistant.io/redirect/config_flow_start/?domain=vinyl_library)

Vinyl Library is not in the official catalog yet, so the first button needs your GitHub account linked to Home Assistant: *Settings > Devices & services > Marketplace*. It then opens the project in your Marketplace, ready to install.

The same thing by hand:

1. In the Marketplace, add `https://github.com/vistorx/ha-vinyl-library` as a custom repository (category *Integration*).
2. Install **Vinyl Library** and restart Home Assistant.
3. *Settings > Devices & services > Add integration > Vinyl Library*.

The compiled panel is part of the repository, so nothing needs to be built.

### Discogs token

Create a **personal access token** on Discogs: *Settings > Developers > Generate new token*. Paste it when adding the integration. If Discogs later rejects it, Home Assistant asks you for a new one (the token must belong to the same account).


## Accounts and groups

Each Discogs account is its own entry. To combine collections, open an account's **Configure** and give the same **group name** to several accounts. Picks, stats, rediscovery and shelving then work on the combined collection, and each record shows who owns it. Accounts without a group stay on their own. The same release owned in two accounts counts as two records.

Edits are written to the account that owns the record.

## Entities

One device per group, or per account when it has no group.

| Entity | What it is |
|---|---|
| `sensor` Records | Number of records |
| `sensor` Never played | Share of records with no play, in % |
| `sensor` Plays this week / month / year / in total | Rolling 7, 30 and 365 days; the total carries `top_records`, `top_artists`, `top_genres` as attributes |
| `sensor` Latest pick | The latest pick, with its details as attributes |
| `image` Pick cover | Cover of the latest pick |
| `button` Pick a record, Pick a record to rediscover, Was played | "Was played" logs a play for the latest pick |
| `select` Shelving mode | artist, genre, style, year |
| `time` Daily pick time | When the cards change their record every night (default 04:00) |
| `number` Rediscovery share | Size of the "oldest played" slice of the rediscovery pool, in % of the library (default 10) |

Individual records are **not** entities: the panel and the services read them directly.

## Services

| Service | Purpose |
|---|---|
| `vinyl_library.sync_now` | Refresh from Discogs now |
| `vinyl_library.pick` | Pick a record (`genre`, `style`, `owner`, `format`, `decade`, each a value or a list; `not_played_days`; `rediscovery`). `owner` is an account name or Discogs id; returns the record |
| `vinyl_library.log_play` | Log a play for a `record` key, with an optional past `timestamp` |
| `vinyl_library.delete_play` | Delete a play by `play_id` |
| `vinyl_library.get_shelving` | The ordered sections of the active shelving mode |
| `vinyl_library.update_record` | Change grades and notes |
| `vinyl_library.remove_record` | Remove a record from Discogs; needs `confirm: true`; its plays are kept |

When several collections exist, give `config_entry_id` of any account of the one you mean. Services that write to Discogs refuse non-administrator users (automations and scripts, which have no user, are allowed).

## Events

- `vinyl_library_pick`: fired on each pick (`scope`, `record`, `title`, `artist`, `rediscovery`). The cards add `kind` (`random` or `rediscovery`) and `automatic` (`true` for the night pick).
- `vinyl_library_play_logged`: fired when a play is logged.

## Example: an evening nudge

[`docs/examples/evening-rediscovery.yaml`](docs/examples/evening-rediscovery.yaml) sends a notification at 19:00 with a record to rediscover:

```yaml
alias: Evening vinyl rediscovery
triggers:
  - trigger: time
    at: "19:00:00"
actions:
  - action: vinyl_library.pick
    data:
      rediscovery: true
    response_variable: picked
  - action: notify.notify
    data:
      title: "Tonight's rediscovery"
      message: "{{ picked.record.title }} - {{ picked.record.artist }} ({{ picked.record.year }})"
```

## Questions

**Does it change my Discogs collection?** Only when an administrator edits the grades or notes of a record, or removes it. Nothing is ever added, and a pick never changes anything.

**Where are my plays kept?** In Home Assistant only: Discogs has no place for them.

**I added a record on Discogs and it is not here.** It appears at the next refresh (every 6 hours). To see it now, press **Sync** at the top of the panel (or run `vinyl_library.sync_now`).

**Can two people share one library?** Yes: give the same group name to their accounts (see *Accounts and groups*). Each record keeps its owner, and you can filter by owner.

## Support the project

Vinyl Library is free and made on my own time. If it earns a spot in your evenings, you can help keep it going:

<p align="center">
  <a href="https://github.com/sponsors/vistorx"><img src="docs/brand/sponsor.svg" alt="Support the project" width="240"></a>
</p>

A star on the repository, a bug report or a word to a friend with a turntable helps just as much.

## License

Copyright (c) 2026 vistorx. [GPL-3.0](LICENSE) (GNU General Public License, version 3): you can use, study, change and share the code, commercial use included, as long as the versions you distribute are shared with their source under the same license.

Releases up to v0.9.2 stay under the terms they were published with (PolyForm Noncommercial 1.0.0).

## Development

```bash
python -m venv .venv && .venv/bin/pip install -r requirements_test.txt
.venv/bin/pytest                      # backend, against a simulated Discogs
cd frontend && npm install
npm test                              # panel, against a simulated hass object
npm run build                         # rebuilds custom_components/vinyl_library/frontend
```

The compiled panel is committed: rebuild and commit it whenever `frontend/src` changes. The vocabulary is in [`GLOSSARY.md`](GLOSSARY.md) and the decisions in [`docs/adr`](docs/adr).

---

Vinyl Library is an independent project, not affiliated with or endorsed by Discogs.
