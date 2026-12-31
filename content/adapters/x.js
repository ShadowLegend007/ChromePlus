(function initXAdapter(global) {
  'use strict';

  const Adapters = global.MinimalNetwork?.Adapters;
  if (!Adapters) return;

  Adapters.register({
    id: 'x',
    label: 'X / Twitter',
    description: 'Removes promoted posts, premium upsell banners, and distractions on X.',
    cleanWebSelectors: {
      adBlocking: ['[data-testid="cellInnerDiv"]:has([data-testid="placementTracking"])'],
      sponsoredContent: ['[data-testid="cellInnerDiv"]:has([data-testid="placementTracking"])'],
      recommendedContent: ['[data-testid="cellInnerDiv"]:has(a[href*="/i/connect_people"])'],
      promotionalBanners: ['[data-testid="BottomBar"]', '[data-testid="inlinePrompt"]', '[aria-label="Subscribe to Premium"]'],
      hideSidebars: ['[data-testid="sidebarColumn"]']
    },
    scanDom(root, cleanWeb, flagAttr) {
      if (!cleanWeb.sponsoredContent) return;
      const cells = Adapters.collectCandidates(root, '[data-testid="cellInnerDiv"]');
      for (let i = 0; i < cells.length; i++) {
        const cell = cells[i];
        if (cell.hasAttribute(flagAttr)) continue;
        const spans = cell.querySelectorAll('span');
        for (let j = 0; j < spans.length; j++) {
          const text = Adapters.getVisibleText(spans[j]);
          if (text === 'Ad' || text === 'Promoted') {
            cell.setAttribute(flagAttr, 'true');
            break;
          }
        }
      }
    }
  });
})(typeof globalThis !== 'undefined' ? globalThis : this);
