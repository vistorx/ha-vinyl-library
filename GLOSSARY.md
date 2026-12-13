# Vinyl Library

Home Assistant integration that turns a Discogs vinyl collection into entities and services: browse it, pick a record to play, log what was played, and rediscover forgotten records.

## Language

**Account**:
A Discogs user account, authenticated by one API token. An installation can hold several **Accounts**.
_Avoid_: User, profile

**Collection**:
The set of **Records** owned by one **Account**.
_Avoid_: Library, catalogue, shelf

**Release**:
An edition in the Discogs catalogue (a specific pressing of an album), shared by everyone who owns it.
_Avoid_: Album, title, master

**Record**:
One physical copy of a **Release** owned by an **Account** and belonging to its **Collection**. Owning two copies of the same **Release** means two **Records**.
_Avoid_: Album, disc, copy, item

**Media condition**:
The Goldmine grade of the vinyl itself, as defined by Discogs (Mint to Poor).
_Avoid_: Vinyl condition, record condition

**Sleeve condition**:
The Goldmine grade of the sleeve, as defined by Discogs (Mint to Poor, plus Generic and No Cover).
_Avoid_: Cover condition

**Group**:
A named set of **Accounts** whose **Collections** are combined for picking, stats and rediscovery. An **Account** outside any **Group** stays separate.
_Avoid_: Merge, pool

**Play**:
One logged listening of one **Record**, with a timestamp. It carries no side and spans no other **Record**.
_Avoid_: Session, listen, spin

**Shelving mode**:
The rule used to order **Records** for storage (for example by artist or by genre). One mode is active at a time.
_Avoid_: Sort order, shelf layout

**Family** (shown to users as a shelf, or an optional shelf, _rayon_):
A named set of Discogs **styles** and **genres** that gets one section in genre **Shelving mode**. By default there is one **Family** per Discogs genre; optional ones (French chanson, metal, jazz bop, ...) are off until switched on. A **Record** goes to the first switched-on optional **Family** that lists one of its styles; otherwise to the **Family** of its genre. The order Discogs lists a **Record**'s genres in carries no meaning and is never used. A **Record** can be put on a **Family** by hand.
_Avoid_: Category, bucket, tag, group

**Format**: the Discogs format *name* of a **Record** (Vinyl, CD, Cassette, File), apart from its descriptions (LP, Album, Compilation). Each format has its own shelves; the owner can filter by format or switch a format off in the options of an **Account** (ADR 0010).

**Pick**:
A **Record** chosen at random and proposed for listening. A **Pick** does not create a **Play**; the listening is confirmed separately.
_Avoid_: Draw, suggestion, random

**Rediscovery pool**:
The **Records** eligible for a rediscovery **Pick**: those with no **Play**, plus those whose last **Play** is among the oldest (a configurable share of the library size).
_Avoid_: Forgotten records, backlog

**Daily pick**:
The **Record** a card shows for one kind (random or rediscovery) in one scope. It stays until another is asked for and is replaced every night. Marking it as played creates one **Play** and puts a green border on the card.
_Avoid_: Suggestion, record of the day

**Sort name**:
The name a **Record** is filed under: the artist without a leading article (The, A, An, Les, Le, La, L', Los, Las, El, Die, Der, Das); for a person, the family name first ("Davis, Miles"), where the family name is the last word; for a group, the name as written. For a classical **Record**, the composer when Discogs credits one. Compilations and soundtracks have none and form two shelves of their own, at the end.
_Avoid_: Sort key, artist sort

**Trigram**:
The first three letters or digits of the **Sort name**, upper case, without accents ("DAV", "BEA", "100"). It is written wherever a **Record** is placed, ranks the **Records** inside a shelf, and an administrator can correct it for an artist; the correction applies to all the artist's **Records** and is kept in Home Assistant, not in Discogs.
_Avoid_: Code, abbreviation, key
