# Chrome+

![Chrome+ Icon](assets/icons/icon-128.png)

**Minimalist Manifest V3 Ad & Distraction Blocker.**

[Privacy Policy](#privacy-policy) · [Toggle Reference](#toggle--control-reference) · [Architecture](#architecture) · [Installation](#installation) · [Docs Folder](docs/README.md) · [MIT License](LICENSE)

---

Chrome+ blocks third-party ad network requests, native sponsored posts, search ads, promotional overlays, and optional page clutter with zero telemetry and a compact frosted-glass popup interface.

## Highlights

- **Manifest V3 Network Blocking:** Evaluates local Declarative Net Request rules (`rules/ad-rules.json`) inside Chrome without inspecting request payloads.
- **Sponsored Content & Feed Filtering:** Hides Google Search sponsored cards, Facebook sponsored feed/right-rail units (plus Main-world GraphQL ad stripping), Instagram `Sponsored` posts, X `Promoted` tweets, LinkedIn `Promoted` updates, Amazon sponsored listings, and YouTube ads.
- **All-in-One Frosted Popup:** Manage global filter toggles (**Filters**), per-domain exceptions (**This Site**), and JSON backup/reset plus live DNR status (**Settings**) directly inside one popup.
- **15 Tailored Site Adapters:** Dedicated rules for YouTube, Google Search, Facebook, Instagram, X, Reddit, GitHub, Gmail, Stack Overflow, LinkedIn, Amazon, Wikipedia, Documentation, News, and Blogs.

---

## Privacy Policy

> Source file: [docs/PRIVACY_POLICY.md](docs/PRIVACY_POLICY.md) · **Last updated:** 2026-12-31

### Overview
Chrome+ is built on a strict local-first privacy architecture. The extension does not collect, store on external servers, sell, or transmit your personal data, browsing history, or website content.

### Data Stored Locally on Your Device
Chrome+ stores only your ad-blocking preferences locally inside your browser (`chrome.storage.local`):
- Master blocker switch state (`enabled`)
- Filter category toggles (`adBlocking`, `sponsoredContent`, `recommendedContent`, `promotionalBanners`, `hideSidebars`, `cleanWeb.enabled`)
- Per-website domain exception overrides (`sites`)

None of this data leaves your device or is synced to external servers by Chrome+.

### Third-Party Services & Analytics
Chrome+ includes no analytics, crash reporting, tracking pixels, remote scripts, or third-party SDKs.

### Permissions Explanation
- **Website Access (`http://*/*`, `https://*/*`):** Used solely inside your browser to detect and hide inline ad containers, sponsored posts, promotional overlays, and selected page clutter.
- **Tabs & Scripting:** Used only to detect the active website hostname in the popup and sync updated filter settings to already-open tabs.
- **Declarative Net Request:** Evaluates static ad-domain blocking rules and per-site domain allowlist rules locally inside Chrome without inspecting request payloads or transmitting page content.
- **Storage:** Persists your filter toggles and per-site exceptions locally in `chrome.storage.local`.

### Data Deletion
You can clear all stored preferences and domain exceptions at any time via **Chrome+ Popup → Settings → Reset All**, or by uninstalling the extension.

---

## Toggle & Control Reference

> Source file: [docs/TOGGLES.md](docs/TOGGLES.md)

All Chrome+ controls live inside the compact `380x460` toolbar popup across three tabs: **Filters**, **This Site**, and **Settings**.

### 1. Persistent Header Bar

| Control | Default | What It Does |
| --- | --- | --- |
| **Master Blocker Switch** (`#masterToggle`) | **ON** | Turns Chrome+ **on or off globally** across every website. When switched off, Chrome disables the static `ad_rules` DNR ruleset, displays an `OFF` badge on the toolbar icon, and stops DOM element hiding across open tabs immediately without reloading pages. |

### 2. `Filters` Tab (`Ad & Distraction Filters`)

Each category works independently when the Master Blocker Switch and Rules Engine are enabled:

- **Block network & page ads (`adBlocking`)** — *Default: `ON`*
  - Enables the Manifest V3 static `ad_rules` DNR ruleset to block requests to known third-party ad networks (`doubleclick.net`, `googlesyndication.com`, etc.).
  - Hides generic inline ad containers (`ins.adsbygoogle`, `[id^="google_ads_iframe"]`, `[id^="div-gpt-ad"]`, `[data-google-query-id]`, `#carbonads`, `.adsbycarbon`) plus site-specific ad slots (`ytd-ad-slot-renderer`, `#tads`, `#player-ads`, `shreddit-ad-post`, etc.).
- **Sponsored posts & results (`sponsoredContent`)** — *Default: `ON`*
  - Enables `data-mn-sponsored="true"` on the document root so site adapters and `scanDom` hooks actively detect and hide native sponsored items disguised as organic posts:
    - **Google Search:** `[data-text-ad="1"]`, `.uEierd`, `#tvcap`, and cards containing `Sponsored` / `Sponsored result` labels.
    - **Facebook:** Feed posts & right-rail cards identified by `scanDom`, plus Main-world GraphQL response filtering in `facebook-network.js` (stripping `sponsored_data` feed edges before rendering).
    - **Instagram / X / LinkedIn / Amazon / Gmail:** `Sponsored`, `Ad`, or `Promoted` labeled cards (`article`, `cellInnerDiv`, `.feed-shared-update-v2`, `sp-sponsored-result`, Gmail `.ast` promo rows).
- **Recommended carousels (`recommendedContent`)** — *Default: `OFF`*
  - Hides algorithmic recommendation shelves and discovery widgets such as YouTube Shorts shelves (`ytd-reel-shelf-renderer`, `ytd-rich-shelf-renderer[is-shorts]`), GitHub Explore boxes, Outbrain/Taboola widgets, LinkedIn follow modules, and Stack Overflow `#hot-network-questions`.
- **Promotional banners & popups (`promotionalBanners`)** — *Default: `ON`*
  - Hides self-promotional upsell banners, newsletter bars, app-install prompts, and intrusive overlays such as YouTube mealbar promos, Reddit `xpromo-app-selector`, X Premium upsells (`[data-testid="BottomBar"]`), Stack Overflow consent/promo banners, and Wikipedia `#siteNotice`.
- **Distraction sidebars (`hideSidebars`)** — *Default: `OFF`*
  - Hides supplementary right-hand columns (`#secondary.ytd-watch-flexy`, Facebook `[role="complementary"]`, X `[data-testid="sidebarColumn"]`, Google `#rhs`, Reddit `#right-sidebar-container`, GitHub `.Layout-sidebar`).

### 3. `This Site` Tab (Per-Domain Rules & Exceptions)

- **Enable ad blocker on this site (`site.enabled`)** — *Default: `ON` (inherits global)*
  - Pauses or re-enables **both** network blocking (adding/removing `host` and `www.<host>` in DNR dynamic allow rule `10001` at priority `100`) and DOM filtering for the active tab's hostname.
- **Block sponsored & DOM elements (`site.cleanWebEnabled`)** — *Default: `ON` (inherits global)*
  - Toggles DOM element hiding and GraphQL/feed scanning for the current domain while preserving your domain rule.
- **Reset Site Rules (`#siteResetBtn`)**
  - Removes any custom override for the active domain so it falls back to global Chrome+ settings.
- **Site Exceptions Manager (`#addSiteInput`, `#addSiteBtn`, `#siteRulesList`)**
  - Manually add any hostname (normalized lowercase without `www.` or path) to pause blocking or adjust **Blocker** and **DOM Filter** switches independently per site, or click **Remove** to delete the rule.

### 4. `Settings` Tab (Integrated Inside Popup)

- **Status & Engine Cards:** Displays live **Blocker** status (`Active`/`Paused`), **DNR Rules** ruleset status (`Active`/`Off`), and active **Exceptions** count.
- **Enable filter rules engine (`cleanWeb.enabled`)** — *Default: `ON`*: Switches the filter pipeline off/on across both DNR rules and DOM selectors while preserving individual switch positions.
- **Export JSON / Import JSON:** Exports a portable `.json` backup (`chrome-plus-adblocker-YYYY-MM-DD.json`) of all filter toggles and domain exceptions, or imports and validates a saved JSON configuration (max `2 MB`).
- **Restore Defaults / Reset All:** Restores every toggle to defaults and clears all per-site exceptions.

---

## Architecture

> Source file: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)

