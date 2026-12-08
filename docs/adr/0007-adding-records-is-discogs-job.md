# Adding records is Discogs' job, not Home Assistant's

The integration does not add records. Discogs already does it well (barcode scan, catalogue number, community database, folders), and a copy inside Home Assistant would be a worse version of it that we would have to keep up with. A **Record** added on Discogs shows up here at the next refresh (every 6 hours, or on demand).

Removed with this decision: the Add tab, the barcode scanner, the `search_releases` and `add_record` WebSocket commands and services. Editing the grades and notes and removing a **Record** stay: they act on a Record that already exists in the collection.

The browse and pick filters are shared and are filled from the **Records** themselves (`vinyl_library/facets`), so they only offer what exists.
