(function initGoogleAdapter(global) {
  'use strict';

  const Adapters = global.MinimalNetwork?.Adapters;
  if (!Adapters) return;

  Adapters.register({
    id: 'google',
    label: 'Google Search',
    description: 'Removes sponsored ads, shopping ad units, and promo overlays from Google Search.',
    cleanWebSelectors: {
      adBlocking: [
        '#tads',
        '#tadsb',
        '#bottomads',
        '#taw:has([data-text-ad="1"])',
        '.commercial-unit-desktop-top',
        '.commercial-unit-desktop-rhs'
      ],
      sponsoredContent: ['[data-text-ad="1"]', '.uEierd', '#tvcap'],
      recommendedContent: ['.pla-unit', '.cu-container'],
      promotionalBanners: ['[role="dialog"][aria-label*="Google"]', '.promotional-banner'],
      hideSidebars: ['#rhs']
    },
    scanDom(root, cleanWeb, flagAttr) {
      if (!cleanWeb.sponsoredContent && !cleanWeb.adBlocking) return;
      const cards = Adapters.collectCandidates(root, '[data-hveid], .mnr-c, .uEierd');
      for (let i = 0; i < cards.length; i++) {
        const card = cards[i];
        if (card.hasAttribute(flagAttr) || card.id === 'center_col' || card.id === 'rcnt') continue;
        if (card.querySelector('[data-text-ad="1"]')) {
          card.setAttribute(flagAttr, 'true');
          continue;
        }
        const badges = card.querySelectorAll('span, div');
        for (let j = 0; j < Math.min(badges.length, 16); j++) {
          const badge = badges[j];
          if (badge.children.length > 0) continue;
          const text = Adapters.getVisibleText(badge);
          if (text === 'Sponsored' || text === 'Sponsored result') {
            card.setAttribute(flagAttr, 'true');
            break;
          }
        }
      }
    }
  });
})(typeof globalThis !== 'undefined' ? globalThis : this);
