# Shelving groups are composed of Discogs genres and styles

Genre shelving first used the first genre Discogs lists on a Record. That is unreliable: Discogs
returns a *set* of genres with no meaningful order (29 % of the Records of the owner's two
collections have several genres, and for 11 of those 41 the first genre contradicts the genre of
the first style). It misfiled Gainsbourg under Jazz, Sade and Daho under Electronic, The Cure under
Electronic, and so on.

We stay inside the Discogs vocabulary (its 15 genres and its styles) but let the owner **compose
groups** from it, in the panel, and we classify in two passes:

1. the first group, by priority, that lists one of the Record's **styles**;
2. otherwise the first group, by priority, that lists **any** of the Record's **genres**.

- **Why two passes:** a style is precise and a genre is broad. Sade is `Soul` + `Jazzdance` but
  carries the genres Electronic, Jazz, Latin, Funk / Soul and Pop. One pass with a single priority
  cannot send Sade to soul and Billy Cobham (Jazz + Funk / Soul, styles Fusion and Jazz-Funk) to
  jazz at the same time.
- **Why the listed order of genres is never used:** it carries no meaning. The priority of the
  groups decides instead, and the owner can change it.
- **Consequence to know:** a style group beats a genre group even if the genre group has a better
  priority. To take its records, edit or switch off the style group.
- **One list for the installation:** the physical shelf is one thing; per-group lists would give
  contradictory orders for the same records.
- **Presets are rebuilt from the code, never frozen in storage:** an update that improves a
  preset reaches everybody who uses it. Only a *Custom* list is stored, as the user saved it.
  Presets: *Groups of Discogs genres and styles* (default) and *Discogs genres only* (one shelf per
  genre, the closest to Discogs). The 0.2 presets *Families across genres* and *Rock only* were
  replaced; their per-record choices are kept.
- **Per-record override:** two records with the same styles land in the same group
  (Dire Straits *Alchemy* and Vanessa Paradis are both "Soft Rock"). Discogs has no field for
  telling them apart, so the choice is stored locally by record key, like Plays (ADR 0002).
- **What no group claims** keeps its own genre section, and a heavy one is still cut by its main
  styles.
