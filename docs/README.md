# Chrome+ Documentation

Welcome to the **Chrome+** documentation directory. Chrome+ is a lightweight Manifest V3 Chrome extension focused exclusively on network ad blocking, sponsored content removal, and modular distraction filtering inside a single frosted-glass popup.

## Contents

- [TOGGLES.md](TOGGLES.md) — Detailed reference of what every toggle, switch, button, and domain rule does
- [ARCHITECTURE.md](ARCHITECTURE.md) — Technical breakdown of `manifest.json`, service worker DNR syncing, storage schema, content scripts, and site adapters
- [PRIVACY_POLICY.md](PRIVACY_POLICY.md) — Local-only storage policy and browser permission justifications
- [CHROMEWEBSTORE.md](CHROMEWEBSTORE.md) — Store listing copy, icon sizes, and reviewer notes
- [TESTING.md](TESTING.md) — Build pipeline, syntax checks, static MV3 checks, and headless Chrome E2E verification

## Repository Layout

- [../manifest.json](../manifest.json) — Manifest V3 extension definition (no standalone `options_page`)
- [../vite.config.mjs](../vite.config.mjs) — React/Vite popup build configuration and static asset copier
- [../popup/popup.html](../popup/popup.html) — Extension popup entry HTML
- [../src/](../src/) — React UI components (`popup/` & `shared/`)
- [../background/service-worker.js](../background/service-worker.js) — DNR ruleset & dynamic per-site allowlist management
- [../storage/storage-manager.js](../storage/storage-manager.js) — Settings sanitization, per-site override resolution, and JSON export/import
- [../content/](../content/) — Website detector, DOM filter engine (`ad-filter.js`), content orchestrator (`content.js`), and site adapters (`adapters/`)
- [../rules/ad-rules.json](../rules/ad-rules.json) — Static Declarative Net Request domain blocking rules
- [../assets/icons/](../assets/icons/) — Rounded PNG icons (`16x16`, `32x32`, `48x48`, `128x128`)
- [../LICENSE](../LICENSE) — MIT License
