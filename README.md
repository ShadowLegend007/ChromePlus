# Chrome+

![Chrome+ Icon](assets/icons/icon-128.png)

**Minimalist Manifest V3 Ad & Distraction Blocker.**

Chrome+ blocks third-party ad network requests, native sponsored posts, search ads, promotional overlays, and optional page clutter with zero telemetry and a compact frosted-glass popup interface.

## Highlights

- **Manifest V3 Network Blocking**: Blocks third-party ad requests locally using Declarative Net Request (`rules/ad-rules.json`) without inspecting request payloads.
- **Sponsored Content & Feed Filtering**: Hides Google Search sponsored cards, Facebook sponsored feed/right-rail units (plus Main-world GraphQL ad stripping), Instagram `Sponsored` posts, X `Promoted` tweets, LinkedIn `Promoted` updates, Amazon sponsored listings, and YouTube ads.
- **All-in-One Frosted Popup**: Manage global filter toggles (**Filters**), per-domain exceptions (**This Site**), and JSON backup/reset plus DNR status (**Settings**) directly inside one popup.
- **Site-Aware Adapters**: Built-in ad & clutter selectors across 15 site categories (`youtube`, `google`, `facebook`, `instagram`, `x`, `reddit`, `github`, `gmail`, `stackoverflow`, `linkedin`, `amazon`, `wikipedia`, `docs`, `news`, `blog`).

## Quick Install (Unpacked in Chrome)

```bash
npm install
npm run build
```

1. Open `chrome://extensions` in Google Chrome and enable **Developer mode**.
2. Click **Load unpacked** and select the generated `dist/` folder.
3. Pin **Chrome+** to the Chrome toolbar and click its icon on any site.

## Toggle Overview

| Location | Toggle / Control | Default | Effect |
| --- | --- | --- | --- |
| **Header** | Master Toggle | ON | Enables/pauses Chrome+ network + DOM blocking globally |
| **Filters** | Block network & page ads | ON | Controls DNR `ad_rules` + generic DOM ad containers |
| **Filters** | Sponsored posts & results | ON | Hides labeled/detected sponsored cards & GraphQL ads |
| **Filters** | Recommended carousels | OFF | Hides Shorts shelves, Explore modules & recommendation widgets |
| **Filters** | Promotional banners & popups | ON | Hides upsell dialogs, app promos, and consent/newsletter bars |
| **Filters** | Distraction sidebars | OFF | Hides supplementary right rails across supported sites |
| **This Site** | Enable ad blocker on this site | ON | Pauses/resumes DNR allowlist exception + DOM blocking on current domain |
| **This Site** | Block sponsored & DOM elements | ON | Toggles DOM & feed scanning on current domain |
| **Settings** | Enable filter rules engine | ON | Master switch for the filter pipeline (`cleanWeb.enabled`) |

For detailed explanations of every toggle, button, and domain rule, see [docs/TOGGLES.md](docs/TOGGLES.md).

## Documentation (`docs/`)

- [docs/README.md](docs/README.md) — Documentation hub & quick project map
- [docs/TOGGLES.md](docs/TOGGLES.md) — Complete guide to every popup toggle and control
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) — Manifest V3 design, DNR pipeline, and content scripts
- [docs/PRIVACY_POLICY.md](docs/PRIVACY_POLICY.md) — Local-first privacy commitment & permissions
- [docs/CHROMEWEBSTORE.md](docs/CHROMEWEBSTORE.md) — Store listing metadata & asset checklist
- [docs/TESTING.md](docs/TESTING.md) — Verification steps and observed Chrome check results

## License

Licensed under the [MIT License](LICENSE).
