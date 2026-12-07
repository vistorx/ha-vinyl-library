# Discogs is the source of truth and the database

The **Collection**, **Media condition**, **Sleeve condition** and notes are read from and written to Discogs, using its collection custom fields; Home Assistant keeps only a cache of them. Local storage is used only for data Discogs has no place for. We chose this over a local-first model so that Discogs stays the single place where the collection is edited, with no sync conflicts to resolve.

## Consequences

- Every edit made from Home Assistant (add, remove, change condition) is an API call, subject to the Discogs limit of 60 requests per minute.
- Features that need data Discogs cannot hold (such as a time-stamped listening log) are the exception and must justify local storage.
