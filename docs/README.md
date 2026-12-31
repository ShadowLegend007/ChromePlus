# Chrome+ Documentation

Documentation for **Chrome+**, a minimalist Manifest V3 Chrome ad and distraction blocker.

## Guides

- **[PRIVACY_POLICY.md](PRIVACY_POLICY.md)** — Local-first privacy policy, data storage details, and browser permission justifications
- **[TOGGLES.md](TOGGLES.md)** — Complete guide explaining every switch, filter category, and per-site domain rule
- **[ARCHITECTURE.md](ARCHITECTURE.md)** — Technical overview of `manifest.json`, DNR rules, service worker, storage schema, and content adapters

## Repository Layout

- [../manifest.json](../manifest.json) — Manifest V3 extension definition
- [../vite.config.mjs](../vite.config.mjs) — Vite + React popup build configuration
- [../popup/popup.html](../popup/popup.html) — Extension popup entry HTML
- [../src/](../src/) — React popup UI components (`popup/` & `shared/`)
- [../background/service-worker.js](../background/service-worker.js) — DNR ruleset & per-site allowlist syncing
- [../storage/storage-manager.js](../storage/storage-manager.js) — Settings validation, domain resolution, and JSON export/import
- [../content/](../content/) — Website detector, DOM filter engine, orchestrator, and site adapters (`adapters/`)
- [../rules/ad-rules.json](../rules/ad-rules.json) — Static Declarative Net Request ad-domain block rules
- [../assets/icons/](../assets/icons/) — Rounded PNG icons (`16x16`, `32x32`, `48x48`, `128x128`)
- [../LICENSE](../LICENSE) — MIT License
