# Records are filed like in a record shop, with a trigram that can be corrected

Artist mode follows the rules a record shop uses, applied the same way everywhere (shelves, collection list, rediscovery):

- A leading article is ignored: *The Beatles* under B, *Les Rita Mitsouko* under R. A word that only starts like an article (*Lemon Jelly*, *A-ha*) is left alone.
- A **person** goes under the **last word** of the name, particles included in the given names: *Antoine de Saint-Exupéry* under S, *Ludwig van Beethoven* under B. A **group** goes under its name as written.
- Names that start with a digit form a shelf "0–9" before A.
- **Compilations** (artist "Various") and **soundtracks** (style "Soundtrack") are two shelves at the end, so they do not break the order by artist. In the other modes they stay in their own shelf, last. The Discogs format "Compilation" is *not* used: Discogs puts it on the anthologies and posthumous albums of a single artist (20 of 138 records in the first collection checked: Miles Davis, Hendrix, Gainsbourg...), who stay under his name.
- **Classical** records go under the **composer** (the Discogs credit "Composed By"); without one, under the artist shown.
- Inside an artist, albums go from the oldest to the newest.

The **trigram** (three letters or digits of the sort name) is the key written on the shelf. It is shown wherever a record is placed. Inside a shelf records are ordered by trigram, then full sort name, then year, then title.

**Who is a person.** Discogs has no such field. The artist page does answer it: a member list means a group, a real name or a list of groups means a person. This costs one request per artist (and one per classical record for the composer), so it is done in the background, 25 at a time every two minutes, and each answer is kept for good. Until an artist is known he is filed as written; nothing waits for Discogs, and a Discogs that is down only delays the answers. Checked against 25 artists of a real collection: 23 answered correctly, two have no data at all on Discogs and stay as written.

**Corrections.** An administrator can change the sort name or force the trigram, from a record's sheet or from the "Artists" view of the Shelving tab, which lists every artist in shelf order. A correction is for the artist (all his albums at once) and can be removed to go back to the automatic value. Discogs has no field for it, so it is kept in Home Assistant (`vinyl_library.sorting`), next to what was learned about artists. It follows ADR 0001: Discogs stays the source of the data; only this local choice is ours.
