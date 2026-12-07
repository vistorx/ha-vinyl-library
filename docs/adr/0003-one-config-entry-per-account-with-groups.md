# One config entry per Account, merged through Groups

Each Discogs **Account** is its own Home Assistant config entry with its own API token. Combining **Collections** is done by giving several entries the same **Group** name, not by one entry holding several tokens. We chose this over a single multi-token entry because it follows the usual Home Assistant pattern: each account can be added, removed or re-authenticated on its own.

## Considered Options

- One config entry holding several tokens: rejected because removing or re-authenticating one account would touch the whole entry.

## Consequences

- Reads for picking, stats and rediscovery span every entry in a **Group**. Writes (condition, removal) go to the **Account** that owns the **Record**.
- The same **Release** in two **Accounts** is two **Records**.
