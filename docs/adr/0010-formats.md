# Formats: filter, shelve apart, switch off

A Discogs collection can hold more than vinyl: CDs, cassettes, files (#19, #20). Each **Record** already carried its Discogs formats, as one flat list of names and descriptions. Three tools answer three different needs, and they stack:

1. **Filter** (day to day): a *Format* filter next to genres, styles and decades, on the collection and on the pick. Any ticked value matches. It is **hidden when the collection has a single format**, so a vinyl-only collection sees no change.
2. **Shelves** (always): each format has its own shelves, in every shelving mode, the most numerous format first. A CD is never filed between two LPs. A collection of one format is shelved exactly as before, and its records carry no format at all.
3. **Options** (for good): the options of an Account list the formats of the real collection, all ticked by default. A format that is unticked is left out **everywhere** (collection, picks, daily cards, stats, shelves, sensors), as if those records were not in the collection. Nothing changes on Discogs.

## Decisions

- **The format name is kept apart from the descriptions** (`Record.format_names`: Vinyl, CD, Cassette). `Record.formats` (names and descriptions) stays for the filing rules (Compilation, ADR 0009). The first name is the *primary* format that decides the shelves; a record of several formats is found by any of them in the filter.
- **The filter does not narrow the stats or the daily cards.** They keep showing everything that is switched on: the filter is a view, the option is the lasting choice. This is the same as for genres, which never narrowed the stats either.
- **A switched-off format is a filter at read time** (`Library.records`), not a cache drop. Switching it back on is instant and nothing is fetched again. The option stores what is *off*, so a format that appears on Discogs later is on by default, and a format that is off stays off even when no record has it any more.
- **A record is hidden only when all its formats are off.** A box set of Vinyl and CD stays while either is on.
- **The play log is kept.** Plays of a hidden record are not deleted and come back with it. A hidden record cannot be played (it is not in the collection until switched back on).
- **The "one format, no filter" rule counts the formats that are switched on.**
- **Shelf ranks count inside the format** (`3 / 12` is the third of twelve *CDs* in that section), and the place of a record says its format only when there are several: `CD · Rock · 2 / 5 · BEA`.
