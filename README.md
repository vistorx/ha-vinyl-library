# Vinyl Library

A Home Assistant integration that turns your **Discogs** vinyl collection into something you use every day: browse it, pick what to play, log what you listened to, get stats, rediscover the records you rarely or never play and see how to put them away.

Discogs stays the source of truth: your collection, grades and notes are read from and written to Discogs. Home Assistant only keeps a cache, plus the listening log, which Discogs cannot hold.

## Features

- **Discogs sync**: your collection is imported when you add an account and refreshed every 6 hours, or on demand.
- **Browse**: a "Vinyl Library" panel appears in the sidebar by itself, with search, filters, covers and details.
- **Collection management** (administrators): change the media and sleeve condition and the notes, add a record by searching Discogs (barcode, catalogue number or title, with camera scan), remove a record.
- **Random pick**: pick a record, optionally by genre, style, decade or "not played for N days". A pick never logs a listening.
- **Listening log**: one tap on "Was played", or log a play yourself with a date; delete a mistake.
- **Stats**: totals, share of records never played, plays per week, month and year, top records, artists and genres.
- **Rediscovery**: a pick drawn among records never played and the ones played longest ago.
- **Shelving modes**: artist, genre, style or year. You get ordered sections with the rank of each record; no need to describe your furniture. In genre mode, a genre holding more than 30 % of the library (and at least 5 records) is cut into a few coherent sections, never more than 6 and none smaller than 5 records. Out of the box, **genre mode** is the Discogs genres, one shelf each (artists A–Z inside, with where a long shelf starts and stops). Nothing to set. Discogs lists several genres on a record in no meaningful order, so the extension uses the record's *styles* to pick the right one (Chanson is Pop, Soul is Funk / Soul, New Wave is Rock, ...). On top of that, about 20 **optional shelves** switch on one by one in the Shelving tab: French chanson, metal, alternative/indie/punk, blues-folk-hard-prog rock, pop rock, reggae/ska/dub, soul & smooth jazz, funk & disco, five jazz periods, house & techno, ambient, soundtracks & video games, comedy & spoken word, traditional blues, Africa & world. Each shows how many of your records it would take. Click a record in the shelving (or the collection) to open its sheet: the back button of the browser, the phone or the Home Assistant app closes it and returns to the list exactly where you were. The optional shelves stay folded behind a button (administrators). Administrators can also put a single record on any shelf from its sheet, and, under *Advanced*, replace everything by their own list. Section names follow your Home Assistant language (English or French). With several accounts, the panel's Shelving tab has an **All accounts together** option: it shelves every account on one set of shelves, with the owner shown, without creating a group and without saving anything.
- **Several accounts**: keep them separate, or combine them into a group.

## Installation

### With HACS (Marketplace)

1. Add `https://github.com/vistorx/ha-vinyl-library` as a custom repository (category *Integration*).
2. Install **Vinyl Library** and restart Home Assistant.
3. *Settings > Devices & services > Add integration > Vinyl Library*.

The compiled panel is part of the repository, so nothing needs to be built.

### Discogs token

Create a **personal access token** on Discogs: *Settings > Developers > Generate new token*. Paste it when adding the integration. If Discogs later rejects it, Home Assistant asks you for a new one (the token must belong to the same account).

## Accounts and groups

Each Discogs account is its own entry. To combine collections, open an account's **Configure** and give the same **group name** to several accounts. Picks, stats, rediscovery and shelving then work on the combined collection, and each record shows who owns it. Accounts without a group stay on their own. The same release owned in two accounts counts as two records.

Edits are written to the account that owns the record; when adding a record to a group, choose the account (default: the first of the group).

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
| `number` Rediscovery share | Size of the "oldest played" slice of the rediscovery pool, in % of the library (default 10) |

Individual records are **not** entities: the panel and the services read them directly.

## Services

| Service | Purpose |
|---|---|
| `vinyl_library.sync_now` | Refresh from Discogs now |
| `vinyl_library.pick` | Pick a record (`genre`, `style`, `decade`, `not_played_days`, `rediscovery`); returns the record |
| `vinyl_library.log_play` | Log a play for a `record` key, with an optional past `timestamp` |
| `vinyl_library.delete_play` | Delete a play by `play_id` |
| `vinyl_library.get_shelving` | The ordered sections of the active shelving mode |
| `vinyl_library.search_releases` | Search Discogs by `barcode`, `catno` or `query` |
| `vinyl_library.add_record` | Add a release to a collection |
| `vinyl_library.update_record` | Change grades and notes |
| `vinyl_library.remove_record` | Remove a record from Discogs; needs `confirm: true`; its plays are kept |

When several collections exist, give `config_entry_id` of any account of the one you mean. Services that write to Discogs refuse non-administrator users (automations and scripts, which have no user, are allowed).

## Events

- `vinyl_library_pick`: fired on each pick (`scope`, `record`, `title`, `artist`, `rediscovery`).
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

## Scanning a barcode

When adding a record, the panel tries, in this order: live camera scan (needs HTTPS and the camera permission), taking a photo of the barcode, and typing it. Plain HTTP access disables the live scan only.

## Development

```bash
python -m venv .venv && .venv/bin/pip install -r requirements_test.txt
.venv/bin/pytest                      # backend, against a simulated Discogs
cd frontend && npm install
npm test                              # panel, against a simulated hass object
npm run build                         # rebuilds custom_components/vinyl_library/frontend
```

The compiled panel is committed: rebuild and commit it whenever `frontend/src` changes. The vocabulary is in [`GLOSSARY.md`](GLOSSARY.md) and the decisions in [`docs/adr`](docs/adr).
