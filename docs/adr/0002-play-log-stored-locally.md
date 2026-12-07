# The Play log is stored by the integration, not in Discogs

Discogs has no place for a series of time-stamped **Plays**, so the full **Play** history lives in the integration's own Home Assistant storage. This is the one deliberate exception to ADR 0001. We did not mirror it into a Discogs custom field (such as "Last played"); that can be added later without changing the log.

## Consequences

- The **Play** history is lost if the integration's storage is lost; it is not recoverable from Discogs.
- A **Play** refers to a **Record** by its Discogs identifiers, so it survives a re-sync.
