# Privacy Policy for Chrome+

**Last updated:** 2026-12-31

## Overview

Chrome+ is built on a strict local-first privacy architecture. The extension does not collect, store on external servers, sell, or transmit your personal data, browsing history, or website content.

## Data Stored Locally on Your Device

Chrome+ stores only your ad-blocking preferences locally inside your browser (`chrome.storage.local`):

- Master blocker switch state (`enabled`)
- Filter category toggles (`adBlocking`, `sponsoredContent`, `recommendedContent`, `promotionalBanners`, `hideSidebars`, `cleanWeb.enabled`)
- Per-website domain exception overrides (`sites`)

None of this data leaves your device or is synced to external servers by Chrome+.

## Third-Party Services & Analytics

Chrome+ includes no analytics, crash reporting, tracking pixels, remote scripts, or third-party SDKs.

## Permissions Explanation

- **Website Access (`http://*/*`, `https://*/*`):** Used solely inside your browser to detect and hide inline ad containers, sponsored posts, promotional overlays, and selected page clutter.
- **Tabs & Scripting:** Used only to detect the active website hostname in the popup and sync updated filter settings to already-open tabs.
- **Declarative Net Request:** Evaluates static ad-domain blocking rules and per-site domain allowlist rules locally inside Chrome without inspecting request payloads or transmitting page content.
- **Storage:** Persists your filter toggles and per-site exceptions locally in `chrome.storage.local`.

## Data Deletion

You can clear all stored preferences and domain exceptions at any time via **Chrome+ Popup -> Settings -> Reset All**, or by uninstalling the extension.
