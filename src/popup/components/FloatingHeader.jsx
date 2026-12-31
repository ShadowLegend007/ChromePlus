import { BrandLogo } from '../../shared/components/BrandLogo.jsx';
import { Switch } from '../../shared/components/Switch.jsx';

export function FloatingHeader({
  enabled,
  siteActive,
  hostname,
  label,
  onToggleMaster
}) {
  const isPaused = !enabled || (hostname && !siteActive);
  const statusText = !enabled
    ? 'Paused'
    : hostname && !siteActive
      ? 'Site paused'
      : 'Blocking active';

  return (
    <header className="glass-pill floating-header">
      <div className="brand-row">
        <div className="brand-logo" aria-hidden="true">
          <BrandLogo size={28} />
        </div>
        <div className="brand-copy">
          <div className="brand-name-row">
            <h1 className="brand-title">Chrome+</h1>
            <span className={`status-pill${isPaused ? ' is-paused' : ''}`} id="statusPill">
              {statusText}
            </span>
          </div>
          <p className="site-subtitle" id="headerSiteLabel">
            {hostname || label || 'Ad & distraction blocker'}
          </p>
        </div>
      </div>

      <Switch
        id="masterToggle"
        checked={enabled}
        onChange={onToggleMaster}
        title="Enable or pause Chrome+ ad blocker globally"
        ariaLabel="Toggle Chrome+ ad blocker globally"
      />
    </header>
  );
}
