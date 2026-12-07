# Shelving families cut across genres, one list for the installation

Genre shelving used to split only a heavy genre (over 30 % of the library), and the only family
logic was built in for Rock. That put French chanson next to rock because Discogs files many of
these records under Rock, which is not how the owner shelves them.

We now shelve by **Families**: named groups of Discogs styles that can span genres. They are
editable in the panel (name, styles, priority, on/off, order), come with two presets, and are
stored in one list for the whole installation.

- **Why one global list:** the physical shelf is one thing; per-group lists would give two
  contradictory orders for the same records.
- **Why styles, not a free-form rule language:** Discogs styles are already the vocabulary of the
  data. Anything fancier would be hard to explain and to edit on a phone.
- **Why a priority number separate from shelf order:** "chanson wins over alternative rock" is
  a different question from "which shelf comes first".
- **Why per-record overrides:** a family list will never be right for every record
  (Dire Straits' *Love Over Gold*). Discogs has no field for it, so the override is stored locally by
  record key, like Plays (ADR 0002).
- **Presets:** *Families across genres* (default) and *Rock only* (the 0.1.3 behaviour, families
  applied only inside a genre over 30 %).
- **Not changed:** a heavy genre no family covers is still cut by its main styles.
- **Presets are rebuilt from the code, never frozen in storage:** an update that improves a
  preset (new families, fixed styles) reaches everybody who uses it. Only a *Custom* list is stored
  and kept as the user saved it.
- **Limit that stays:** two records with the same styles land in the same family
  (Dire Straits *Alchemy* and Vanessa Paradis are both only "Soft Rock"). Telling them apart is what
  the per-record override is for.
