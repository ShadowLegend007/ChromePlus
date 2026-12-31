import { Switch } from '../../shared/components/Switch.jsx';

const CLEAN_WEB_ITEMS = [
  { key: 'adBlocking', id: 'cwAdBlocking', label: 'Block network & page ads' },
  { key: 'sponsoredContent', id: 'cwSponsored', label: 'Sponsored posts & results' },
  { key: 'recommendedContent', id: 'cwRecommended', label: 'Recommended carousels' },
  { key: 'promotionalBanners', id: 'cwPromo', label: 'Promotional banners & popups' },
  { key: 'hideSidebars', id: 'cwSidebars', label: 'Distraction sidebars' }
];

export function CleanWebPanel({
  active,
  enabled,
  cleanWeb,
  onToggleCleanWebKey
}) {
  const filtersActive = Boolean(enabled && cleanWeb.enabled);

  return (
    <section
      className="tab-panel is-centered"
      id="panel-cleanweb"
      role="tabpanel"
      hidden={!active}
    >
      <div className="glass-card section-card">
        <div className="section-head">
          <h2>Ad &amp; Distraction Filters</h2>
          <span className="section-meta">
            {filtersActive ? 'Active' : 'Paused'}
          </span>
        </div>

        <div className="toggle-list">
          {CLEAN_WEB_ITEMS.map((item) => (
            <label key={item.key} className="toggle-item" htmlFor={item.id}>
              <span>{item.label}</span>
              <Switch
                as="span"
                id={item.id}
                small
                checked={Boolean(cleanWeb[item.key])}
                onChange={(val) => onToggleCleanWebKey(item.key, val)}
              />
            </label>
          ))}
        </div>
      </div>
    </section>
  );
}
