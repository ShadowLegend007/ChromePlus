(function initStorageManager(global) {
  'use strict';

  const STORAGE_KEY = 'minimal_network_settings_v1';

  function createDefaultCleanWeb() {
    return {
      enabled: true,
      adBlocking: true,
      sponsoredContent: true,
      recommendedContent: false,
      promotionalBanners: true,
      hideSidebars: false
    };
  }

  function createDefaultSettings() {
    return {
      version: 1,
      enabled: true,
      cleanWeb: createDefaultCleanWeb(),
      sites: {}
    };
  }

  function normalizeHost(input) {
    if (!input || typeof input !== 'string') return '';
    let trimmed = input.trim().toLowerCase();
    if (!trimmed) return '';
    if (!/^[a-z]+:\/\//.test(trimmed)) {
      trimmed = `https://${trimmed}`;
    }
    try {
      const url = new URL(trimmed);
      let host = url.hostname.toLowerCase();
      if (host.startsWith('www.')) host = host.slice(4);
      return host;
    } catch {
      return '';
    }
  }

  function sanitizeSiteEntry(raw) {
    if (!raw || typeof raw !== 'object') return null;
    const entry = {
      enabled: typeof raw.enabled === 'boolean' ? raw.enabled : null,
      cleanWebEnabled: typeof raw.cleanWebEnabled === 'boolean' ? raw.cleanWebEnabled : null
    };
    if (entry.enabled === null && entry.cleanWebEnabled === null) {
      return null;
    }
    return entry;
  }

  function sanitizeSettings(raw) {
    const def = createDefaultSettings();
    if (!raw || typeof raw !== 'object') return def;

    const out = createDefaultSettings();
    out.enabled = typeof raw.enabled === 'boolean' ? raw.enabled : def.enabled;

    if (raw.cleanWeb && typeof raw.cleanWeb === 'object') {
      for (const key of Object.keys(def.cleanWeb)) {
        if (typeof raw.cleanWeb[key] === 'boolean') {
          out.cleanWeb[key] = raw.cleanWeb[key];
        }
      }
    }

    if (raw.sites && typeof raw.sites === 'object' && !Array.isArray(raw.sites)) {
      for (const [rawHost, siteCfg] of Object.entries(raw.sites)) {
        const host = normalizeHost(rawHost);
        if (!host) continue;
        const cleanEntry = sanitizeSiteEntry(siteCfg);
        if (cleanEntry) {
          out.sites[host] = cleanEntry;
        }
      }
    }

    return out;
  }

  function resolveEffectiveSettings(settings, hostname) {
    const base = sanitizeSettings(settings);
    const host = normalizeHost(hostname || '');
    const siteOverride = host && base.sites[host] ? base.sites[host] : null;

    const siteEnabled = siteOverride && typeof siteOverride.enabled === 'boolean'
      ? siteOverride.enabled
      : true;

    const effectiveCleanWebEnabled = base.enabled && siteEnabled && base.cleanWeb.enabled &&
      (siteOverride && typeof siteOverride.cleanWebEnabled === 'boolean'
        ? siteOverride.cleanWebEnabled
        : true);

    return {
      host,
      globalEnabled: base.enabled,
      siteEnabled,
      active: base.enabled && siteEnabled,
      cleanWeb: {
        ...base.cleanWeb,
        active: effectiveCleanWebEnabled
      },
      siteOverride
    };
  }

  async function getSettings() {
    if (!global.chrome?.storage?.local) return createDefaultSettings();
    const res = await global.chrome.storage.local.get(STORAGE_KEY);
    return sanitizeSettings(res[STORAGE_KEY]);
  }

  async function saveSettings(nextSettings) {
    const clean = sanitizeSettings(nextSettings);
    if (global.chrome?.storage?.local) {
      await global.chrome.storage.local.set({ [STORAGE_KEY]: clean });
    }
    return clean;
  }

  async function updateSettings(updater) {
    const current = await getSettings();
    const draft = JSON.parse(JSON.stringify(current));
    const mutated = (await updater(draft)) || draft;
    return saveSettings(mutated);
  }

  async function updateSiteSettings(hostname, patch) {
    const host = normalizeHost(hostname);
    if (!host) return getSettings();
    return updateSettings((draft) => {
      const existing = draft.sites[host] || {};
      const merged = sanitizeSiteEntry({ ...existing, ...patch });
      if (merged) {
        draft.sites[host] = merged;
      } else {
        delete draft.sites[host];
      }
      return draft;
    });
  }

  async function resetSiteSettings(hostname) {
    const host = normalizeHost(hostname);
    if (!host) return getSettings();
    return updateSettings((draft) => {
      delete draft.sites[host];
      return draft;
    });
  }

  async function resetAllSettings() {
    return saveSettings(createDefaultSettings());
  }

  function exportSettingsPayload(settings) {
    return JSON.stringify({
      app: 'Chrome+',
      exportedAt: new Date().toISOString(),
      settings: sanitizeSettings(settings)
    }, null, 2);
  }

  function parseImportedSettings(jsonText) {
    if (typeof jsonText !== 'string' || jsonText.length > 2 * 1024 * 1024) {
      throw new Error('Invalid or oversized settings file.');
    }
    const parsed = JSON.parse(jsonText);
    const candidate = parsed && typeof parsed === 'object' && parsed.settings ? parsed.settings : parsed;
    if (!candidate || typeof candidate !== 'object' || Array.isArray(candidate)) {
      throw new Error('Settings JSON must be an object.');
    }
    return sanitizeSettings(candidate);
  }

  const api = {
    STORAGE_KEY,
    createDefaultCleanWeb,
    createDefaultSettings,
    normalizeHost,
    sanitizeSettings,
    resolveEffectiveSettings,
    getSettings,
    saveSettings,
    updateSettings,
    updateSiteSettings,
    resetSiteSettings,
    resetAllSettings,
    exportSettingsPayload,
    parseImportedSettings
  };

  global.MinimalNetwork = global.MinimalNetwork || {};
  global.MinimalNetwork.Storage = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
