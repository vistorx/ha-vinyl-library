# The interface is a sidebar panel built with Lit, bundle committed

Browsing, picking, logging a **Play**, adding a **Record** and viewing the shelving detail happen in a custom sidebar panel registered by the integration itself, so it appears without any dashboard setup. It is a Lit and TypeScript web component built with Vite, and the compiled bundle is committed under `custom_components/vinyl_library/frontend/` so that installing through HACS needs no build step. Lovelace cards come later, for single features.

## Consequences

- The repository carries a JavaScript toolchain (source in `frontend/`) alongside the Python integration.
- The committed bundle must be rebuilt whenever the frontend source changes.
