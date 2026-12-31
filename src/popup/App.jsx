import { useCallback, useEffect, useState } from 'react';
import { Storage, Detector } from '../shared/api.js';
import { useToast } from '../shared/hooks/useToast.js';
import { Toast } from '../shared/components/Toast.jsx';
import { FloatingHeader } from './components/FloatingHeader.jsx';
import { FloatingDock } from './components/FloatingDock.jsx';
import { CleanWebPanel } from './components/CleanWebPanel.jsx';
import { SitePanel } from './components/SitePanel.jsx';
import { SettingsPanel } from './components/SettingsPanel.jsx';

const INITIAL_SITE = { supported: false, hostname: '', label: 'Unsupported page', id: 'unsupported' };

export function App() {
  const [settings, setSettings] = useState(null);
  const [siteInfo, setSiteInfo] = useState(INITIAL_SITE);
  const [activeTab, setActiveTab] = useState('cleanweb');
  const [dnrEnabled, setDnrEnabled] = useState(true);
  const { message, visible, showToast } = useToast(2200);

  const version = chrome.runtime?.getManifest?.().version || '1.0.0';

  const refreshDnrStatus = useCallback(async () => {
    try {
      const resp = await chrome.runtime?.sendMessage?.({ type: 'MN_GET_DNR_STATUS' });
      if (resp?.ok) {
        setDnrEnabled(Boolean(resp.enabledRulesets?.includes('ad_rules')));
      }
    } catch {
      // Ignore transient DNR status query errors
    }
  }, []);

  const loadState = useCallback(async () => {
    const loaded = await Storage.getSettings();
    let detected = { ...INITIAL_SITE };

    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (tab?.url) {
        const probe = Detector.detect(tab.url);
        if (probe?.supported) {
          detected = probe;
        }
      }
      if (tab?.id && detected.supported) {
        try {
          const reply = await chrome.tabs.sendMessage(tab.id, { type: 'MN_GET_PAGE_STATUS' });
          if (reply?.ok && reply.site) {
            detected = reply.site;
          }
        } catch {
          // Tab might not have received content script yet
        }
      }
    } catch {
      // Ignore query failures in standalone extension window tests
    }

    setSettings(loaded);
    setSiteInfo(detected);
    refreshDnrStatus();
  }, [refreshDnrStatus]);

  useEffect(() => {
    loadState();

    const onChanged = (changes, area) => {
      if (area === 'local' && changes[Storage.STORAGE_KEY]) {
        setSettings(Storage.sanitizeSettings(changes[Storage.STORAGE_KEY].newValue));
        refreshDnrStatus();
      }
    };
    chrome.storage?.onChanged?.addListener(onChanged);
    return () => chrome.storage?.onChanged?.removeListener(onChanged);
  }, [loadState, refreshDnrStatus]);

  const mutateSettings = useCallback(async (updater) => {
    const next = await Storage.updateSettings(updater);
    setSettings(next);
    refreshDnrStatus();
    return next;
  }, [refreshDnrStatus]);

  const mutateSite = useCallback(async (host, patch) => {
    if (!host) return null;
    const next = await Storage.updateSiteSettings(host, patch);
    setSettings(next);
    refreshDnrStatus();
    return next;
  }, [refreshDnrStatus]);

  const safeSettings = settings || Storage.createDefaultSettings();
  const effective = Storage.resolveEffectiveSettings(safeSettings, siteInfo.hostname);
  const siteConfig = siteInfo.hostname ? safeSettings.sites[Storage.normalizeHost(siteInfo.hostname)] || null : null;

  const handleExport = () => {
    const payload = Storage.exportSettingsPayload(safeSettings);
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `chrome-plus-adblocker-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast('Settings exported');
  };

  const handleImportFile = async (file) => {
    try {
      const text = await file.text();
      const parsed = Storage.parseImportedSettings(text);
      const saved = await Storage.saveSettings(parsed);
      setSettings(saved);
      refreshDnrStatus();
      showToast('Settings imported');
    } catch (err) {
      showToast(err?.message || 'Invalid JSON configuration');
    }
  };

  const handleResetAll = async () => {
    const reset = await Storage.resetAllSettings();
    setSettings(reset);
    refreshDnrStatus();
    showToast('All Chrome+ settings reset');
  };

  return (
    <div className="app-shell">
      <FloatingHeader
        enabled={safeSettings.enabled}
        siteActive={effective.active}
        hostname={siteInfo.hostname}
        label={siteInfo.label}
        onToggleMaster={(val) =>
          mutateSettings((draft) => {
            draft.enabled = val;
          })
        }
      />

      <main className="tab-stage">
        <CleanWebPanel
          active={activeTab === 'cleanweb'}
          enabled={safeSettings.enabled}
          cleanWeb={safeSettings.cleanWeb}
          onToggleCleanWebKey={(key, val) =>
            mutateSettings((draft) => {
              draft.cleanWeb[key] = val;
            })
          }
        />

        <SitePanel
          active={activeTab === 'site'}
          siteInfo={siteInfo}
          effective={effective}
          siteConfig={siteConfig}
          sites={safeSettings.sites}
          onToggleSiteEnabled={async (val) => {
            await mutateSite(siteInfo.hostname, { enabled: val });
            showToast(val ? `Ad blocker enabled on ${siteInfo.hostname}` : `Ad blocker paused on ${siteInfo.hostname}`);
          }}
          onToggleSiteCleanWeb={async (val) => {
            await mutateSite(siteInfo.hostname, { cleanWebEnabled: val });
            showToast(val ? `DOM filtering enabled on ${siteInfo.hostname}` : `DOM filtering paused on ${siteInfo.hostname}`);
          }}
          onResetSite={async () => {
            if (!siteInfo.hostname) return;
            const next = await Storage.resetSiteSettings(siteInfo.hostname);
            setSettings(next);
            refreshDnrStatus();
            showToast(`Reset rules for ${siteInfo.hostname}`);
          }}
          onAddSite={async (host) => {
            await mutateSite(host, { enabled: false });
            showToast(`Added exception for ${host}`);
          }}
          onUpdateSite={async (host, patch) => {
            await mutateSite(host, patch);
            showToast(`Updated rules for ${host}`);
          }}
          onRemoveSite={async (host) => {
            const next = await Storage.resetSiteSettings(host);
            setSettings(next);
            refreshDnrStatus();
            showToast(`Removed exception for ${host}`);
          }}
        />

        <SettingsPanel
          active={activeTab === 'settings'}
          enabled={safeSettings.enabled}
          cleanWebEnabled={Boolean(safeSettings.cleanWeb?.enabled)}
          dnrEnabled={dnrEnabled}
          sitesCount={Object.keys(safeSettings.sites || {}).length}
          version={version}
          onToggleFilterMaster={(val) =>
            mutateSettings((draft) => {
              draft.cleanWeb.enabled = val;
            })
          }
          onExport={handleExport}
          onImportFile={handleImportFile}
          onRestoreDefaults={handleResetAll}
          onResetAll={handleResetAll}
        />
      </main>

      <FloatingDock activeTab={activeTab} onSelectTab={setActiveTab} />

      <Toast id="popupToast" message={message} visible={visible} />
    </div>
  );
}
