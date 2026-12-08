# Dashboard cards show a daily pick per kind, over WebSocket

Two cards (random and rediscovery) show a **Record** all day: the **daily pick**. There is one per **kind** and per scope. It is saved, so a restart changes nothing, and it is replaced every night at a time set per scope (the `time` entity, 04:00 by default), or when someone asks for another one.

Cards read it over the integration's own WebSocket API (`vinyl_library/daily`, `daily_pick`, `daily_played`, and `subscribe_daily` to follow changes), like the panel does (ADR 0005), rather than through entities: a **Record** is not an entity, and a card needs the cover, the shelf and the last **Play**, which attributes carry badly.

- **Marking as played** logs a **Play** once, and any **Play** of that **Record** logged since it was picked (service, panel, notification button) marks it too. A **Play** dated before the pick does not.
- **Another one** never gives the same **Record** when there is a choice.
- **The night pick** is announced on the `vinyl_library_pick` event with `automatic: true`, so a notification is an automation, not a feature of the integration.
- A check runs every minute and picks again where the night pick is due and has not happened (Home Assistant was off at 04:00), so nothing depends on being awake at a precise second.
- The cards are a separate small bundle, added to every page with `add_extra_js_url`, so there is no Lovelace resource to add by hand. The panel stays a separate bundle, loaded only when opened.
- The cards have no filters. The Pick tab keeps its filters for ad hoc picks.
