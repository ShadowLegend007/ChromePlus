(function registerFacebookAdapter(global) {
  'use strict';

  const Adapters = global.MinimalNetwork?.Adapters;
  if (!Adapters) return;

  // Case-sensitive for "Ad" to avoid false positives on organic text.
  const AD_LABEL_RE = /^(?:Sponsored(?:\s*[·•-].*)?|Ad(?:\s*[·•-].*)?)$/;
  const AD_ARIA_RE = /^(?:Sponsored(?:\s*[·•-].*)?|Ad(?:\s*[·•-].*)?|Hide ad|Report ad|Ad\s*Choices|Why am I seeing this ad.*)$/;
  const ORGANIC_RAIL_LABEL_RE = /^(?:Birthdays|Contacts|Group conversations|Group chats|Community chats|Your Pages(?: and profiles)?|Pages and profiles|Friend requests|Events|Your shortcuts|People you may know|Suggested for you)(?:\s+See all)?$/i;
  const FOOTER_RE = /^(?:Privacy|Terms|Advertising|Ad\s*choices|Cookies)$/i;
  const INVISIBLE_RE = /[\u00AD\u034F\u200B-\u200F\u202A-\u202E\u2060-\u206F\uFEFF]/g;

  const AD_HREF_SEL = [
    'a[href*="/ads/about"]', 'a[href*="why_am_i_seeing_this"]', 'a[href*="/ads/library"]',
    'a[href*="ad_preferences"]', 'a[href*="ad_id="]', '[aria-label="Sponsored"]',
    '[aria-label="Ad"]', '[aria-label="AdChoices"]', '[aria-label="Ad choices"]',
    '[aria-label*="Hide ad" i]', '[aria-label*="Report ad" i]', '[aria-label*="Why am I seeing this" i]',
    '[title="Ad"]', '[title="Sponsored"]', '[aria-label^="Paid for by"]'
  ].join(', ');

  const POST_ANCHOR_SEL = [
    '[aria-label^="Actions for" i]', '[aria-label="Hide post"]', '[aria-label*="Like" i]',
    '[data-ad-rendering-role="profile_name"]', '[data-ad-rendering-role="story_message"]',
    '[data-ad-rendering-role="cta_button"]', '[data-ad-preview="message"]', '[data-ad-comet-preview="message"]'
  ].join(', ');

  const ORGANIC_RAIL_CONTROL_SEL = 'a[href*="/friends/"], a[href*="/events/birthdays"], a[href*="/messages/"], [aria-label="Confirm"], [aria-label="Delete"]';
  const RIGHT_RAIL_AD_LINK_SEL = [
    'a[href*="l.facebook.com/l.php"]', 'a[href*="ad_id="]', 'a[href*="/ads/about"]',
    'a[href*="/ads/library"]', 'a[href*="ad_preferences"]', 'a[rel~="sponsored"]',
    'a[target="_blank"][href^="http"]:not([href*="facebook.com"]):not([href*="messenger.com"]):not([href*="instagram.com"]):not([href*="meta.com"]):not([href*="whatsapp.com"])'
  ].join(', ');

  const cleanUnitCache = new WeakMap();

  function isSingleFeedPost(unit) {
    if (!unit || unit.nodeType !== 1) return false;
    const role = unit.getAttribute('role');
    if (role === 'feed' || role === 'main' || /^Comment\b/i.test(unit.getAttribute('aria-label') || '')) return false;
    if (unit.querySelector('[role="feed"]')) return false;
    if (unit.querySelectorAll('[aria-posinset]').length > 1) return false;
    if (unit.querySelectorAll('[data-pagelet^="FeedUnit_"]').length > 1) return false;
    if (unit.querySelectorAll('[aria-label="Actions for this post"]').length > 1) return false;
    if (unit.querySelectorAll('[role="article"]:not([role="article"] [role="article"])').length > 1) return false;
    if (unit.querySelectorAll('a[href*="/reel/"]').length > 1) return false;
    const explicit = unit.matches?.('[aria-posinset], [data-pagelet^="FeedUnit_"]') ||
      (role === 'article' && !unit.parentElement?.closest?.('[role="article"]'));
    return explicit || unit.querySelectorAll('[data-ad-rendering-role="profile_name"]').length <= 1;
  }

  function countDivChildren(el) {
    let count = 0;
    const kids = el?.children || [];
    for (let i = 0; i < kids.length; i++) if (kids[i].tagName === 'DIV') count += 1;
    return count;
  }

  function findCardFromChild(node, feedRoot) {
    let cur = node;
    while (cur && cur !== feedRoot && cur.parentElement) {
      if (!isSingleFeedPost(cur)) return null;
      const parent = cur.parentElement;
      const hasMenu = cur.querySelector('[aria-label^="Actions for" i], [aria-label*="Hide ad" i], [aria-label="Hide post"], [aria-label*="Report ad" i], [aria-label*="Like" i], [data-ad-rendering-role="profile_name"]') ||
        cur.matches?.('[aria-label^="Actions for" i], [aria-label*="Hide ad" i]');
      const hasBody = cur.querySelector('[aria-label*="Like" i], [aria-label*="Comment" i], [aria-label*="Share" i], [data-ad-preview="message"], [data-ad-comet-preview="message"], [data-ad-rendering-role="story_message"], [data-ad-rendering-role="cta_button"], a[href], img, video') ||
        (cur.querySelectorAll('div').length >= 4 && (cur.textContent || '').trim().length >= 16);
      if (hasMenu && hasBody && ((countDivChildren(parent) >= 2 && !isSingleFeedPost(parent)) || parent === feedRoot)) {
        return cur;
      }
      if (parent === feedRoot || !isSingleFeedPost(parent)) break;
      cur = parent;
    }
    return null;
  }

  function findFeedUnits(root) {
    const units = new Set();
    const explicit = Adapters.collectCandidates(root, '[aria-posinset], [data-pagelet^="FeedUnit_"], [role="article"]:not([role="article"] [role="article"])');
    for (let i = 0; i < explicit.length; i++) {
      const el = explicit[i];
      if (!isSingleFeedPost(el)) continue;
      if (el.parentElement?.getAttribute('role') === 'feed' && countDivChildren(el.parentElement) <= 1) continue;
      units.add(el);
    }

    const containers = Adapters.collectCandidates(root, '[role="feed"]');
    if (containers.length === 0) {
      const mainFallback = root.closest?.('[role="main"]') || root.querySelector?.('[role="main"]');
      if (mainFallback) containers.push(mainFallback);
    }

    for (let c = 0; c < containers.length; c++) {
      const feed = containers[c];
      const anchors = Adapters.collectCandidates(root, `${POST_ANCHOR_SEL}, ${AD_HREF_SEL}`);
      for (let i = 0; i < anchors.length; i++) {
        if (!feed.contains(anchors[i])) continue;
        const card = findCardFromChild(anchors[i], feed);
        if (card) units.add(card);
      }
      if (root !== feed && feed.contains(root)) {
        const card = findCardFromChild(root, feed);
        if (card) units.add(card);
      }
    }
    return Array.from(units);
  }

  function mightContainAdLabel(raw) {
    if (!raw || raw.length > 160) return false;
    if (raw.includes('A') && raw.includes('d')) return true;
    const l = raw.toLowerCase();
    return l.includes('s') && l.includes('p') && l.includes('o') && l.includes('n') && l.includes('r') && l.includes('e') && l.includes('d');
  }

  function readPseudoBadge(el) {
    if (!global.getComputedStyle) return '';
    try {
      for (const pseudo of ['::before', '::after']) {
        const raw = global.getComputedStyle(el, pseudo)?.content;
        if (!raw || raw === 'none' || raw === 'normal') continue;
        const cleaned = raw.replace(/^["']|["']$/g, '').replace(INVISIBLE_RE, '').trim();
        if (cleaned && AD_LABEL_RE.test(cleaned)) return cleaned;
      }
    } catch { /* ignore */ }
    return '';
  }

  const isExcludedPostSubtree = (el) => Boolean(el.closest?.(
    'blockquote, [data-ad-preview="message"], [data-ad-comet-preview="message"], [data-ad-rendering-role="story_message"], ul[role="list"], [role="article"] [role="article"]'
  ));

  function isAdPost(unit) {
    if (!isSingleFeedPost(unit)) return false;
    if (unit.querySelector(AD_HREF_SEL)) return true;

    const doc = unit.ownerDocument || global.document;
    const ariaNodes = unit.querySelectorAll('[aria-label], [aria-labelledby]');
    for (let i = 0; i < ariaNodes.length; i++) {
      if (isExcludedPostSubtree(ariaNodes[i])) continue;
      const label = Adapters.resolveAriaLabel(ariaNodes[i], doc);
      if (label && AD_ARIA_RE.test(label)) return true;
    }

    const scanGroup = (sel, limit, maxKids, checkPseudo) => {
      const nodes = unit.querySelectorAll(sel);
      let checked = 0;
      for (let i = 0; i < nodes.length && checked < limit; i++) {
        const el = nodes[i];
        if (el.children.length > maxKids || isExcludedPostSubtree(el)) continue;
        checked += 1;
        const raw = el.textContent || '';
        if (mightContainAdLabel(raw) && AD_LABEL_RE.test(Adapters.getVisibleText(el))) return true;
        if (checkPseudo && el.children.length <= 2 && raw.trim().length <= 15 && readPseudoBadge(el)) return true;
      }
      return false;
    };

    if (scanGroup('a[role="link"], a, span, b, i, strong, svg text, svg tspan, svg title', 420, 48, true)) return true;
    if (scanGroup('div', 240, 48, false)) return true;

    const uses = unit.querySelectorAll('use[href], use[xlink\\:href]');
    for (let i = 0; i < Math.min(uses.length, 30); i++) {
      const ref = uses[i].getAttribute('href') || uses[i].getAttribute('xlink:href') || '';
      const sym = ref.startsWith('#') ? doc.getElementById(ref.slice(1)) : null;
      if (!sym) continue;
      const txt = Adapters.getVisibleText(sym) || (sym.getAttribute('aria-label') || sym.textContent || '').trim();
      if (txt && AD_LABEL_RE.test(txt)) return true;
    }
    return false;
  }

  function isSingleChildChainToRail(node, rail) {
    let cur = node;
    while (cur && cur !== rail) {
      if (!cur.parentElement || cur.parentElement.children.length > 1) return false;
      cur = cur.parentElement;
    }
    return cur === rail;
  }

  function isOrganicRailBlock(el, selfNode = null) {
    if (!el) return false;
    const headings = el.querySelectorAll('h1, h2, h3, h4, [role="heading"]');
    for (let i = 0; i < headings.length; i++) {
      const h = headings[i];
      if (h === selfNode || h.contains?.(selfNode) || selfNode?.contains?.(h) || h.closest?.(RIGHT_RAIL_AD_LINK_SEL)) continue;
      if (ORGANIC_RAIL_LABEL_RE.test(Adapters.getVisibleText(h))) return true;
    }
    const labels = el.querySelectorAll('span, a, div');
    for (let i = 0; i < Math.min(labels.length, 80); i++) {
      const n = labels[i];
      if (n.children.length > 1 || n === selfNode || n.contains?.(selfNode) || selfNode?.contains?.(n) || n.closest?.(RIGHT_RAIL_AD_LINK_SEL)) continue;
      const raw = (n.textContent || '').trim();
      if (raw && raw.length <= 40 && ORGANIC_RAIL_LABEL_RE.test(raw)) return true;
    }
    return Boolean(el.matches?.(ORGANIC_RAIL_CONTROL_SEL) || el.querySelector?.(ORGANIC_RAIL_CONTROL_SEL));
  }

  function isExternalAdCard(el) {
    if (!el || isOrganicRailBlock(el)) return false;
    const links = el.matches?.(RIGHT_RAIL_AD_LINK_SEL) ? [el] : el.querySelectorAll?.(RIGHT_RAIL_AD_LINK_SEL) || [];
    for (let i = 0; i < links.length; i++) {
      const l = links[i];
      if (l.closest?.('[role="article"]')) continue;
      if (l.querySelector('img') || l.matches?.('a[href*="l.facebook.com/l.php"], a[href*="ad_id="], a[href*="/ads/about"], a[href*="/ads/library"], a[href*="ad_preferences"], a[rel~="sponsored"]')) {
        return true;
      }
    }
    return false;
  }

  const canHideRailNode = (section, rail) => Boolean(
    section && section !== rail && !isOrganicRailBlock(section) &&
    !(section.parentElement === rail && rail.children.length <= 1 && isSingleChildChainToRail(section, rail))
  );

  function hideRightRailSponsored(root, flagAttr) {
    const rails = Adapters.collectCandidates(root, '[role="complementary"], [data-pagelet*="RightRail"]');
    const doc = root.ownerDocument || global.document;

    for (let i = 0; i < rails.length; i++) {
      const rail = rails[i];
      const flagged = rail.querySelectorAll(`[${flagAttr}="true"]`);
      for (let f = 0; f < flagged.length; f++) {
        if (isOrganicRailBlock(flagged[f])) flagged[f].removeAttribute(flagAttr);
      }

      const nodes = rail.querySelectorAll('h1, h2, h3, h4, span, a, div');
      for (let j = 0; j < nodes.length; j++) {
        const h = nodes[j];
        if (h.children.length > 20 || h.hasAttribute(flagAttr) || h.closest(`[${flagAttr}="true"]`)) continue;
        const raw = h.textContent || '';
        const aria = Adapters.resolveAriaLabel(h, doc);
        const vis = mightContainAdLabel(raw) ? Adapters.getVisibleText(h) : '';
        const pseudo = (!vis && h.children.length <= 2 && raw.trim().length <= 15) ? readPseudoBadge(h) : '';
        if (!AD_ARIA_RE.test(aria) && !AD_LABEL_RE.test(vis) && !pseudo && !h.matches?.(AD_HREF_SEL)) continue;

        let section = h;
        while (section?.parentElement && section.parentElement !== rail) {
          const parent = section.parentElement;
          if (isOrganicRailBlock(parent, h)) break;
          if ((section.querySelector('a, img') || section.children.length >= 2) && parent.children.length === 1 && isSingleChildChainToRail(parent, rail)) break;
          section = parent;
        }
        if (!canHideRailNode(section, rail)) continue;
        section.setAttribute(flagAttr, 'true');

        if (!section.querySelector('a[href], img')) {
          let sib = section.nextElementSibling;
          let hidSib = false;
          while (sib) {
            if (sib.tagName === 'HR' || sib.getAttribute('role') === 'separator') {
              if (hidSib) sib.setAttribute(flagAttr, 'true');
              break;
            }
            if (isOrganicRailBlock(sib) || !sib.querySelector('a[href], img')) break;
            sib.setAttribute(flagAttr, 'true');
            hidSib = true;
            sib = sib.nextElementSibling;
          }
        }
      }

      const adLinks = rail.querySelectorAll(RIGHT_RAIL_AD_LINK_SEL);
      for (let k = 0; k < adLinks.length; k++) {
        const link = adLinks[k];
        if (link.hasAttribute(flagAttr) || link.closest(`[${flagAttr}="true"]`) || !isExternalAdCard(link)) continue;
        let card = link;
        while (card?.parentElement && card.parentElement !== rail) {
          const parent = card.parentElement;
          if (isOrganicRailBlock(parent) || (parent.children.length === 1 && isSingleChildChainToRail(parent, rail))) break;
          const hrefs = new Set(Array.from(parent.querySelectorAll(RIGHT_RAIL_AD_LINK_SEL), (a) => a.getAttribute('href') || ''));
          if (hrefs.size > 1) break;
          card = parent;
        }
        if (canHideRailNode(card, rail)) card.setAttribute(flagAttr, 'true');
      }
    }
  }
Adapters.register({
    id: 'facebook',
    label: 'Facebook',
    description: 'Blocks Facebook sponsored feed posts and right-rail advertisements.',
    cleanWebSelectors: {
      adBlocking: [],
      sponsoredContent: [],
      recommendedContent: [],
      promotionalBanners: [],
      hideSidebars: ['[role="complementary"]']
    },
    scanDom(root, cleanWeb, flagAttr) {
      if (!cleanWeb.sponsoredContent && !cleanWeb.adBlocking) return;
      const doc = root?.ownerDocument || global.document;
      const isFull = root === doc?.body || root === doc?.documentElement;
      const units = findFeedUnits(root);
      const matchedAds = [];
      for (let i = 0; i < units.length; i++) {
        const unit = units[i];
        if (unit.hasAttribute(flagAttr)) continue;
        const textSample = (unit.textContent || '').trim();
        const sig = `${unit.childElementCount}:${textSample.length}:${textSample.slice(0, 120)}`;
        if (!isFull && !unit.contains(root) && cleanUnitCache.get(unit) === sig) continue;
        if (isAdPost(unit)) {
          cleanUnitCache.delete(unit);
          matchedAds.push(unit);
        } else {
          cleanUnitCache.set(unit, sig);
        }
      }
      if (matchedAds.length > 0) {
        const feed = root.closest?.('[role="feed"]') || root.querySelector?.('[role="feed"]');
        const allUnits = feed && feed !== root ? findFeedUnits(feed) : units;
        const alreadyHidden = allUnits.filter((u) => u.hasAttribute(flagAttr)).length;
        if (!(allUnits.length >= 6 && matchedAds.length >= 4 && (alreadyHidden + matchedAds.length) >= allUnits.length)) {
          matchedAds.forEach((u) => { u.setAttribute(flagAttr, 'true'); });
        }
      }
      if (isFull || root.closest?.('[role="complementary"], [data-pagelet*="RightRail"]') || root.querySelector?.('[role="complementary"], [data-pagelet*="RightRail"]')) {
        hideRightRailSponsored(root, flagAttr);
      }
    }
  });
})(typeof globalThis !== 'undefined' ? globalThis : this);
