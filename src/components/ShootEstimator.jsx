import { useMemo, useState } from 'react';
import { addonOptions, copy, shootPresets } from '../data/sahanData';
import { useAnimatedNumber } from '../hooks/useAnimatedNumber';
import { RevealSection } from './RevealSection';

export function ShootEstimator({ lang, onMatchCreators }) {
  const [activePresetId, setActivePresetId] = useState('wedding');
  const [selectedAddons, setSelectedAddons] = useState(['drone']);
  const t = copy[lang];

  const activePreset = useMemo(
    () => shootPresets.find((p) => p.id === activePresetId) ?? shootPresets[0],
    [activePresetId]
  );

  const estimatedTotal = useMemo(() => {
    const addonsSum = selectedAddons.reduce((sum, id) => {
      const found = addonOptions.find((a) => a.id === id);
      return sum + (found ? found.price : 0);
    }, 0);
    return activePreset.basePrice + addonsSum;
  }, [activePreset, selectedAddons]);

  const animatedTotal = useAnimatedNumber(estimatedTotal);

  const toggleAddon = (id) => {
    setSelectedAddons((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <RevealSection id="estimator">
      <div className="container">
        <div className="section-header-left">
          <h2>{t.est_title}</h2>
          <p className="section-desc">{t.est_desc}</p>
        </div>

        <div className="demo-layout">
          <div className="scenario-list" role="tablist" aria-label="Shoot types">
            {shootPresets.map((preset) => (
              <button
                key={preset.id}
                type="button"
                role="tab"
                aria-selected={activePresetId === preset.id}
                className={`scenario-btn ${activePresetId === preset.id ? 'active' : ''}`}
                onClick={() => setActivePresetId(preset.id)}
              >
                <div className="scenario-title">{preset.title[lang]}</div>
                <div className="scenario-desc">{preset.desc[lang]}</div>
              </button>
            ))}
          </div>

          <div className="estimator-window">
            <div className="estimator-topbar">
              <div className="estimator-identity">
                <div className="estimator-avatar">S</div>
                <div>
                  <div className="estimator-name">{t.est_panel_title}</div>
                  <div className="estimator-meta">{t.est_panel_meta}</div>
                </div>
              </div>
              <span className="meta-tag available">{activePreset.turnaround[lang]}</span>
            </div>

            <div className="estimator-body">
              <div>
                <div className="form-label" style={{ marginBottom: 10 }}>
                  {t.est_addons_label}
                </div>
                <div className="addon-grid">
                  {addonOptions.map((addon) => {
                    const isSelected = selectedAddons.includes(addon.id);
                    return (
                      <button
                        key={addon.id}
                        type="button"
                        className={`addon-btn ${isSelected ? 'active' : ''}`}
                        aria-pressed={isSelected}
                        onClick={() => toggleAddon(addon.id)}
                      >
                        <span className="addon-left">
                          <span className="addon-check" aria-hidden="true">
                            {isSelected ? '✓' : ''}
                          </span>
                          <span>{addon.label[lang]}</span>
                        </span>
                        <span className="addon-price">+${addon.price}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="estimator-breakdown">
                <span>
                  {activePreset.title[lang]} (${activePreset.basePrice})
                </span>
                <span>
                  {selectedAddons.length > 0
                    ? `+ ${selectedAddons.length} ${lang === 'en' ? 'add-on(s)' : 'adeeg'}`
                    : lang === 'en'
                      ? 'No add-ons selected'
                      : 'Adeeg dheeraad ah lama dooran'}
                </span>
              </div>

              <div className="estimate-summary">
                <div>
                  <div className="estimate-total">${animatedTotal}</div>
                  <div className="estimate-sub">
                    {t.est_total_label} · {activePreset.matchedCount}{' '}
                    {lang === 'en' ? 'creators available' : 'xirfadlayaal diyaar ah'}
                  </div>
                </div>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => onMatchCreators(activePreset.specialty)}
                >
                  {t.est_cta}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </RevealSection>
  );
}
