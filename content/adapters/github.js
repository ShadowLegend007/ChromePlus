(function initGitHubAdapter(global) {
  'use strict';

  const Adapters = global.MinimalNetwork?.Adapters;
  if (!Adapters) return;

  Adapters.register({
    id: 'github',
    label: 'GitHub',
    description: 'Hides GitHub promotional banners, dashboard promos, and distraction sidebars.',
    cleanWebSelectors: {
      adBlocking: [],
      sponsoredContent: [],
      recommendedContent: ['aside[aria-label="Explore"] .Box'],
      promotionalBanners: ['.js-notice', '[data-testid="dashboard-sidebar-promo"]', '.signup-prompt-bg'],
      hideSidebars: ['.Layout-sidebar']
    }
  });
})(typeof globalThis !== 'undefined' ? globalThis : this);
