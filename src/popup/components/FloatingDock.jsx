import { useCallback, useLayoutEffect, useRef } from 'react';

const TABS = [
  {
    id: 'cleanweb',
    label: 'Filters',
    icon: (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        <path d="m9 12 2 2 4-4" />
      </svg>
    )
  },
  {
    id: 'site',
    label: 'This Site',
    icon: (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
        <circle cx="12" cy="12" r="9" />
        <path d="M3 12h18" />
        <path d="M12 3a14 14 0 0 1 0 18 14 14 0 0 1 0-18" />
      </svg>
    )
  },
  {
    id: 'settings',
    label: 'Settings',
    icon: (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
        <circle cx="12" cy="12" r="3" />
        <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
      </svg>
    )
  }
];

export function FloatingDock({ activeTab, onSelectTab }) {
  const tabsRef = useRef(null);
  const indicatorRef = useRef(null);
  const btnRefs = useRef([]);

  const syncIndicator = useCallback(() => {
    const activeIdx = TABS.findIndex((t) => t.id === activeTab);
    const btn = btnRefs.current[Math.max(0, activeIdx)];
    const indicator = indicatorRef.current;
    if (!btn || !indicator) return;
    indicator.style.width = `${btn.offsetWidth}px`;
    indicator.style.transform = `translate3d(${btn.offsetLeft}px, 0, 0)`;
  }, [activeTab]);

  useLayoutEffect(() => {
    syncIndicator();
    if (typeof ResizeObserver !== 'function' || !tabsRef.current) return undefined;
    const ro = new ResizeObserver(syncIndicator);
    ro.observe(tabsRef.current);
    return () => ro.disconnect();
  }, [syncIndicator]);

  return (
    <nav className="glass-pill floating-dock" aria-label="Chrome+ navigation">
      <div className="dock-tabs" role="tablist" ref={tabsRef}>
        <span className="dock-indicator" ref={indicatorRef} aria-hidden="true" />
        {TABS.map((tab, index) => (
          <button
            key={tab.id}
            ref={(el) => {
              btnRefs.current[index] = el;
            }}
            type="button"
            className="dock-btn"
            role="tab"
            aria-selected={activeTab === tab.id ? 'true' : 'false'}
            aria-controls={`panel-${tab.id}`}
            onClick={() => onSelectTab(tab.id)}
          >
            {tab.icon}
            <span>{tab.label}</span>
          </button>
        ))}
      </div>
    </nav>
  );
}
