(function initAdFilter(global) {
  'use strict';

  const Adapters = global.MinimalNetwork?.Adapters;
  const FLAG_ATTR = 'data-mn-cw-hidden';

  const GENERIC_SELECTORS = {
    adBlocking: [
      'ins.adsbygoogle',
      '[id^="google_ads_iframe"]',
      '[id^="div-gpt-ad"]',
      '[data-google-query-id]',
      'iframe[src*="doubleclick.net"]',
      'iframe[src*="googlesyndication.com"]',
      '.adsbycarbon',
      '#carbonads'
    ],
    sponsoredContent: [
      '[data-ad-slot]',
      '[data-sponsored-content="true"]'
    ],
    recommendedContent: [
      '.OUTBRAIN',
      '.taboola-widget',
      '[id^="taboola-"]',
      '[data-widget-id*="taboola"]'
    ],
    promotionalBanners: [
      '[data-testid="promo-banner"]',
      '.smartbanner'
    ],
    hideSidebars: []
  };

  let cwSheet = null;
  let fallbackStyle = null;

  function ensureSheet(doc) {
    if (!doc) return;
    if (doc.adoptedStyleSheets && typeof global.CSSStyleSheet === 'function') {
      if (!cwSheet) cwSheet = new global.CSSStyleSheet();
      if (!doc.adoptedStyleSheets.includes(cwSheet)) {
        doc.adoptedStyleSheets = [...doc.adoptedStyleSheets, cwSheet];
      }
      return;
    }
    if (!fallbackStyle) {
      fallbackStyle = doc.getElementById('mn-cleanweb-style') || doc.createElement('style');
      fallbackStyle.id = 'mn-cleanweb-style';
    }
    const host = doc.head || doc.documentElement;
    if (host && !fallbackStyle.isConnected) host.appendChild(fallbackStyle);
  }

  function setCss(doc, css) {
    ensureSheet(doc);
    if (cwSheet) cwSheet.replaceSync(css);
    else if (fallbackStyle) fallbackStyle.textContent = css;
  }

  function clearHiddenMarks(doc) {
    if (!doc?.querySelectorAll) return;
    const marked = doc.querySelectorAll(`[${FLAG_ATTR}]`);
    for (let i = 0; i < marked.length; i++) {
      marked[i].removeAttribute(FLAG_ATTR);
    }
  }

  function collectActiveSelectors(cleanWeb, adapter) {
    const categories = ['adBlocking', 'sponsoredContent', 'recommendedContent', 'promotionalBanners', 'hideSidebars'];
    const list = [];

    for (const cat of categories) {
      if (!cleanWeb[cat]) continue;
      if (GENERIC_SELECTORS[cat]?.length) {
        list.push(...GENERIC_SELECTORS[cat]);
      }
      if (adapter?.cleanWebSelectors?.[cat]?.length) {
        list.push(...adapter.cleanWebSelectors[cat]);
      }
    }
    return list;
  }

  function scan(root, effective, siteInfo) {
    if (!root || !effective?.cleanWeb?.active) return;
    const adapter = Adapters?.get(siteInfo?.id);
    if (adapter?.scanDom) {
      try {
        adapter.scanDom(root, effective.cleanWeb, FLAG_ATTR);
      } catch {
        // Ignore site DOM scanner edge errors
      }
    }
  }

  function apply(effective, siteInfo, doc = global.document) {
    if (!doc?.documentElement) return;
    const cleanWeb = effective.cleanWeb || {};

    if (!cleanWeb.active) {
      doc.documentElement.removeAttribute('data-mn-cleanweb');
      doc.documentElement.removeAttribute('data-mn-sponsored');
      doc.documentElement.removeAttribute('data-mn-hide-sidebars');
      setCss(doc, '');
      clearHiddenMarks(doc);
      return;
    }

    doc.documentElement.setAttribute('data-mn-cleanweb', 'true');
    if (cleanWeb.adBlocking || cleanWeb.sponsoredContent) {
      doc.documentElement.setAttribute('data-mn-sponsored', 'true');
    } else {
      doc.documentElement.removeAttribute('data-mn-sponsored');
    }
    if (cleanWeb.hideSidebars) {
      doc.documentElement.setAttribute('data-mn-hide-sidebars', 'true');
    } else {
      doc.documentElement.removeAttribute('data-mn-hide-sidebars');
    }
    const adapter = Adapters?.get(siteInfo?.id);
    const selectors = collectActiveSelectors(cleanWeb, adapter);

    const rules = [`[${FLAG_ATTR}="true"] { display: none !important; }`];
    for (const sel of selectors) {
      rules.push(`html[data-mn-cleanweb="true"] ${sel} { display: none !important; }`);
    }

    setCss(doc, rules.join('\n'));
    clearHiddenMarks(doc);
    if (doc.body) {
      scan(doc.body, effective, siteInfo);
    }
  }

  global.MinimalNetwork = global.MinimalNetwork || {};
  global.MinimalNetwork.AdFilter = {
    FLAG_ATTR,
    apply,
    scan
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
