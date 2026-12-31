(function initGmailAdapter(global) {
  'use strict';

  const Adapters = global.MinimalNetwork?.Adapters;
  if (!Adapters) return;

  Adapters.register({
    id: 'gmail',
    label: 'Gmail',
    description: 'Removes promotional ad rows and distraction banners in Gmail.',
    cleanWebSelectors: {
      adBlocking: ['tr.zA:has(.ast)', 'tr.zA:has([data-tooltip*="Ad"])'],
      sponsoredContent: ['tr.zA:has(.ast)'],
      recommendedContent: [],
      promotionalBanners: ['.a5W'],
      hideSidebars: ['.bAw']
    }
  });
})(typeof globalThis !== 'undefined' ? globalThis : this);
