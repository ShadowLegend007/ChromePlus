# Chrome+ Verification & Testing Summary

## Build & Static Checks

Run syntax validation and build the unpacked bundle:

```bash
npm run build
```

Checks verified across the repository:
- Syntax validation (`node --check`) on all JavaScript files in `storage/`, `background/`, and `content/`.
- Static MV3 & CSP compliance audit across `manifest.json`, `storage/`, `background/`, `content/`, and `src/` (verifying zero `eval()`, `new Function()`, `:contains(`, `.then()` chains, and zero leftover page customization modules or `options_page`).
- Exact PNG IHDR dimension verification (`16x16`, `32x32`, `48x48`, `128x128`) for `assets/icons/`.

## Headless Chrome E2E Verification

Verified unpacked `dist/` in headless Google Chrome via Chrome DevTools Protocol (`Extensions.loadUnpacked`):

- **Generic Site Filtering (`https://example.com/` fixture + dynamic SVG/ad mutations):** Verified generic ads (`ins.adsbygoogle`, `#div-gpt-ad-1`, dynamically appended `[data-ad-slot]`) are hidden (`display: none`) while organic content and SVG elements remain intact with zero console/runtime exceptions and zero page style modifications.
- **Google Search Adapter (`https://www.google.com/search?q=shoes` fixture):** Verified `#tads` and `Sponsored` cards hide while organic search results remain visible and page styling stays untouched.
- **Facebook DOM & Main-World GraphQL Adapter (`https://www.facebook.com/` & `/api/graphql` fixture):** Verified sponsored feed units, right-rail ad cards, and GraphQL `sponsored_data` edges are removed while organic posts and Contacts remain visible.
- **Integrated 3-Tab Frosted Popup (`popup/popup.html` at `380x460`, `1.25x` DPI):** Verified single-row header (`Chrome+`, `Blocking active`, master switch), all 3 tabs (`Filters`, `This Site`, `Settings`), seamless edge-to-edge frosted background without corner artifacts or right-edge seams, domain exception creation/reset, active DNR `ad_rules` status, and zero console/runtime errors.
