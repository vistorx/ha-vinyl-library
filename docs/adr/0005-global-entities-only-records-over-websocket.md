# No entity per Record; the panel reads Records over WebSocket

The integration exposes only global entities (active **Shelving mode**, counts, **Play** totals, the latest **Pick** and its cover). Individual **Records** are not Home Assistant entities: the panel reads them through the integration's own WebSocket API. Home Assistant's usual pattern is one entity per item, but a Collection of hundreds of **Records** would flood the entity registry for no gain.

## Consequences

- Automations cannot target a single **Record** as an entity; they use services and the latest **Pick** entity instead.
