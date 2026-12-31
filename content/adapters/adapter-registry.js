(function initAdapterRegistry(global) {
  'use strict';

  const adapters = new Map();

  function register(adapter) {
    if (!adapter || !adapter.id) return;
    adapters.set(adapter.id, adapter);
  }

  function get(siteId) {
    return adapters.get(siteId) || null;
  }

  // Collect matching elements from root itself, its closest ancestor, and descendants.
  function collectCandidates(root, selector) {
    const out = new Set();
    if (!root || root.nodeType !== 1) return [];
    try {
      if (root.matches?.(selector)) out.add(root);
      const ancestor = root.closest?.(selector);
      if (ancestor) out.add(ancestor);
      const descendants = root.querySelectorAll?.(selector);
      if (descendants) {
        for (let i = 0; i < descendants.length; i++) out.add(descendants[i]);
      }
    } catch {
      // Ignore invalid selector edge cases
    }
    return Array.from(out);
  }

  const INVISIBLE_TEXT_RE = /[\u00AD\u034F\u061C\u115F\u1160\u17B4\u17B5\u180E\u200B-\u200F\u202A-\u202E\u2060-\u206F\uFEFF\uFFA0]/g;

  function cleanText(str) {
    return (str || '').replace(INVISIBLE_TEXT_RE, '').replace(/[\u00A0\s]+/g, ' ').trim();
  }

  function resolveAriaLabel(el, doc) {
    const direct = el.getAttribute?.('aria-label');
    if (direct) return cleanText(direct);
    const labelledBy = el.getAttribute?.('aria-labelledby');
    if (!labelledBy || !doc?.getElementById) return '';
    const parts = [];
    for (const id of labelledBy.split(/\s+/)) {
      if (!id) continue;
      const target = doc.getElementById(id);
      if (target) parts.push(target.textContent || '');
    }
    return cleanText(parts.join(' '));
  }

  function isElementVisuallyHidden(el) {
    if (!el || !global.getComputedStyle) return false;
    try {
      const cs = global.getComputedStyle(el);
      if (cs.display === 'none' || cs.visibility === 'hidden' || parseFloat(cs.opacity) < 0.05) return true;
      if (parseFloat(cs.fontSize) < 2) return true;
      if (cs.color === 'transparent' || cs.color === 'rgba(0, 0, 0, 0)') return true;
      if (cs.clip === 'rect(0px, 0px, 0px, 0px)') return true;
      if (cs.clipPath && /inset\(\s*(?:50|100)%/i.test(cs.clipPath)) return true;
      if (cs.transform === 'matrix(0, 0, 0, 0, 0, 0)') return true;
      if ((cs.overflow === 'hidden' || cs.overflow === 'clip' || cs.overflowX === 'hidden' || cs.overflowY === 'hidden') &&
        (parseFloat(cs.width) < 1 || parseFloat(cs.height) < 1 || cs.maxWidth === '0px' || cs.maxHeight === '0px')) {
        return true;
      }
      if (cs.position === 'absolute' || cs.position === 'fixed') {
        const rect = el.getBoundingClientRect();
        if (rect.width <= 1 || rect.height <= 1 || rect.top < -50 || rect.left < -50 || rect.left > 4000) return true;
      }
    } catch {
      // Ignore style read errors
    }
    return false;
  }

  function readPseudoContent(el, pseudo) {
    if (!global.getComputedStyle) return '';
    try {
      const raw = global.getComputedStyle(el, pseudo)?.content;
      if (!raw || raw === 'none' || raw === 'normal') return '';
      if (!((raw.startsWith('"') && raw.endsWith('"')) || (raw.startsWith("'") && raw.endsWith("'")))) {
        return '';
      }
      return raw.slice(1, -1).replace(INVISIBLE_TEXT_RE, '');
    } catch {
      return '';
    }
  }

  // Extract visible text ignoring hidden/offscreen decoy spans and sorting flex-ordered fragments.
  function getVisibleText(el) {
    if (!el) return '';
    if (!el.children || el.children.length === 0) {
      const own = cleanText(el.textContent || '');
      if (own) return own;
      return cleanText(`${readPseudoContent(el, '::before')}${readPseudoContent(el, '::after')}`);
    }
    const raw = el.textContent || '';
    if (raw.length > 420) return '';

    const doc = el.ownerDocument || global.document;
    const walker = doc?.createTreeWalker?.(el, 4 /* NodeFilter.SHOW_TEXT */);
    if (!walker || !global.getComputedStyle) {
      return cleanText(raw);
    }

    let isFlexContainer = false;
    let isRowReverse = false;
    try {
      const rootCs = global.getComputedStyle(el);
      isFlexContainer = rootCs.display === 'flex' || rootCs.display === 'inline-flex';
      isRowReverse = isFlexContainer && rootCs.flexDirection === 'row-reverse';
    } catch {
      isFlexContainer = false;
    }

    const segments = [];
    let node;
    let index = 0;
    const getFlexOrder = (parent) => {
      if (!isFlexContainer) return 0;
      let flexItem = parent;
      while (flexItem && flexItem.parentElement && flexItem.parentElement !== el) {
        flexItem = flexItem.parentElement;
      }
      if (!flexItem || flexItem.parentElement !== el) return 0;
      try {
        return Number(global.getComputedStyle(flexItem).order) || 0;
      } catch {
        return 0;
      }
    };

    while ((node = walker.nextNode())) {
      const parent = node.parentElement;
      if (!parent) continue;
      let hidden = false;
      let cur = parent;
      while (cur && cur !== el) {
        if (isElementVisuallyHidden(cur)) {
          hidden = true;
          break;
        }
        cur = cur.parentElement;
      }
      if (hidden) continue;
      segments.push({ text: node.nodeValue || '', order: getFlexOrder(parent), index: index++ });
    }

    // Also inspect leaf children that render characters via ::before / ::after content
    const leaves = el.querySelectorAll?.('span, b, i, strong, em') || [];
    for (let i = 0; i < Math.min(leaves.length, 40); i++) {
      const leaf = leaves[i];
      if (leaf.children.length > 0 || isElementVisuallyHidden(leaf)) continue;
      const before = readPseudoContent(leaf, '::before');
      const after = readPseudoContent(leaf, '::after');
      if (before || after) {
        segments.push({ text: `${before}${after}`, order: getFlexOrder(leaf), index: index++ });
      }
    }

    if (isFlexContainer && (isRowReverse || segments.some((s) => s.order !== 0))) {
      segments.sort((a, b) => a.order - b.order || (isRowReverse ? b.index - a.index : a.index - b.index));
    }

    return cleanText(segments.map((s) => s.text).join(''));
  }

  global.MinimalNetwork = global.MinimalNetwork || {};
  global.MinimalNetwork.Adapters = {
    register,
    get,
    collectCandidates,
    resolveAriaLabel,
    getVisibleText
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
