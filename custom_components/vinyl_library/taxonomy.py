"""Which Discogs genre a Discogs style belongs to.

Discogs lists several genres on a Record in no meaningful order, which makes "the first genre" a
poor way to shelve. The styles say more: `Chanson` is Pop, `Soul` is Funk / Soul, `New Wave` is
Rock. This table is only used to *choose among the genres Discogs already lists* on the Record,
never to add one, so a wrong or missing entry cannot put a Record on a shelf it was not filed in.
A style may belong to several genres: the first of them that the Record lists wins.
"""

from __future__ import annotations

R, P, J, E, F, REG, H, C, FW, L, B, S, N = (
    "Rock", "Pop", "Jazz", "Electronic", "Funk / Soul", "Reggae", "Hip Hop", "Classical",
    "Folk, World, & Country", "Latin", "Blues", "Stage & Screen", "Non-Music",
)  # fmt: skip

_BY_GENRE: dict[str, tuple[str, ...]] = {
    R: (
        "Alternative Rock|Arena Rock|Art Rock|Blues Rock|Classic Rock|Country Rock|Folk Rock|"
        "Garage Rock|Glam|Goth Rock|Grunge|Hard Rock|Hardcore|Indie Rock|Math Rock|Mod|New Wave|"
        "Noise|Post-Punk|Post Rock|Power Pop|Prog Rock|Psychedelic Rock|Psychobilly|Punk|"
        "Rock & Roll|Rock Opera|Rockabilly|Shoegaze|Soft Rock|Southern Rock|Space Rock|"
        "Stoner Rock|Surf|Symphonic Rock|Skiffle|Beat|Emo|Oi|Acoustic|Ethereal|Lo-Fi|"
        "Heavy Metal|Black Metal|Death Metal|Doom Metal|Funk Metal|Nu Metal|Speed Metal|"
        "Viking Metal|Thrash|Grindcore|Metalcore|Power Metal|Progressive Metal|Sludge Metal|"
        "Brit Pop|Neofolk"
    ).split("|"),
    P: (
        "Chanson|Europop|Schlager|Vocal|Ballad|Novelty|Enka|J-pop|Karaoke|Music Hall|Bollywood"
    ).split("|"),
    J: (
        "Bop|Hard Bop|Post Bop|Free Jazz|Contemporary Jazz|Modal|Cool Jazz|Swing|Big Band|"
        "Smooth Jazz|Free Improvisation|Dixieland|Ragtime|Soul-Jazz|Gypsy Jazz|Avant-garde Jazz"
    ).split("|"),
    E: (
        "House|Techno|IDM|Ambient|Electro House|Progressive House|Chiptune|Drone|New Beat|"
        "Jungle|Trance|Drum n Bass|Breakbeat|Downtempo|Abstract|Deep House|Tech House|Electro|"
        "Synthwave|Dubstep|Experimental"
    ).split("|"),
    F: "Soul|Funk|Gospel|Boogie|P.Funk|Rhythm & Blues|Doo Wop|Rhythm & Blues".split("|"),
    REG: "Roots Reggae|Dub|Reggae|Rocksteady|Dancehall|Lovers Rock|Ragga|Soca|Ska".split("|"),
    H: "Hardcore Hip-Hop|Boom Bap|Pop Rap|Conscious|Trap|Gangsta|Hip Hop|Instrumental".split("|"),
    C: (
        "Classical|Late Romantic|Lied|Orchestra|Neo-Classical|Modern|Baroque|Romantic|Opera|"
        "Choral|Contemporary|Impressionist|Renaissance|Medieval"
    ).split("|"),
    FW: (
        "Folk|Country|African|Raï|Celtic|Flamenco|Fado|Bluegrass|Tribal|Polka|Afrobeat|Highlife"
    ).split("|"),
    L: "Salsa|Latin|Cumbia|Tango|Samba|Mambo|Bolero".split("|"),
    B: "Delta Blues|Country Blues|Electric Blues|Chicago Blues|Texas Blues|Piano Blues".split("|"),
    S: "Soundtrack|Score|Musical|Theme|Anison".split("|"),
    N: "Comedy|Audiobook|Dialogue|Spoken Word|Interview|Monolog|Radioplay".split("|"),
}

# Styles Discogs files under several genres, in the order we prefer them.
_SHARED: dict[str, tuple[str, ...]] = {
    "Pop Rock": (R, P),
    "Indie Pop": (P, R),
    "Synth-pop": (P, E),
    "Reggae-Pop": (REG, P),
    "Parody": (P, R),
    "Easy Listening": (P, J),
    "Lounge": (J, P, E),
    "Disco": (F, E),
    "Jazzdance": (F, J),
    "Fusion": (J, R),
    "Jazz-Rock": (J, R),
    "Jazz-Funk": (J, F),
    "Latin Jazz": (J, L),
    "Afro-Cuban Jazz": (J, L),
    "Bossa Nova": (L, J),
    "Avantgarde": (R, E),
    "Industrial": (E, R),
    "Calypso": (REG, FW),
    "Video Game Music": (S, E),
    "Ska": (REG, R),
}

STYLE_GENRES: dict[str, tuple[str, ...]] = {
    style: (genre,) for genre, styles in _BY_GENRE.items() for style in styles
}
STYLE_GENRES.update(_SHARED)


def primary_genre(styles: tuple[str, ...], genres: tuple[str, ...]) -> str | None:
    """The genre of the first style that points to one of the genres the Record lists."""
    listed = set(genres)
    for style in styles:
        for genre in STYLE_GENRES.get(style, ()):
            if genre in listed:
                return genre
    return None
