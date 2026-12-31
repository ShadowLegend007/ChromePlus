# Chrome+ Architecture

Chrome+ is built as a lightweight Manifest V3 extension with zero external network dependencies at runtime.

## Component Overview

1. **Declarative Net Request Layer ([background/service-worker.js](../background/service-worker.js), [rules/ad-rules.json](../rules/ad-rules.json))**
   - Evaluates static rule resource `ad_rules` for third-party ad domains.
   - Dynamically maintains rule ID `10001` (`action.type = 'allow'`, `priority = 100`) containing `initiatorDomains` for websites paused under `sites[host]`.
   - Updates the extension toolbar badge (`""` when active, `"OFF"` when globally paused) and ensures open HTTP/HTTPS tabs have content scripts attached on install/startup.

2. **Settings & State Layer ([storage/storage-manager.js](../storage/storage-manager.js))**
   - Persists preferences in `chrome.storage.local` under key `minimal_network_settings_v1`.
   - Sanitizes booleans (`enabled`, `cleanWeb.{enabled,adBlocking,sponsoredContent,recommendedContent,promotionalBanners,hideSidebars}`) and normalized domain keys inside `sites`.
   - Resolves per-hostname effective configuration via `resolveEffectiveSettings(settings, hostname)`.

3. **Content Filtering Pipeline ([content/](../content/))**
   - **`website-detector.js`**: Classifies hostname into known site IDs (`youtube`, `google`, `github`, `x`, `instagram`, `facebook`, `reddit`, `gmail`, `stackoverflow`, `linkedin`, `amazon`, `wikipedia`, `docs`, `news`, `blog`, `general`) while ignoring restricted browser schemes.
   - **`ad-filter.js`**: Injects an adopted stylesheet (`CSSStyleSheet`, falling back to `<style id="mn-cleanweb-style">`) applying `display: none !important` to generic selectors, active adapter `cleanWebSelectors`, and elements flagged with `data-mn-cw-hidden="true"`. Syncs `data-mn-cleanweb`, `data-mn-sponsored`, and `data-mn-hide-sidebars` on `document.documentElement`.
   - **`adapters/facebook-network.js`**: Runs in the page's `MAIN` world at `document_start` on `*.facebook.com` to filter `sponsored_data` / ad objects from `/api/graphql` responses whenever `data-mn-cleanweb="true"` and `data-mn-sponsored="true"` are active.
   - **`content.js`**: Orchestrates `AdFilter.apply` on load/storage changes, coalesces `MutationObserver` additions into `requestIdleCallback` batches for `AdFilter.scan` (using `hasMnId` via `getAttribute('id')` to avoid SVG `SVGAnimatedString` errors), and handles SPA navigation events (`popstate`, `hashchange`, `yt-navigate-finish`, `navigation.navigatesuccess`, `MN_URL_CHANGED`).

4. **Popup UI ([src/popup/](../src/popup/), [popup/popup.html](../popup/popup.html))**
   - React 19 + Vite single-bundle popup (`380x460`) styled with a matte frosted-glass surface (`popup.css`) and 3-tab bottom dock (`Filters`, `This Site`, `Settings`).
