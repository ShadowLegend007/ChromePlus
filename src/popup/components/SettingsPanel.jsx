import { useRef } from 'react';
import { Detector } from '../../shared/api.js';
import { Switch } from '../../shared/components/Switch.jsx';

export function SettingsPanel({
  active,
  enabled,
  cleanWebEnabled,
  dnrEnabled,
  sitesCount,
  version,
  onToggleFilterMaster,
  onExport,
  onImportFile,
  onRestoreDefaults,
  onResetAll
}) {
  const importInputRef = useRef(null);

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (file) onImportFile(file);
  };

  return (
    <section
      className="tab-panel"
      id="panel-settings"
      role="tabpanel"
      hidden={!active}
    >
      <div className="glass-card section-card">
        <div className="section-head">
          <h2>Status &amp; Engine</h2>
          <span className="section-meta">v{version}</span>
        </div>

        <div className="stat-grid">
          <div className="stat-card">
            <span className="stat-label">Blocker</span>
            <strong className="stat-val" id="statStatus">
              {enabled ? 'Active' : 'Paused'}
            </strong>
          </div>
          <div className="stat-card">
            <span className="stat-label">DNR Rules</span>
            <strong className="stat-val" id="statDnrStatus">
              {dnrEnabled ? 'Active' : 'Off'}
            </strong>
          </div>
          <div className="stat-card">
            <span className="stat-label">Exceptions</span>
            <strong className="stat-val" id="statSitesCount">
              {sitesCount}
            </strong>
          </div>
        </div>

        <div className="toggle-list">
          <label className="toggle-item" htmlFor="genCleanWebToggle">
            <span>Enable filter rules engine</span>
            <Switch
              as="span"
              id="genCleanWebToggle"
              small
              checked={cleanWebEnabled}
              onChange={onToggleFilterMaster}
            />
          </label>
        </div>
      </div>

      <div className="glass-card section-card">
        <div className="section-head">
          <h2>Backup &amp; Reset</h2>
          <span className="section-meta">JSON</span>
        </div>
        <p className="muted-copy">
          Export your filter rules and domain exceptions or restore defaults locally.
        </p>
        <div className="btn-grid">
          <button type="button" className="secondary-btn" id="exportBtn" onClick={onExport}>
            Export JSON
          </button>
          <button
            type="button"
            className="secondary-btn"
            id="importBtn"
            onClick={() => importInputRef.current?.click()}
          >
            Import JSON
          </button>
          <input
            ref={importInputRef}
            type="file"
            id="importInput"
            accept="application/json,.json"
            hidden
            onChange={handleFileChange}
          />
          <button
            type="button"
            className="ghost-btn"
            id="restoreDefaultsBtn"
            onClick={onRestoreDefaults}
          >
            Restore Defaults
          </button>
          <button
            type="button"
            className="danger-btn"
            id="resetAllBtn"
            onClick={onResetAll}
          >
            Reset All
          </button>
        </div>
      </div>

      <div className="glass-card section-card">
        <div className="section-head">
          <h2>Site Adapters</h2>
          <span className="section-meta">{Detector.KNOWN_SITES.length} sites</span>
        </div>
        <div className="adapter-pills">
          {Detector.KNOWN_SITES.map((site) => (
            <span key={site.id} className="adapter-pill">
              {site.label}
            </span>
          ))}
        </div>
      </div>

      <div className="glass-card section-card">
        <div className="section-head">
          <h2>Privacy &amp; About Chrome+</h2>
          <span className="section-meta">Local-first</span>
        </div>
        <ul className="clean-list">
          <li>All filter preferences and domain exceptions stay locally in Chrome storage.</li>
          <li>Declarative Net Request blocks third-party ad requests without inspecting page payloads.</li>
          <li>Zero telemetry, zero browsing history collection, and no external scripts.</li>
        </ul>
        <div className="about-meta">
          <div>
            <span>Version</span>
            <strong id="aboutVersionNum">{version}</strong>
          </div>
          <div>
            <span>Manifest</span>
            <strong>V3</strong>
          </div>
          <div>
            <span>Storage</span>
            <strong>Local</strong>
          </div>
        </div>
      </div>
    </section>
  );
}