Chrome+ runs with zero external runtime network requests across four clean layers:

1. **Declarative Net Request Layer** ([background/service-worker.js](background/service-worker.js), [rules/ad-rules.json](rules/ad-rules.json))
   - Evaluates static rule resource `ad_rules` for third-party ad domains.
   - Dynamically maintains rule ID `10001` (`action.type = 'allow'`, `priority = 100`) for `initiatorDomains` paused under `sites[host]`.
   - Syncs toolbar badge state (`""` active, `"OFF"` paused) and ensures open HTTP/HTTPS tabs attach cleanly on install/startup.
2. **Settings & State Layer** ([storage/storage-manager.js](storage/storage-manager.js))
   - Persists preferences locally in `chrome.storage.local` (`minimal_network_settings_v1`), validates booleans and normalized domain keys, and resolves effective per-host rules via `resolveEffectiveSettings`.
3. **Content Filtering Pipeline** ([content/](content/))
   - **`website-detector.js`**: Classifies hostnames into known site IDs (`youtube`, `google`, `github`, `x`, `instagram`, `facebook`, `reddit`, `gmail`, `stackoverflow`, `linkedin`, `amazon`, `wikipedia`, `docs`, `news`, `blog`, `general`).
   - **`ad-filter.js`**: Injects an adopted stylesheet (`CSSStyleSheet` with `<style id="mn-cleanweb-style">` fallback) hiding generic selectors, active adapter `cleanWebSelectors`, and `data-mn-cw-hidden="true"` nodes.
   - **`adapters/facebook-network.js`**: Runs in the page's `MAIN` world at `document_start` on `*.facebook.com` to strip `sponsored_data` / ad objects from `/api/graphql` responses when `data-mn-cleanweb="true"` and `data-mn-sponsored="true"` are active.
   - **`content.js`**: Applies filtering on load/storage updates, batches `MutationObserver` additions into `requestIdleCallback` scans (using `getAttribute('id')` to guard against SVG `SVGAnimatedString`), and tracks SPA navigations.
4. **Popup UI** ([src/popup/](src/popup/), [popup/popup.html](popup/popup.html))
   - React 19 + Vite single-bundle popup (`380x460`) with a matte frosted-glass design ([popup.css](src/popup/popup.css)) and 3-tab bottom dock.

---

## Installation

```bash
npm install
npm run build
```

1. Open **`chrome://extensions`** in Google Chrome (or Edge/Brave).
2. Enable **Developer mode** in the top-right corner.
3. Click **Load unpacked** and select the generated **`dist/`** folder (or download a prebuilt package from [GitHub Releases](https://github.com/ShadowLegend007/ChromePlus/releases)).
4. Pin **Chrome+** to your toolbar and click its icon on any site.

## License

Licensed under the [MIT License](LICENSE).
