# Genre shelving: Discogs genres by default, optional shelves on top

Shelving by "the first genre Discogs lists" is unreliable: Discogs returns a *set* of genres with no
meaningful order (29 % of the owner's records have several, and for 11 of those 41 the first genre
contradicts the genre of the first style). It misfiled Gainsbourg under Jazz, Sade and Daho under
Electronic, The Cure under Electronic.

The extension must work for anybody with no setup, so:

- **Default: the Discogs genres, nothing to configure.** One shelf per genre, alphabetical, artists
  A–Z inside, with the first and last letter of a long shelf. Non-Music, Children's and Brass &
  Military share an "Other" shelf shown last.
- **The right genre for a record comes from its styles** (`taxonomy.py`). A style points to the
  genre it belongs to, and is only used to *choose among the genres Discogs already lists*, never to
  add one. With no usable style, the best-ranked listed genre wins. A wrong or missing entry
  therefore cannot put a record on a shelf it was not filed under.
- **Optional shelves, one switch each** (about 20): French chanson, metal, jazz by period, ... They
  take precedence over the genre shelves, the more specific first. Each shelf sits next to its genre
  and shows how many records it would take, so that switching it on is an informed choice. Taste is
  never imposed: they are all off for a new installation.
- **Per-record choice:** two records with the same styles land on the same shelf (Dire Straits
  *Alchemy* and Vanessa Paradis are both only "Soft Rock"). Discogs has no field to tell them apart,
  so the choice is stored locally by record key (like Plays, ADR 0002) and always honoured.
- **Advanced:** an administrator can replace everything by a custom list (name, genres, styles,
  priority). Styles are checked before genres.
- **Storage:** only the switches, the record choices and a custom list are stored. The shelves
  themselves are rebuilt from the code, so an update that adds or improves one reaches everybody.
- **Known limit:** the first style that points to a listed genre decides, so a record whose first
  style belongs to a minor genre can land there (The Clash, *Sandinista!*, starts with Dub:
  Reggae). The shelf switches or the per-record choice fix it.
