# Chrome+

![Chrome+ Icon](assets/icons/icon-128.png)

**Minimalist Manifest V3 Ad & Distraction Blocker.**

[Privacy Policy](#privacy-policy) · [Toggle Guide](docs/TOGGLES.md) · [Architecture](docs/ARCHITECTURE.md) · [All Docs](docs/README.md) · [MIT License](LICENSE)

---

Chrome+ blocks third-party ad network requests, native sponsored posts, search ads, promotional overlays, and optional page clutter with zero telemetry and a compact frosted-glass popup interface.

## Documentation (`docs/`)

- **[Privacy Policy](docs/PRIVACY_POLICY.md)** — Zero data collection commitment, local storage details, and permission breakdown
- **[Toggle & Control Reference](docs/TOGGLES.md)** — Detailed explanation of every switch, button, filter, and site exception rule
- **[Architecture Overview](docs/ARCHITECTURE.md)** — Manifest V3 design, Declarative Net Request pipeline, and site adapters
- **[Docs Hub](docs/README.md)** — Full documentation index and project structure

## Privacy Policy

> Full policy document: **[docs/PRIVACY_POLICY.md](docs/PRIVACY_POLICY.md)**

Chrome+ is built on a strict **local-first privacy architecture**:

- **Zero Data Collection:** Never collects browsing history, analytics, telemetry, crash logs, or website content.
- **100% Local Storage:** Only your filter switches and domain exception list are saved locally in `chrome.storage.local` — nothing leaves your device.
- **No Remote Code:** All scripts, stylesheets, and DNR rules ship inside the extension bundle.
- **Browser Permissions:**
  - `http://*/*`, `https://*/*` — Hides inline ad slots, sponsored posts, and overlays on visited pages unless paused on a site.
  - `declarativeNetRequest` — Evaluates static ad-domain block rules and per-site domain allow rules locally in Chrome without inspecting payloads.
  - `storage`, `tabs`, `scripting` — Saves settings locally, reads the active domain in the popup, and applies toggle updates to open tabs.

## Features

- **Manifest V3 Network Blocking:** Evaluates static Declarative Net Request rules (`rules/ad-rules.json`) locally inside Chrome.
- **Sponsored Content & Feed Filtering:** Hides Google Search sponsored cards, Facebook sponsored feed/right-rail units (plus Main-world GraphQL ad stripping), Instagram `Sponsored` posts, X `Promoted` tweets, LinkedIn `Promoted` updates, Amazon sponsored listings, and YouTube ads.
- **All-in-One Frosted Popup:** Manage global filter toggles (**Filters**), per-domain exceptions (**This Site**), and JSON backup/reset plus DNR status (**Settings**) directly inside one popup.
- **15 Tailored Site Adapters:** Dedicated rules for YouTube, Google Search, Facebook, Instagram, X, Reddit, GitHub, Gmail, Stack Overflow, LinkedIn, Amazon, Wikipedia, Docs, News, and Blogs.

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

See **[docs/TOGGLES.md](docs/TOGGLES.md)** for full details on every toggle, exception rule, and backup button.

## Quick Install (Unpacked in Chrome)

```bash
npm install
npm run build
```

1. Open `chrome://extensions` in Google Chrome and enable **Developer mode**.
2. Click **Load unpacked** and select the generated `dist/` folder (or download and unzip a release from [GitHub Releases](https://github.com/ShadowLegend007/ChromePlus/releases)).
3. Pin **Chrome+** to the Chrome toolbar and click its icon on any site.

## License

Licensed under the [MIT License](LICENSE).
