(function initFacebookNetworkFilter(global) {
  'use strict';

  if (global.__MN_FB_NET_INSTALLED__) return;
  global.__MN_FB_NET_INSTALLED__ = true;

  function isEnabled() {
    const root = global.document?.documentElement;
    if (!root) return false;
    return root.getAttribute('data-mn-cleanweb') === 'true' &&
      root.getAttribute('data-mn-sponsored') === 'true';
  }

  function hasRealSponsoredData(sd) {
    if (!sd || typeof sd !== 'object' || Array.isArray(sd)) return false;
    const keys = Object.keys(sd);
    if (keys.length === 0) return false;
    return Boolean(sd.ad_id || sd.client_token || sd.click_tracking_linkshim_cb || sd.sponsored_label || sd.ad_choices_url || sd.tracking);
  }

  function isSponsoredEdge(item) {
    if (!item || typeof item !== 'object') return false;
    if (item.category === 'SPONSORED') return true;
    if (hasRealSponsoredData(item.sponsored_data)) return true;
    const node = item.node && typeof item.node === 'object' ? item.node : item;
    if (node.__typename === 'SponsoredFeedUnit' || node.__typename === 'AdStory') return true;
    if (node.category === 'SPONSORED' || node.is_sponsored === true) return true;
    if (hasRealSponsoredData(node.sponsored_data)) return true;
    if (hasRealSponsoredData(node.story?.sponsored_data)) return true;
    if (hasRealSponsoredData(node.comet_sections?.content?.story?.sponsored_data)) return true;
    return false;
  }

  function stripSponsoredDeep(val, stats) {
    if (!val || typeof val !== 'object') return val;

    if (Array.isArray(val)) {
      const next = [];
      let changed = false;
      for (let i = 0; i < val.length; i++) {
        const el = val[i];
        if (isSponsoredEdge(el)) {
          stats.removed += 1;
          changed = true;
          continue;
        }
        const cleanedEl = stripSponsoredDeep(el, stats);
        if (cleanedEl !== el) changed = true;
        next.push(cleanedEl);
      }
      return changed ? next : val;
    }

    for (const key of Object.keys(val)) {
      if ((key === 'rhc_ad' || key === 'rhs_ad' || key === 'right_rail_ad') && val[key] && typeof val[key] === 'object') {
        val[key] = null;
        stats.removed += 1;
        continue;
      }
      if ((key === 'rhc_ads' || key === 'right_rail_ads') && Array.isArray(val[key]) && val[key].length > 0) {
        stats.removed += val[key].length;
        val[key] = [];
        continue;
      }
      const child = val[key];
      if (child && typeof child === 'object') {
        val[key] = stripSponsoredDeep(child, stats);
      }
    }
    return val;
  }

  function filterGraphqlText(rawText) {
    if (typeof rawText !== 'string' || rawText.length < 20) return { text: rawText, modified: false };
    if (!rawText.includes('sponsored_data') && !rawText.includes('SponsoredFeedUnit') && !rawText.includes('AdStory') && !rawText.includes('"SPONSORED"') && !rawText.includes('rhc_ad') && !rawText.includes('rhs_ad') && !rawText.includes('right_rail_ad') && !rawText.includes('"is_sponsored":true')) {
      return { text: rawText, modified: false };
    }

    // Handle optional anti-XSSI prefix and newline-delimited JSON chunks
    const hasPrefix = rawText.startsWith('for (;;);');
    const body = hasPrefix ? rawText.slice(9) : rawText;
    const lines = body.split('\n');
    const stats = { removed: 0 };
    const outLines = [];

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      if (!line.trim()) {
        outLines.push(line);
        continue;
      }
      try {
        const parsed = JSON.parse(line);
        // Never drop indexed Relay @stream chunks via array deletion; only strip connection arrays safely
        if (!Array.isArray(parsed?.path)) {
          stripSponsoredDeep(parsed, stats);
        }
        outLines.push(JSON.stringify(parsed));
      } catch {
        return { text: rawText, modified: false };
      }
    }

    if (stats.removed === 0) return { text: rawText, modified: false };
    return {
      text: (hasPrefix ? 'for (;;);' : '') + outLines.join('\n'),
      modified: true
    };
  }

  function isGraphqlRequest(url) {
    return typeof url === 'string' && url.includes('/api/graphql');
  }

  global.__MN_FB_FILTER_GRAPHQL__ = filterGraphqlText;

  // Intercept window.fetch for /api/graphql ad stripping (video manifests left unmodified so oz-player Reels always play)
  if (typeof global.fetch === 'function') {
    const origFetch = global.fetch;
    global.fetch = async function mnFetch(input, init) {
      const res = await origFetch.apply(this, arguments);
      try {
        const reqUrl = typeof input === 'string' ? input : input?.url;
        if (!isEnabled() || !isGraphqlRequest(reqUrl) || !res || !res.ok) {
          return res;
        }
        const ct = (res.headers?.get?.('content-type') || '').toLowerCase();
        if (ct && !/(?:json|text|javascript)/.test(ct)) return res;
        const clone = res.clone();
        const rawText = await clone.text();
        const filtered = filterGraphqlText(rawText);
        if (!filtered.modified) return res;

        const headers = new Headers(res.headers);
        headers.delete('content-length');
        return new Response(filtered.text, {
          status: res.status,
          statusText: res.statusText,
          headers
        });
      } catch {
        return res;
      }
    };
  }

  // Intercept XMLHttpRequest for /api/graphql ad stripping
  if (typeof global.XMLHttpRequest === 'function') {
    const origOpen = global.XMLHttpRequest.prototype.open;
    const responseTextDesc = Object.getOwnPropertyDescriptor(global.XMLHttpRequest.prototype, 'responseText');
    const responseDesc = Object.getOwnPropertyDescriptor(global.XMLHttpRequest.prototype, 'response');

    global.XMLHttpRequest.prototype.open = function mnOpen(method, url) {
      this.__mnUrl = typeof url === 'string' ? url : String(url || '');
      this.__mnFilteredCache = null;
      return origOpen.apply(this, arguments);
    };

    if (responseTextDesc?.get) {
      Object.defineProperty(global.XMLHttpRequest.prototype, 'responseText', {
        configurable: true,
        get() {
          const raw = responseTextDesc.get.call(this);
          if (this.readyState !== 4 || !isEnabled() || !isGraphqlRequest(this.__mnUrl)) {
            return raw;
          }
          if (this.__mnFilteredCache !== null) return this.__mnFilteredCache;
          const filtered = filterGraphqlText(raw);
          this.__mnFilteredCache = filtered.modified ? filtered.text : raw;
          return this.__mnFilteredCache;
        }
      });
    }

    if (responseDesc?.get) {
      Object.defineProperty(global.XMLHttpRequest.prototype, 'response', {
        configurable: true,
        get() {
          const raw = responseDesc.get.call(this);
          if (
            this.readyState !== 4 ||
            !isEnabled() ||
            !isGraphqlRequest(this.__mnUrl) ||
            (this.responseType !== '' && this.responseType !== 'text')
          ) {
            return raw;
          }
          if (typeof raw !== 'string') return raw;
          if (this.__mnFilteredCache !== null) return this.__mnFilteredCache;
          const filtered = filterGraphqlText(raw);
          this.__mnFilteredCache = filtered.modified ? filtered.text : raw;
          return this.__mnFilteredCache;
        }
      });
    }
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
