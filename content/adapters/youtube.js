(function initYouTubeAdapter(global) {
  'use strict';

  const Adapters = global.MinimalNetwork?.Adapters;
  if (!Adapters) return;

  Adapters.register({
    id: 'youtube',
    label: 'YouTube',
    description: 'Blocks YouTube video ads, promoted cards, shorts shelves, and promotional banners.',
    cleanWebSelectors: {
      adBlocking: [
        'ytd-ad-slot-renderer',
        'ytd-in-feed-ad-layout-renderer',
        'ytd-rich-item-renderer:has(ytd-ad-slot-renderer)',
        'ytd-rich-item-renderer:has(ytd-in-feed-ad-layout-renderer)',
        'ytd-action-companion-ad-renderer',
        'ytd-engagement-panel-section-list-renderer[target-id="engagement-panel-ads"]',
        'ytd-display-ad-renderer',
        '#masthead-ad',
        '#player-ads',
        '.ytp-ad-overlay-container',
        '.ytp-ad-text-overlay',
        '.ytp-ad-player-overlay-layout'
      ],
      sponsoredContent: [
        'ytd-promoted-sparkles-web-renderer',
        'ytd-promoted-video-renderer',
        'ytd-compact-promoted-video-renderer',
        'ytd-search-pyv-renderer'
      ],
      recommendedContent: [
        'ytd-reel-shelf-renderer',
        'ytd-rich-section-renderer:has(ytd-rich-shelf-renderer[is-shorts])',
        'ytd-rich-shelf-renderer[is-shorts]'
      ],
      promotionalBanners: [
        'ytd-banner-promo-renderer',
        'ytd-mealbar-promo-renderer',
        'ytd-statement-banner-renderer',
        'ytd-brand-video-shelf-renderer',
        'tp-yt-paper-dialog:has(ytd-mealbar-promo-renderer)'
      ],
      hideSidebars: [
        '#secondary.ytd-watch-flexy',
        '#chat.ytd-watch-flexy'
      ]
    }
  });
})(typeof globalThis !== 'undefined' ? globalThis : this);
