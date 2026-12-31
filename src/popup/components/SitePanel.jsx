import { useState } from 'react';
import { Storage } from '../../shared/api.js';
import { Switch } from '../../shared/components/Switch.jsx';

export function SitePanel({
  active,
  siteInfo,
  effective,
  siteConfig,
  sites,
  onToggleSiteEnabled,
  onToggleSiteCleanWeb,
  onResetSite,
  onAddSite,
  onUpdateSite,
  onRemoveSite
}) {
  const [domainInput, setDomainInput] = useState('');
  const hasHost = Boolean(siteInfo.supported && siteInfo.hostname);
  const siteEnabled = effective.siteEnabled !== false;
  const siteCleanWebEnabled = siteConfig?.cleanWebEnabled !== false;
  const siteEntries = Object.entries(sites || {}).sort(([a], [b]) => a.localeCompare(b));

  const handleAdd = (event) => {
    event.preventDefault();
    const host = Storage.normalizeHost(domainInput);
    if (!host) return;
    onAddSite(host);
    setDomainInput('');
  };

  return (
    <section
      className="tab-panel"
      id="panel-site"
      role="tabpanel"
      hidden={!active}
    >
      <div className="glass-card section-card">
        <div className="section-head">
          <h2>Current Website</h2>
          <span className="section-meta">{siteInfo.label || 'Universal'}</span>
        </div>

        <div className="site-banner">
          <span className={`site-banner-dot${siteEnabled ? '' : ' is-paused'}`} />
          <span className="site-domain-line" id="siteDomainText">
            {hasHost
              ? `${siteInfo.hostname} — ${siteEnabled ? 'Ad blocker active' : 'Paused on this site'}`
              : 'Open an http:// or https:// site to set rules'}
          </span>
        </div>

        <div className={`toggle-list${hasHost ? '' : ' is-disabled'}`}>
          <label className="toggle-item" htmlFor="siteEnableToggle">
            <span>Enable ad blocker on this site</span>
            <Switch
              as="span"
              id="siteEnableToggle"
              small
              checked={hasHost ? siteEnabled : false}
              onChange={(val) => hasHost && onToggleSiteEnabled(val)}
            />
          </label>
          <label className="toggle-item" htmlFor="siteCleanWebToggle">
            <span>Block sponsored &amp; DOM elements</span>
            <Switch
              as="span"
              id="siteCleanWebToggle"
              small
              checked={hasHost ? siteCleanWebEnabled : false}
              onChange={(val) => hasHost && onToggleSiteCleanWeb(val)}
            />
          </label>
        </div>

        <div className="action-row">
          <button
            type="button"
            className="ghost-btn full-width"
            id="siteResetBtn"
            disabled={!hasHost || !siteConfig}
            onClick={onResetSite}
          >
            Reset Site Rules
          </button>
        </div>
      </div>

      <div className="glass-card section-card">
        <div className="section-head">
          <h2>Site Exceptions</h2>
          <span className="section-meta">{siteEntries.length}</span>
        </div>

        <form className="add-site-form" onSubmit={handleAdd}>
          <input
            type="text"
            className="text-input"
            id="addSiteInput"
            placeholder="example.com"
            value={domainInput}
            onChange={(event) => setDomainInput(event.target.value)}
            aria-label="Website domain"
          />
          <button type="submit" className="primary-btn" id="addSiteBtn">
            Add
          </button>
        </form>

        {siteEntries.length === 0 ? (
          <p className="muted-copy">
            No domain exceptions yet. Add a host above or toggle the current site to create one.
          </p>
        ) : (
          <div className="site-rules-list" id="siteRulesList">
            {siteEntries.map(([host, cfg]) => {
              const siteOn = cfg.enabled !== false;
              const filterOn = cfg.cleanWebEnabled !== false;
              return (
                <div key={host} className="site-rule-row">
                  <div className="site-rule-top">
                    <span className="site-rule-host">{host}</span>
                    <button
                      type="button"
                      className="icon-remove-btn"
                      onClick={() => onRemoveSite(host)}
                    >
                      Remove
                    </button>
                  </div>
                  <div className="site-rule-controls">
                    <label className="mini-toggle">
                      <span>Blocker</span>
                      <Switch
                        as="span"
                        small
                        checked={siteOn}
                        onChange={(val) => onUpdateSite(host, { enabled: val })}
                      />
                    </label>
                    <label className="mini-toggle">
                      <span>DOM Filter</span>
                      <Switch
                        as="span"
                        small
                        checked={filterOn}
                        onChange={(val) => onUpdateSite(host, { cleanWebEnabled: val })}
                      />
                    </label>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
