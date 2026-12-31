(function initRedditAdapter(global) {
  'use strict';

  const Adapters = global.MinimalNetwork?.Adapters;
  if (!Adapters) return;

  Adapters.register({
    id: 'reddit',
    label: 'Reddit',
    description: 'Blocks Reddit ad posts, promoted links, and app-install prompts.',
    cleanWebSelectors: {
      adBlocking: ['shreddit-ad-post', 'shreddit-comments-page-ad', '.promotedlink'],
      sponsoredContent: ['shreddit-ad-post', '[data-promoted="true"]', '.promotedlink'],
      recommendedContent: ['shreddit-feed-page-ad', 'aside[aria-label*="Recommended"]'],
      promotionalBanners: ['xpromo-app-selector', 'shreddit-async-loader[bundlename="bottom_bar_xpromo"]'],
      hideSidebars: ['#right-sidebar-container', '.side']
    }
  });
})(typeof globalThis !== 'undefined' ? globalThis : this);
