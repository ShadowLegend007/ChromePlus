(function initMinimalNetworkContent(global) {
  'use strict';

  if (global.__MN_CONTENT_INITIALIZED__) {
    if (typeof global.__MN_REAPPLY__ === 'function') {
      global.__MN_REAPPLY__();
    }
    return;
  }
  global.__MN_CONTENT_INITIALIZED__ = true;

  const MN = global.MinimalNetwork || {};
  const Storage = MN.Storage;
  const Detector = MN.Detector;
  const AdFilter = MN.AdFilter;

  if (!Storage || !Detector || !AdFilter) return;

  let currentSite = Detector.detect(global.location?.href, global.document);
  let latestEffective = null;
  let observer = null;
  let debounceTimer = null;
  let idleHandle = null;
  let firstPendingAt = 0;
  const pendingRoots = new Set();
  let lastUrl = global.location?.href || '';
  let applyGeneration = 0;

  function hasMnId(el) {
    const id = el?.getAttribute?.('id');
    return typeof id === 'string' && id.startsWith('mn-');
  }

  function clearScheduledFlush() {
    if (debounceTimer !== null) {
      clearTimeout(debounceTimer);
      debounceTimer = null;
    }
    if (idleHandle !== null) {
      global.cancelIdleCallback?.(idleHandle);
      idleHandle = null;
    }
  }

  function scheduleFlush(delayMs = 180) {
    if (pendingRoots.size === 0) return;
    const now = Date.now();
    if (!firstPendingAt) firstPendingAt = now;
    const waitMs = Math.min(delayMs, Math.max(0, 320 - (now - firstPendingAt)));
    clearScheduledFlush();
    debounceTimer = setTimeout(() => {
      debounceTimer = null;
      if (typeof global.requestIdleCallback === 'function') {
        idleHandle = global.requestIdleCallback(() => {
          idleHandle = null;
          flushPendingMutations();
        }, { timeout: 120 });
      } else {
        flushPendingMutations();
      }
    }, waitMs);
  }

  function flushPendingMutations() {
    firstPendingAt = 0;
    if (!latestEffective?.active || pendingRoots.size === 0) {
      pendingRoots.clear();
      return;
    }
    const allRoots = Array.from(pendingRoots);
    pendingRoots.clear();

    const coalesced = [];
    for (let i = 0; i < allRoots.length; i++) {
      const node = allRoots[i];
      if (!node.isConnected) continue;
      let covered = false;
      for (let j = 0; j < allRoots.length; j++) {
        if (i !== j && allRoots[j].contains?.(node)) {
          covered = true;
          break;
        }
      }
      if (!covered) coalesced.push(node);
    }

    const batch = coalesced.slice(0, 48);
    for (let i = 48; i < coalesced.length; i++) {
      pendingRoots.add(coalesced[i]);
    }

    for (const root of batch) {
      AdFilter.scan(root, latestEffective, currentSite);
    }

    if (pendingRoots.size > 0) {
      scheduleFlush(48);
    }
  }

  function handleMutations(mutations) {
    if (!latestEffective?.active) return;

    const curUrl = global.location?.href || '';
    if (curUrl !== lastUrl) {
      handleNavigationChange();
    }

    for (let i = 0; i < mutations.length; i++) {
      const m = mutations[i];
      if (m.type === 'attributes') {
        const target = m.target;
        if (target === global.document?.documentElement) continue;
        if (target?.nodeType === 1 && target !== global.document?.body) {
          if (!hasMnId(target)) {
            pendingRoots.add(target);
          }
        }
        continue;
      }
      if (m.type !== 'childList' || m.addedNodes.length === 0) continue;
      for (let j = 0; j < m.addedNodes.length; j++) {
        const node = m.addedNodes[j];
        if (node.nodeType !== 1) continue;
        if (hasMnId(node)) continue;
        pendingRoots.add(node);
      }
    }

    if (pendingRoots.size > 0) {
      scheduleFlush(180);
    }
  }

  function ensureObserver() {
    if (!global.MutationObserver || !global.document?.documentElement) return;
    if (!observer) {
      observer = new global.MutationObserver(handleMutations);
      observer.observe(global.document.documentElement, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ['aria-label', 'aria-labelledby', 'href', 'role']
      });
    }
  }

  async function applyAll() {
    applyGeneration += 1;
    const myGen = applyGeneration;

    ensureObserver();
    currentSite = Detector.detect(global.location?.href, global.document);
    if (!currentSite.supported) return;

    const settings = await Storage.getSettings();
    if (myGen !== applyGeneration) return;
    const effective = Storage.resolveEffectiveSettings(settings, currentSite.hostname);
    latestEffective = effective;

    AdFilter.apply(effective, currentSite, global.document);

    if (effective.active) {
      ensureObserver();
    }
  }

  function handleNavigationChange() {
    const nextUrl = global.location?.href || '';
    if (nextUrl === lastUrl) return;
    lastUrl = nextUrl;
    const nextSite = Detector.detect(nextUrl, global.document);
    if (latestEffective && nextSite.id === currentSite?.id && nextSite.hostname === currentSite?.hostname) {
      currentSite = nextSite;
      if (global.document?.body) {
        AdFilter.scan(global.document.body, latestEffective, currentSite);
      }
      return;
    }
    applyAll();
  }

  global.__MN_REAPPLY__ = () => applyAll();

  applyAll();

  if (global.document?.readyState === 'loading') {
    global.document.addEventListener('DOMContentLoaded', () => {
      applyAll();
      ensureObserver();
    }, { once: true });
  } else {
    ensureObserver();
  }

  if (global.chrome?.storage?.onChanged) {
    global.chrome.storage.onChanged.addListener((changes, areaName) => {
      if (areaName === 'local' && changes[Storage.STORAGE_KEY]) {
        applyAll();
      }
    });
  }

  if (global.chrome?.runtime?.onMessage) {
    global.chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
      if (!message || typeof message.type !== 'string') return undefined;

      if (message.type === 'MN_URL_CHANGED') {
        handleNavigationChange();
        return undefined;
      }

      if (message.type === 'MN_GET_PAGE_STATUS') {
        sendResponse({
          ok: true,
          site: currentSite,
          active: Boolean(latestEffective?.active),
          cleanWebActive: Boolean(latestEffective?.cleanWeb?.active)
        });
        return undefined;
      }

      return undefined;
    });
  }

  global.addEventListener('popstate', handleNavigationChange);
  global.addEventListener('hashchange', handleNavigationChange);
  global.addEventListener('yt-navigate-finish', handleNavigationChange);
  global.navigation?.addEventListener?.('navigatesuccess', handleNavigationChange);
  global.addEventListener('load', () => {
    if (latestEffective?.active && global.document?.body) {
      AdFilter.scan(global.document.body, latestEffective, currentSite);
    }
  });
  global.addEventListener('pageshow', (event) => {
    if (event?.persisted) {
      applyAll();
    }
  });
  global.document?.addEventListener?.('visibilitychange', () => {
    if (global.document?.visibilityState === 'visible') {
      handleNavigationChange();
      ensureObserver();
    }
  });

  global.addEventListener('pagehide', () => {
    clearScheduledFlush();
    observer?.disconnect();
    observer = null;
  });
})(typeof globalThis !== 'undefined' ? globalThis : this);
