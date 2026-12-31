# Chrome+ Toggle & Control Reference

All Chrome+ controls live inside the compact `380x460` toolbar popup across three tabs: **Filters**, **This Site**, and **Settings**.

## 1. Persistent Header Bar

- **Master Blocker Switch (`#masterToggle`)**
  - **Default:** `ON`
  - **What it does:** Turns Chrome+ **on or off globally** across every website. When switched off:
    - Chrome disables the static `ad_rules` Declarative Net Request ruleset and clears any blocking badge to show `OFF` on the extension toolbar icon.
    - All DOM element hiding and sponsored-post scanning stop on open tabs immediately without reloading pages.

## 2. `Filters` Tab (`Ad & Distraction Filters`)

Each category works independently when the Master Blocker Switch and Rules Engine are enabled:

- **Block network & page ads (`adBlocking`)** — *Default: `ON`*
  - Enables the Manifest V3 static `ad_rules` DNR ruleset to block requests to known third-party ad networks (`doubleclick.net`, `googlesyndication.com`, etc.).
  - Hides generic inline ad containers (`ins.adsbygoogle`, `[id^="google_ads_iframe"]`, `[id^="div-gpt-ad"]`, `[data-google-query-id]`, `#carbonads`, `.adsbycarbon`) plus site-specific ad slots (`ytd-ad-slot-renderer`, `#tads`, `#player-ads`, `shreddit-ad-post`, etc.).

- **Sponsored posts & results (`sponsoredContent`)** — *Default: `ON`*
  - Enables `data-mn-sponsored="true"` on the document root so site adapters and `scanDom` hooks actively detect and hide native sponsored items that disguise themselves as organic posts:
    - **Google Search:** `[data-text-ad="1"]`, `.uEierd`, `#tvcap`, and cards containing exact `Sponsored` / `Sponsored result` labels.
    - **Facebook:** Feed posts & right-rail cards identified by `scanDom`, plus Main-world GraphQL response filtering in `facebook-network.js` (stripping `sponsored_data` feed edges before rendering).
    - **Instagram / X / LinkedIn / Amazon / Gmail:** `Sponsored`, `Ad`, or `Promoted` labeled cards (`article`, `cellInnerDiv`, `.feed-shared-update-v2`, `sp-sponsored-result`, Gmail `.ast` promo rows).

- **Recommended carousels (`recommendedContent`)** — *Default: `OFF`*
  - Hides algorithmic recommendation shelves and discovery widgets such as YouTube Shorts shelves (`ytd-reel-shelf-renderer`, `ytd-rich-shelf-renderer[is-shorts]`), GitHub Explore boxes, Outbrain/Taboola widgets, LinkedIn follow modules, and Stack Overflow `#hot-network-questions`.

- **Promotional banners & popups (`promotionalBanners`)** — *Default: `ON`*
  - Hides self-promotional upsell banners, newsletter bars, app-install prompts, and intrusive overlays such as YouTube mealbar promos, Reddit `xpromo-app-selector`, X Premium upsells (`[data-testid="BottomBar"]`), Stack Overflow consent/promo banners, and Wikipedia `#siteNotice`.

- **Distraction sidebars (`hideSidebars`)** — *Default: `OFF`*
  - Hides supplementary right-hand columns (`#secondary.ytd-watch-flexy`, Facebook `[role="complementary"]`, X `[data-testid="sidebarColumn"]`, Google `#rhs`, Reddit `#right-sidebar-container`, GitHub `.Layout-sidebar`).

## 3. `This Site` Tab (Per-Domain Rules & Exceptions)

- **Enable ad blocker on this site (`site.enabled`)** — *Default: `ON` (inherits global)*
  - Pauses or re-enables **both** network blocking (by adding/removing `host` and `www.<host>` to DNR dynamic allow rule `10001` with priority `100`) and DOM filtering for the active tab's hostname.

- **Block sponsored & DOM elements (`site.cleanWebEnabled`)** — *Default: `ON` (inherits global)*
  - Toggles DOM element hiding and GraphQL/feed scanning for the current domain while keeping your exception rule stored.

- **Reset Site Rules (`#siteResetBtn`)**
  - Removes any custom per-site override for the active domain so it inherits global Chrome+ settings again.

- **Site Exceptions Manager (`#addSiteInput`, `#addSiteBtn`, `#siteRulesList`)**
  - Add any hostname manually (normalized lowercase without `www.` or path) to pause blocking on that site or toggle its **Blocker** and **DOM Filter** switches individually, or click **Remove** to delete the override.

## 4. `Settings` Tab (Integrated Inside Popup)

- **Status & Engine Cards**
  - Displays live extension **Blocker** status (`Active`/`Paused`), **DNR Rules** ruleset status (`Active`/`Off` queried via `MN_GET_DNR_STATUS`), and active **Exceptions** count.
- **Enable filter rules engine (`cleanWeb.enabled`)** — *Default: `ON`*
  - Switches the filter engine off/on across both DNR rules and DOM selectors while preserving individual filter switch positions.
- **Export JSON / Import JSON**
  - Downloads a portable JSON snapshot (`chrome-plus-adblocker-YYYY-MM-DD.json`) of all filter settings and site overrides, or validates and restores an imported JSON backup (max `2 MB`).
- **Restore Defaults / Reset All**
  - Restores every global filter switch to its default state and removes all per-site domain exceptions.
