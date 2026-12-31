# Chrome Web Store Listing — Chrome+

> Last Updated: 2026-12-31

## Store Listing

**Extension Name**
Chrome+

**Short Description**
Minimalist Manifest V3 ad blocker that removes network ads, sponsored posts, promotional banners, and page clutter.

**Detailed Description**
Browse faster without ads or visual clutter. Chrome+ combines Manifest V3 Declarative Net Request network ad blocking with site-aware sponsored post filtering inside a compact frosted-glass popup.

FEATURES
- Network & DOM Ad Blocking — Evaluates local Declarative Net Request rules to block third-party ad requests and hides generic inline ad slots across websites.
- Sponsored Post Filtering — Detects and hides sponsored content across Google Search, Facebook (feed, right rail, and GraphQL responses), Instagram, X, LinkedIn, Amazon, and more.
- Modular Clutter Controls — Independent toggles for network/page ads, sponsored placements, recommended carousels, promotional banners, and distraction sidebars.
- All-in-One Popup Dashboard — Manage filter toggles, per-site rules, domain exceptions, JSON backup/import, and privacy details inside one popup.

**Category**
Productivity

**Single Purpose**
Block third-party ad requests, sponsored listings, promotional banners, and page clutter across visited websites.

**Primary Language**
English

## Store Assets

| Asset | Dimensions | Status | Filename |
| --- | --- | --- | --- |
| Toolbar Icon | 16x16 PNG | Ready | `assets/icons/icon-16.png` |
| Toolbar Retina Icon | 32x32 PNG | Ready | `assets/icons/icon-32.png` |
| Extension Page Icon | 48x48 PNG | Ready | `assets/icons/icon-48.png` |
| Store Icon | 128x128 PNG | Ready | `assets/icons/icon-128.png` |

## Permissions Justification

| Permission | Justification |
| --- | --- |
| `storage` | Stores filter toggles and per-site domain exceptions locally in `chrome.storage.local`. |
| `tabs` | Reads the active tab's URL in the popup so per-site rules apply to the current domain. |
| `scripting` | Injects ad-filtering content scripts into already-open tabs right after installation without forcing page reloads. |
| `declarativeNetRequest` | Applies static ad-domain block rules and dynamic per-site allowlist rules locally at the browser network layer. |
| `http://*/*`, `https://*/*` | Allows DOM ad and sponsored-content filtering scripts to run on visited websites unless paused by the user. |
