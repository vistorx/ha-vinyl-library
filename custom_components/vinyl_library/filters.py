"""The filters of the collection and of the pick: genres, styles, owners, decades, formats.

Within one filter any ticked value matches; different filters narrow each other down.
"""

from __future__ import annotations

from collections import Counter
from collections.abc import Callable
from dataclasses import dataclass
from typing import Any

from .genres import genre_matches, is_shown_last
from .models import Record

MAX_VALUES = 100
UNKNOWN_DECADE = 0  # the Records Discogs gives no year to


def decade_of(record: Record) -> int:
    return record.year // 10 * 10 if record.year else UNKNOWN_DECADE


@dataclass(frozen=True, slots=True)
class Filters:
    genres: tuple[str, ...] = ()  # a Discogs name or its friendly name, in any case
    styles: tuple[str, ...] = ()
    owners: tuple[str, ...] = ()  # Discogs account ids
    decades: tuple[int, ...] = ()  # 1970 for the 1970s, 0 for no year
    formats: tuple[str, ...] = ()  # Discogs format names: Vinyl, CD, Cassette...
    query: str = ""
    year: int | None = None  # exact year, for panels older than the decade choice

    @classmethod
    def from_message(cls, msg: dict[str, Any]) -> Filters:
        """Read the filters of a request; the single-value keys of older panels still count."""
        genres = [*msg.get("genres", ()), *([msg["genre"]] if msg.get("genre") else [])]
        styles = [*msg.get("styles", ()), *([msg["style"]] if msg.get("style") else [])]
        decades = [*msg.get("decades", ())]
        if msg.get("decade") is not None:
            decades.append(msg["decade"])
        return cls(
            genres=tuple(genres),
            styles=tuple(styles),
            owners=tuple(msg.get("owners", ())),
            decades=tuple(decades),
            formats=tuple(msg.get("formats", ())),
            query=msg.get("query", ""),
            year=msg.get("year"),
        )

    def matches(self, record: Record) -> bool:
        if self.genres and not any(genre_matches(record.genres, g) for g in self.genres):
            return False
        if self.styles:
            have = {s.casefold() for s in record.styles}
            if not have & {s.casefold() for s in self.styles}:
                return False
        if self.owners and record.account_id not in self.owners:
            return False
        if self.decades and decade_of(record) not in self.decades:
            return False
        if self.formats:
            have = {f.casefold() for f in record.format_names}
            if not have & {f.casefold() for f in self.formats}:
                return False
        if self.year is not None and record.year != self.year:
            return False
        if self.query:
            wanted = self.query.casefold()
            if wanted not in record.title.casefold() and wanted not in record.artist.casefold():
                return False
        return True


def facets(records: list[Record], owner_name: Callable[[Record], str]) -> dict[str, list[dict]]:
    """What can be ticked: only what exists in these Records, with how many of them."""
    genres = Counter(g for r in records for g in r.genres)
    styles = Counter(s for r in records for s in r.styles)
    decades = Counter(decade_of(r) for r in records)
    formats = Counter(f for r in records for f in r.format_names)
    owners: dict[str, tuple[str, int]] = {}
    for record in records:
        if record.account_id in owners:
            label, count = owners[record.account_id]
        else:  # the name is looked up once per account, not once per record
            label, count = owner_name(record), 0
        owners[record.account_id] = (label, count + 1)
    return {
        "genres": [
            {"value": g, "count": genres[g]}
            for g in sorted(genres, key=lambda g: (is_shown_last(g), g.casefold()))
        ],
        "styles": [{"value": s, "count": styles[s]} for s in sorted(styles, key=str.casefold)],
        "owners": [
            {"value": account, "label": label, "count": count}
            for account, (label, count) in sorted(
                owners.items(), key=lambda kv: kv[1][0].casefold()
            )
        ],
        "formats": [
            {"value": f, "count": formats[f]}
            for f in sorted(formats, key=lambda f: (-formats[f], f.casefold()))
        ],
        "decades": [
            {"value": d, "count": decades[d]}
            for d in sorted(decades, key=lambda d: (d == UNKNOWN_DECADE, d))
        ],
    }
