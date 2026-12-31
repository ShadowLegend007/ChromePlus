(function initWebsiteDetector(global) {
  'use strict';

  const HOST_PATTERNS = [
    { id: 'youtube', label: 'YouTube', category: 'video', match: /(^|\.)youtube\.com$|(^|\.)youtu\.be$/ },
    { id: 'gmail', label: 'Gmail', category: 'productivity', match: /^mail\.google\.com$/ },
    { id: 'google', label: 'Google Search', category: 'search', match: /(^|\.)google\.[a-z.]+$/ },
    { id: 'facebook', label: 'Facebook', category: 'social', match: /(^|\.)facebook\.com$|(^|\.)fb\.com$/ },
    { id: 'instagram', label: 'Instagram', category: 'social', match: /(^|\.)instagram\.com$/ },
    { id: 'x', label: 'X (Twitter)', category: 'social', match: /(^|\.)x\.com$|(^|\.)twitter\.com$/ },
    { id: 'reddit', label: 'Reddit', category: 'social', match: /(^|\.)reddit\.com$|(^|\.)redd\.it$/ },
    { id: 'github', label: 'GitHub', category: 'developer', match: /(^|\.)github\.com$|(^|\.)gist\.github\.com$/ },
    {
      id: 'stackoverflow',
      label: 'Stack Overflow',
      category: 'developer',
      match: /(^|\.)stackoverflow\.com$|(^|\.)stackexchange\.com$|(^|\.)superuser\.com$|(^|\.)serverfault\.com$/
    },
    { id: 'linkedin', label: 'LinkedIn', category: 'social', match: /(^|\.)linkedin\.com$/ },
    { id: 'amazon', label: 'Amazon', category: 'shopping', match: /(^|\.)amazon\.[a-z.]+$/ },
    { id: 'wikipedia', label: 'Wikipedia', category: 'reference', match: /(^|\.)wikipedia\.org$|(^|\.)wikimedia\.org$/ }
  ];

  const DOCS_HOST_MATCH = /^(docs|developer|devdocs|learn|api|wiki)\.|readthedocs\.io$|gitbook\.io$|netlify\.app$|^developer\.mozilla\.org$/;
  const NEWS_HOST_MATCH = /^(news|edition)\.|nytimes\.com$|bbc\.co\.uk$|bbc\.com$|reuters\.com$|theguardian\.com$|cnn\.com$|theverge\.com$|techcrunch\.com$|arstechnica\.com$|apnews\.com$|bloomberg\.com$|washingtonpost\.com$/;
  const BLOG_HOST_MATCH = /medium\.com$|substack\.com$|dev\.to$|hashnode\.dev$|wordpress\.com$|blogspot\.com$|ghost\.io$/;

  function isSupportedUrl(urlStr) {
    if (!urlStr || typeof urlStr !== 'string') return false;
    return urlStr.startsWith('http://') || urlStr.startsWith('https://');
  }

  function detect(urlInput, doc) {
    let parsed = null;
    try {
      parsed = new URL(urlInput || global.location?.href || 'http://localhost/');
    } catch {
      return {
        id: 'general',
        label: 'Website',
        category: 'general',
        hostname: '',
        supported: false
      };
    }

    const supported = parsed.protocol === 'http:' || parsed.protocol === 'https:';
    const rawHost = parsed.hostname.toLowerCase();
    const hostname = rawHost.replace(/^www\./, '');
    const pathname = parsed.pathname.toLowerCase();

    for (const rule of HOST_PATTERNS) {
      if (rule.match.test(rawHost)) {
        return {
          id: rule.id,
          label: rule.label,
          category: rule.category,
          hostname,
          supported
        };
      }
    }

    if (DOCS_HOST_MATCH.test(rawHost) || pathname.startsWith('/docs/') || pathname.startsWith('/documentation/')) {
      return { id: 'docs', label: hostname || 'Documentation', category: 'documentation', hostname, supported };
    }

    if (NEWS_HOST_MATCH.test(rawHost) || pathname.startsWith('/news/')) {
      return { id: 'news', label: hostname || 'News', category: 'news', hostname, supported };
    }

    if (BLOG_HOST_MATCH.test(rawHost) || pathname.startsWith('/blog/')) {
      return { id: 'blog', label: hostname || 'Blog', category: 'blog', hostname, supported };
    }

    if (doc && typeof doc.querySelector === 'function') {
      const ogType = doc.querySelector('meta[property="og:type"]')?.getAttribute('content');
      if (ogType === 'article') {
        return { id: 'news', label: hostname || 'Article', category: 'article', hostname, supported };
      }
    }

    return {
      id: 'general',
      label: hostname || 'Website',
      category: 'general',
      hostname,
      supported
    };
  }

  global.MinimalNetwork = global.MinimalNetwork || {};
  global.MinimalNetwork.Detector = {
    detect,
    isSupportedUrl,
    KNOWN_SITES: HOST_PATTERNS.map(({ id, label, category }) => ({ id, label, category }))
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
