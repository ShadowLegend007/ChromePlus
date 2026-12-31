importScripts('../storage/storage-manager.js');

const Storage = globalThis.MinimalNetwork.Storage;
const DNR_ALLOW_RULE_ID = 10001;
const CONTENT_FILES = [
  'storage/storage-manager.js',
  'content/website-detector.js',
  'content/adapters/adapter-registry.js',
  'content/adapters/youtube.js',
  'content/adapters/google.js',
  'content/adapters/github.js',
  'content/adapters/x.js',
  'content/adapters/instagram.js',
  'content/adapters/facebook.js',
  'content/adapters/reddit.js',
  'content/adapters/gmail.js',
  'content/adapters/common-sites.js',
  'content/ad-filter.js',
  'content/content.js'
];

async function syncDeclarativeNetRequest(settings) {
  try {
    const s = settings || (await Storage.getSettings());
    const enableAdRules = Boolean(s.enabled && s.cleanWeb?.enabled && s.cleanWeb?.adBlocking);

    if (enableAdRules) {
      await chrome.declarativeNetRequest.updateEnabledRulesets({
        enableRulesetIds: ['ad_rules']
      });
    } else {
      await chrome.declarativeNetRequest.updateEnabledRulesets({
        disableRulesetIds: ['ad_rules']
      });
    }

    // Build per-site allow rule for websites where ad blocking is disabled
    const excludedDomains = [];
    for (const [host, siteCfg] of Object.entries(s.sites || {})) {
      if (siteCfg.enabled === false || siteCfg.cleanWebEnabled === false) {
        excludedDomains.push(host);
        if (!host.startsWith('www.')) {
          excludedDomains.push(`www.${host}`);
        }
      }
    }

    if (enableAdRules && excludedDomains.length > 0) {
      await chrome.declarativeNetRequest.updateDynamicRules({
        removeRuleIds: [DNR_ALLOW_RULE_ID],
        addRules: [
          {
            id: DNR_ALLOW_RULE_ID,
            priority: 100,
            action: { type: 'allow' },
            condition: {
              initiatorDomains: excludedDomains,
              resourceTypes: ['script', 'image', 'xmlhttprequest', 'sub_frame', 'other']
            }
          }
        ]
      });
    } else {
      await chrome.declarativeNetRequest.updateDynamicRules({
        removeRuleIds: [DNR_ALLOW_RULE_ID]
      });
    }
  } catch (err) {
    console.warn('[Chrome+] DeclarativeNetRequest sync warning:', err?.message || err);
  }
}

async function updateBadge(settings) {
  try {
    const s = settings || (await Storage.getSettings());
    if (s.enabled && s.cleanWeb?.enabled !== false) {
      await chrome.action.setBadgeText({ text: '' });
    } else {
      await chrome.action.setBadgeText({ text: 'OFF' });
      await chrome.action.setBadgeBackgroundColor({ color: '#475569' });
    }
  } catch {
    // Ignore badge update errors during startup
  }
}

async function injectIntoTab(tab) {
  if (!tab?.id || !tab.url) return;
  if (!tab.url.startsWith('http://') && !tab.url.startsWith('https://')) return;
  try {
    const check = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: () => Boolean(globalThis.__MN_CONTENT_INITIALIZED__)
    });
    if (check?.[0]?.result === true) {
      await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: () => {
          if (typeof globalThis.__MN_REAPPLY__ === 'function') {
            globalThis.__MN_REAPPLY__();
          }
        }
      });
      return;
    }
  } catch {
    // Proceed to direct injection attempt if probe failed
  }

  try {
    if (tab.url.includes('facebook.com')) {
      await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        world: 'MAIN',
        files: ['content/adapters/facebook-network.js']
      }).catch(() => {});
    }
    await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      files: CONTENT_FILES
    });
  } catch {
    // Ignore restricted chrome:// or extension gallery tabs
  }
}

async function injectIntoOpenTabs() {
  try {
    const windows = await chrome.windows.getAll({
      populate: true,
      windowTypes: ['normal', 'app', 'popup']
    });
    const seen = new Set();
    for (const win of windows) {
      for (const tab of win.tabs || []) {
        if (!tab?.id || seen.has(tab.id)) continue;
        seen.add(tab.id);
        await injectIntoTab(tab);
      }
    }
  } catch {
    try {
      const tabs = await chrome.tabs.query({ url: ['http://*/*', 'https://*/*'] });
      for (const tab of tabs) {
        await injectIntoTab(tab);
      }
    } catch {
      // Ignore tab query errors
    }
  }
}

chrome.runtime.onInstalled.addListener(async (details) => {
  try {
    const current = await Storage.getSettings();
    if (details.reason === 'install') {
      await Storage.saveSettings(current);
    }
    await syncDeclarativeNetRequest(current);
    await updateBadge(current);
    await injectIntoOpenTabs();
  } catch (err) {
    console.warn('[Chrome+] Install setup error:', err?.message || err);
  }
});

chrome.runtime.onStartup.addListener(async () => {
  const current = await Storage.getSettings();
  await syncDeclarativeNetRequest(current);
  await updateBadge(current);
  await injectIntoOpenTabs();
});

chrome.windows.onCreated.addListener(async (win) => {
  if (!win?.id) return;
  if (win.type !== 'app' && win.type !== 'popup') return;
  try {
    const fullWin = await chrome.windows.get(win.id, { populate: true });
    for (const tab of fullWin.tabs || []) {
      await injectIntoTab(tab);
    }
  } catch {
    // Ignore transient window creation errors
  }
});

chrome.storage.onChanged.addListener(async (changes, areaName) => {
  if (areaName !== 'local' || !changes[Storage.STORAGE_KEY]) return;
  const next = Storage.sanitizeSettings(changes[Storage.STORAGE_KEY].newValue);
  await syncDeclarativeNetRequest(next);
  await updateBadge(next);
});

chrome.tabs.onUpdated.addListener((tabId, changeInfo) => {
  if (!changeInfo?.url) return;
  chrome.tabs.sendMessage(tabId, { type: 'MN_URL_CHANGED', url: changeInfo.url }).catch(() => {});
});

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (!message || typeof message.type !== 'string') return undefined;

  if (message.type === 'MN_GET_DNR_STATUS') {
    (async () => {
      try {
        const enabledRulesets = await chrome.declarativeNetRequest.getEnabledRulesets();
        sendResponse({ ok: true, enabledRulesets });
      } catch (err) {
        sendResponse({ ok: false, error: err?.message || String(err) });
      }
    })();
    return true;
  }

  return undefined;
});
