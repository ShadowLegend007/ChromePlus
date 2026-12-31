(function initInstagramAdapter(global) {
  'use strict';

  const Adapters = global.MinimalNetwork?.Adapters;
  if (!Adapters) return;

  Adapters.register({
    id: 'instagram',
    label: 'Instagram',
    description: 'Blocks sponsored posts and promotional dialogs across Instagram feeds.',
    cleanWebSelectors: {
      adBlocking: ['article:has(a[href*="/ads/about"])'],
      sponsoredContent: ['article:has(a[href*="/ads/about"])'],
      recommendedContent: [],
      promotionalBanners: ['[role="dialog"]:has(a[href*="apps.apple.com"])'],
      hideSidebars: []
    },
    scanDom(root, cleanWeb, flagAttr) {
      if (!cleanWeb.sponsoredContent) return;
      const articles = Adapters.collectCandidates(root, 'article');
      for (let i = 0; i < articles.length; i++) {
        const art = articles[i];
        if (art.hasAttribute(flagAttr)) continue;
        const header = art.querySelector('header') || art;
        const spans = header.querySelectorAll('span, a');
        for (let j = 0; j < spans.length; j++) {
          const vis = Adapters.getVisibleText(spans[j]);
          if (vis === 'Sponsored' || vis === 'Ad') {
            art.setAttribute(flagAttr, 'true');
            break;
          }
        }
      }
    }
  });
})(typeof globalThis !== 'undefined' ? globalThis : this);
