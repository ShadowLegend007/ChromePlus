(function initCommonSitesAdapters(global) {
  'use strict';

  const Adapters = global.MinimalNetwork?.Adapters;
  if (!Adapters) return;

  Adapters.register({
    id: 'stackoverflow',
    label: 'Stack Overflow',
    description: 'Blocks Stack Overflow ad slots, sponsored banners, and sidebar clutter.',
    cleanWebSelectors: {
      adBlocking: ['.everyonelovesstackoverflow', '.js-zone-container'],
      sponsoredContent: ['[data-sponsored="true"]'],
      recommendedContent: ['#hot-network-questions'],
      promotionalBanners: ['.js-consent-banner', '.s-banner'],
      hideSidebars: ['#sidebar']
    }
  });

  Adapters.register({
    id: 'linkedin',
    label: 'LinkedIn',
    description: 'Blocks ad banners and promoted posts in the LinkedIn feed.',
    cleanWebSelectors: {
      adBlocking: ['.ad-banner-container', 'section.ad-banner'],
      sponsoredContent: [],
      recommendedContent: ['.feed-follows-module'],
      promotionalBanners: ['.upsell-banner'],
      hideSidebars: ['.scaffold-layout__aside']
    },
    scanDom(root, cleanWeb, flagAttr) {
      if (!cleanWeb.sponsoredContent) return;
      const cards = Adapters.collectCandidates(root, '.feed-shared-update-v2, [data-urn]');
      for (let i = 0; i < cards.length; i++) {
        const card = cards[i];
        if (card.hasAttribute(flagAttr)) continue;
        const sub = card.querySelector('.feed-shared-actor__sub-description, .update-components-actor__sub-description');
        if (sub && /\bPromoted\b/.test(Adapters.getVisibleText(sub))) {
          card.setAttribute(flagAttr, 'true');
        }
      }
    }
  });

  Adapters.register({
    id: 'amazon',
    label: 'Amazon',
    description: 'Removes sponsored search placements and ad carousels on Amazon.',
    cleanWebSelectors: {
      adBlocking: ['[data-cel-widget*="AD_"]', '#ape_Detail_hero-quick-promo_Desktop_placement'],
      sponsoredContent: ['[data-component-type="sp-sponsored-result"]', '.AdHolder'],
      recommendedContent: [],
      promotionalBanners: ['#nav-upnav'],
      hideSidebars: []
    }
  });

  Adapters.register({
    id: 'wikipedia',
    label: 'Wikipedia',
    description: 'Hides promotional notices and optional side panels on Wikipedia.',
    cleanWebSelectors: {
      adBlocking: [],
      sponsoredContent: [],
      recommendedContent: [],
      promotionalBanners: ['#siteNotice', '.cn-fundraiser'],
      hideSidebars: ['.vector-column-end', '#vector-appearance-pinned-container']
    }
  });

  for (const editorialId of ['docs', 'news', 'blog']) {
    Adapters.register({
      id: editorialId,
      label: editorialId === 'docs' ? 'Documentation' : editorialId === 'news' ? 'News & Articles' : 'Blogs',
      description: 'Blocks third-party ad slots, sponsored content, and promo banners.',
      cleanWebSelectors: {
        adBlocking: ['ins.adsbygoogle', '[id^="google_ads_iframe"]', '.OUTBRAIN', '.taboola-widget'],
        sponsoredContent: ['[data-ad-slot]', '[aria-label="Advertisement"]'],
        recommendedContent: ['.OUTBRAIN', '.taboola-widget', '[data-testid="recommended-articles"]'],
        promotionalBanners: ['.newsletter-signup-banner', '.promo-banner'],
        hideSidebars: editorialId === 'news' ? ['aside.sidebar', '.right-rail'] : []
      }
    });
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
