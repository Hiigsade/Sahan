import { useMemo, useRef, useState } from 'react';
import { CreatorCard } from '../components/CreatorCard';
import { useAnimatedNumber } from '../hooks/useAnimatedNumber';
import { addonOptions, copy, SAHAN_NUMBERS, shootPresets } from '../data/sahanData';

const BUDGET_OPTIONS = [
  { id: 'all', en: 'Any budget', so: 'Qiimo kasta' },
  { id: 'under_180', en: 'Under $180', so: 'Ka yar $180' },
  { id: 'under_240', en: 'Under $240', so: 'Ka yar $240' },
  { id: 'under_300', en: 'Under $300', so: 'Ka yar $300' },
  { id: '300_plus', en: '$300+', so: '$300+' }
];

const UI_COPY = {
  en: {
    back: '← Back to home',
    eyebrow: 'Creators & Cost Estimator',
    title: 'Find creators and estimate your shoot',
    subtitle:
      'Filter verified photographers, filmmakers, and drone pros by specialty, city, budget, and availability while building your real-time shoot estimate side by side.',
    kpiVerified: 'Verified pros',
    kpiAvailable: 'Available now',
    kpiRating: 'Avg rating',
    availToggle: 'Available this week',
    budgetLabel: 'Budget',
    sortLabel: 'Sort',
    estEyebrow: 'Live Cost Estimator',
    estTitle: 'Estimate your shoot',
    estSub: 'Pick a shoot type and extras to see pricing instantly.',
    estStep1: '1. Shoot type',
    estStep2: '2. Optional add-ons',
    estBase: 'Base package',
    estAddons: 'Add-ons',
    estTotal: 'Estimated total',
    estDeposit: '30% deposit',
    estMatchBtn: 'Show matching creators',
    estClearBtn: 'Clear extras',
    estMatchCount: 'matching creators right now',
    noAddons: 'None selected',
    jumpEst: 'Open estimator ↓',
    activeFilters: 'Active filters',
    resetAll: 'Reset all filters',
    savedEmptyTitle: 'No saved creators yet',
    savedEmptyDesc: 'Tap the heart icon on any creator card or profile to save them here.'
  },
  so: {
    back: '← Ku noqo bogga hore',
    eyebrow: 'Hal-abuurrada & Xisaabiyaha',
    title: 'Hel xirfadlayaal kuna xisaabi duubistaada',
    subtitle:
      'Ku shaandhee sawirqaadeyaasha, muuqaal-duubayaasha, iyo drone pros qaybta, magaalada, miisaaniyadda, iyo diyaar-ahaanshaha adigoo dhinac kale ka xisaabinaya qiimaha.',
    kpiVerified: 'La hubiyay',
    kpiAvailable: 'Diyaar hadda',
    kpiRating: 'Celcelis qiimeyn',
    availToggle: 'Diyaar usbuucan',
    budgetLabel: 'Miisaaniyadda',
    sortLabel: 'Habee',
    estEyebrow: 'Xisaabiyaha Tooska ah',
    estTitle: 'Xisaabi qiimaha',
    estSub: 'Dooro nooca duubista iyo adeegyada dheeraadka ah.',
    estStep1: '1. Nooca duubista',
    estStep2: '2. Adeegyo dheeraad ah',
    estBase: 'Xirmada aasaasiga ah',
    estAddons: 'Dheeraadka',
    estTotal: 'Qiimaha guud ee qiyaasta',
    estDeposit: 'Carbuunta 30%',
    estMatchBtn: 'Tus xirfadlayaasha ku habboon',
    estClearBtn: 'Nadiifi dheeraadka',
    estMatchCount: 'xirfadlayaal diyaar ah hadda',
    noAddons: 'Waxba lama dooran',
    jumpEst: 'Tag xisaabiyaha ↓',
    activeFilters: 'Shaandhooyinka firfircoon',
    resetAll: 'Dib u celi dhammaan',
    savedEmptyTitle: 'Weli cidna ma aad jeclaan',
    savedEmptyDesc: 'Riix calaamadda wadnaha si aad halkan ugu kaydiso xirfadlayaasha aad ka hesho.'
  }
};

export function CreatorsEstimatorPage({
  lang = 'en',
  creatorsList = [],
  specialty,
  setSpecialty,
  city,
  setCity,
  query,
  setQuery,
  sortBy,
  setSortBy,
  onlySaved,
  setOnlySaved,
  savedIds = [],
  onToggleSaveCreator,
  onSelectCreator,
  activePresetId,
  setActivePresetId,
  selectedAddons = [],
  onToggleAddon,
  onClearAddons,
  onNavigate
}) {
  const [budgetFilter, setBudgetFilter] = useState('all');
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const resultsRef = useRef(null);
  const estimatorRef = useRef(null);

  const t = copy[lang] || copy.en;
  const ui = UI_COPY[lang] || UI_COPY.en;

  const activePreset = useMemo(
    () => shootPresets.find((p) => p.id === activePresetId) ?? shootPresets[0],
    [activePresetId]
  );

  const addonsSum = useMemo(
    () =>
      selectedAddons.reduce((sum, id) => {
        const found = addonOptions.find((a) => a.id === id);
        return sum + (found ? found.price : 0);
      }, 0),
    [selectedAddons]
  );

  const estimatedTotal = activePreset.basePrice + addonsSum;
  const animatedTotal = useAnimatedNumber(estimatedTotal);
  const depositAmount = Math.round(estimatedTotal * 0.3);

  const directoryStats = useMemo(() => {
    const verifiedCount = creatorsList.filter((c) => c.verified).length;
    const availableCount = creatorsList.filter((c) => c.availableThisWeek).length;
    const avgRating = creatorsList.length
      ? (
          creatorsList.reduce((sum, c) => sum + (Number(c.rating) || 0), 0) /
          creatorsList.length
        ).toFixed(1)
      : '5.0';
    return { verifiedCount, availableCount, avgRating };
  }, [creatorsList]);

  const presetMatchingCreatorsCount = useMemo(
    () => creatorsList.filter((c) => c.specialty === activePreset.specialty).length,
    [creatorsList, activePreset]
  );

  const filteredCreators = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = creatorsList.filter((c) => {
      if (onlySaved && !savedIds.includes(c.id)) return false;
      if (onlyAvailable && !c.availableThisWeek) return false;
      if (specialty !== 'all' && c.specialty !== specialty) return false;
      if (city !== 'all' && c.city !== city) return false;

      const rate = Number(c.rate) || 0;
      if (budgetFilter === 'under_180' && rate >= 180) return false;
      if (budgetFilter === 'under_240' && rate >= 240) return false;
      if (budgetFilter === 'under_300' && rate >= 300) return false;
      if (budgetFilter === '300_plus' && rate < 300) return false;

      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.gear.toLowerCase().includes(q) ||
        c.role[lang].toLowerCase().includes(q) ||
        c.bio[lang].toLowerCase().includes(q)
      );
    });

    const sorted = [...list];
    if (sortBy === 'price_asc') {
      sorted.sort((a, b) => Number(a.rate) - Number(b.rate));
    } else if (sortBy === 'rating_desc') {
      sorted.sort((a, b) => Number(b.rating) - Number(a.rating));
    } else if (sortBy === 'available') {
      sorted.sort(
        (a, b) => Number(Boolean(b.availableThisWeek)) - Number(Boolean(a.availableThisWeek))
      );
    }
    return sorted;
  }, [
    creatorsList,
    specialty,
    city,
    query,
    lang,
    sortBy,
    onlySaved,
    savedIds,
    onlyAvailable,
    budgetFilter
  ]);

  const hasActiveFilters =
    specialty !== 'all' ||
    city !== 'all' ||
    query.trim() !== '' ||
    sortBy !== 'recommended' ||
    onlySaved ||
    onlyAvailable ||
    budgetFilter !== 'all';

  const resetAllFilters = () => {
    setSpecialty('all');
    setCity('all');
    setQuery('');
    setSortBy('recommended');
    setOnlySaved(false);
    setOnlyAvailable(false);
    setBudgetFilter('all');
  };

  const applyEstimateToDirectory = () => {
    setSpecialty(activePreset.specialty);
    setOnlySaved(false);
    setBudgetFilter('all');
    resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSpecialtyClick = (spec) => {
    setSpecialty(spec);
    if (spec === 'events') setActivePresetId('wedding');
    if (spec === 'videography') setActivePresetId('commercial');
    if (spec === 'drone') setActivePresetId('realestate');
  };

  return (
    <section id="creators" className="subpage-section ce-page">
      <div className="container">
        <a
          href="/"
          className="subpage-back-link"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/');
          }}
        >
          {ui.back}
        </a>

        {/* Unified Editorial Header */}
        <header className="ce-header">
          <div className="ce-header-copy">
            <span className="directory-eyebrow">
              <span className="directory-eyebrow-dot" aria-hidden="true" />
              {ui.eyebrow}
            </span>
            <h1 className="ce-title">{ui.title}</h1>
            <p className="section-desc">{ui.subtitle}</p>
          </div>

          <div className="ce-header-right">
            <div className="directory-kpi-strip" aria-label="Directory summary">
              <div className="directory-kpi">
                <strong>{directoryStats.verifiedCount || creatorsList.length}</strong>
                <span>{ui.kpiVerified}</span>
              </div>
              <div className="directory-kpi">
                <strong>{directoryStats.availableCount}</strong>
                <span>{ui.kpiAvailable}</span>
              </div>
              <div className="directory-kpi">
                <strong>
                  <span className="star-icon" aria-hidden="true">★</span> {directoryStats.avgRating}
                </strong>
                <span>{ui.kpiRating}</span>
              </div>
            </div>

            <button
              type="button"
              className="btn btn-outline btn-sm ce-jump-btn"
              onClick={() =>
                estimatorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
              }
            >
              {ui.jumpEst}
            </button>
          </div>
        </header>

        {/* Split Professional Workspace: Directory + Sticky Cost Estimator */}
        <div className="ce-workspace">
          {/* LEFT: Filterable Creators Directory */}
          <div className="ce-directory-col" ref={resultsRef}>
            <div className="ce-filter-panel">
              {/* Row 1: Specialty Tabs + Saved */}
              <div className="ce-filter-row-top">
                <div className="filter-pills" role="tablist" aria-label="Filter by specialty">
                  {[
                    ['all', t.filter_all],
                    ['photography', t.filter_photo],
                    ['videography', t.filter_video],
                    ['drone', t.filter_drone],
                    ['events', t.filter_events]
                  ].map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      role="tab"
                      aria-selected={specialty === key}
                      className={`filter-pill ${specialty === key ? 'active' : ''}`}
                      onClick={() => handleSpecialtyClick(key)}
                    >
                      {label}
                    </button>
                  ))}
                  <button
                    type="button"
                    className={`filter-pill filter-pill-love ${onlySaved ? 'is-active-love' : ''}`}
                    aria-pressed={onlySaved}
                    aria-label={lang === 'so' ? 'Kuwa la jeclaaday' : 'Saved creators'}
                    title={lang === 'so' ? 'Kuwa la jeclaaday' : 'Saved creators'}
                    onClick={() => setOnlySaved((prev) => !prev)}
                  >
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill={onlySaved || savedIds.length > 0 ? 'currentColor' : 'none'}
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                    </svg>
                    <span>{savedIds.length}</span>
                  </button>
                </div>
              </div>

              {/* Row 2: Search + City + Budget + Sort + Available Toggle */}
              <div className="ce-filter-row-controls">
                <div className="control-search-wrap ce-search-grow">
                  <svg
                    className="control-search-icon"
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <circle cx="11" cy="11" r="8" />
                    <line x1="21" y1="21" x2="16.65" y2="16.65" />
                  </svg>
                  <input
                    type="search"
                    className="control-input control-input-search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={t.search_placeholder}
                    aria-label={t.search_placeholder}
                  />
                </div>

                <select
                  className="control-select"
                  aria-label="Filter by city"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                >
                  <option value="all">{t.city_all}</option>
                  <option value="Hargeisa">Hargeisa</option>
                  <option value="Berbera">Berbera</option>
                  <option value="Burco">Burco</option>
                  <option value="Borama">Borama</option>
                </select>

                <select
                  className="control-select"
                  aria-label={ui.budgetLabel}
                  value={budgetFilter}
                  onChange={(e) => setBudgetFilter(e.target.value)}
                >
                  {BUDGET_OPTIONS.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b[lang] || b.en}
                    </option>
                  ))}
                </select>

                <select
                  className="control-select"
                  aria-label={ui.sortLabel}
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                >
                  <option value="recommended">
                    {lang === 'so' ? 'La soo jeediyay' : 'Sort: Featured'}
                  </option>
                  <option value="price_asc">
                    {lang === 'so' ? 'Qiimaha: Ugu jaban' : 'Price: Low to high'}
                  </option>
                  <option value="rating_desc">
                    {lang === 'so' ? 'Qiimeynta: Ugu sareysa' : 'Rating: Highest'}
                  </option>
                  <option value="available">
                    {lang === 'so' ? 'Diyaar usbuucan' : 'Available first'}
                  </option>
                </select>

                <button
                  type="button"
                  aria-pressed={onlyAvailable}
                  className={`ce-avail-toggle ${onlyAvailable ? 'is-active' : ''}`}
                  onClick={() => setOnlyAvailable((prev) => !prev)}
                >
                  {ui.availToggle}
                </button>
              </div>
            </div>

            {/* Active Results Meta Bar */}
            <div className="directory-meta-bar ce-meta-bar">
              <span className="directory-count">
                {lang === 'en'
                  ? `Showing ${filteredCreators.length} of ${creatorsList.length} creators`
                  : `Waxaa muuqda ${filteredCreators.length} ka mid ah ${creatorsList.length}`}
              </span>
              {hasActiveFilters && (
                <button type="button" className="clear-filters-link" onClick={resetAllFilters}>
                  {ui.resetAll}
                </button>
              )}
            </div>

            {/* Creators Grid */}
            {filteredCreators.length === 0 ? (
              <div className="empty-state">
                <h3>{onlySaved ? ui.savedEmptyTitle : t.empty_title}</h3>
                <p>{onlySaved ? ui.savedEmptyDesc : t.empty_desc}</p>
                <button type="button" className="btn btn-outline btn-sm" onClick={resetAllFilters}>
                  {ui.resetAll}
                </button>
              </div>
            ) : (
              <div className="ce-creators-grid">
                {filteredCreators.map((creator, index) => (
                  <CreatorCard
                    key={creator.id}
                    creator={creator}
                    lang={lang}
                    index={index}
                    onSelect={onSelectCreator}
                    isLiked={savedIds.includes(creator.id)}
                    onToggleLike={onToggleSaveCreator}
                  />
                ))}
              </div>
            )}
          </div>

          {/* RIGHT: Sticky Live Shoot Cost Estimator */}
          <aside className="ce-estimator-col" ref={estimatorRef} aria-label="Shoot cost estimator">
            <div className="ce-est-card">
              <div className="ce-est-head">
                <div>
                  <span className="ce-est-eyebrow">{ui.estEyebrow}</span>
                  <h2>{ui.estTitle}</h2>
                  <p>{ui.estSub}</p>
                </div>
                <span className="ce-est-turnaround">{activePreset.turnaround[lang]}</span>
              </div>

              {/* Step 1: Shoot Type Presets */}
              <div className="ce-est-group">
                <div className="ce-est-label">{ui.estStep1}</div>
                <div className="ce-preset-stack" role="radiogroup" aria-label={ui.estStep1}>
                  {shootPresets.map((preset) => {
                    const isSelected = activePresetId === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        role="radio"
                        aria-checked={isSelected}
                        className={`ce-preset-btn ${isSelected ? 'is-active' : ''}`}
                        onClick={() => setActivePresetId(preset.id)}
                      >
                        <div className="ce-preset-top">
                          <strong>{preset.title[lang]}</strong>
                          <span className="ce-preset-price">${preset.basePrice}</span>
                        </div>
                        <span className="ce-preset-desc">{preset.desc[lang]}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Step 2: Optional Add-ons */}
              <div className="ce-est-group">
                <div className="ce-est-label-row">
                  <span className="ce-est-label">{ui.estStep2}</span>
                  {selectedAddons.length > 0 && onClearAddons && (
                    <button
                      type="button"
                      className="ce-clear-addons-btn"
                      onClick={onClearAddons}
                    >
                      {ui.estClearBtn}
                    </button>
                  )}
                </div>
                <div className="ce-addon-stack">
                  {addonOptions.map((addon) => {
                    const isSelected = selectedAddons.includes(addon.id);
                    return (
                      <button
                        key={addon.id}
                        type="button"
                        className={`ce-addon-btn ${isSelected ? 'is-active' : ''}`}
                        aria-pressed={isSelected}
                        onClick={() => onToggleAddon(addon.id)}
                      >
                        <span className="ce-addon-left">
                          <span className="ce-addon-check" aria-hidden="true">
                            {isSelected ? '✓' : ''}
                          </span>
                          <span>{addon.label[lang]}</span>
                        </span>
                        <span className="ce-addon-price">+${addon.price}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Breakdown & Total */}
              <div className="ce-est-summary">
                <div className="ce-breakdown-rows">
                  <div>
                    <span>{ui.estBase}</span>
                    <strong>${activePreset.basePrice}</strong>
                  </div>
                  <div>
                    <span>{ui.estAddons}</span>
                    <strong>{addonsSum > 0 ? `+$${addonsSum}` : ui.noAddons}</strong>
                  </div>
                  <div className="ce-breakdown-deposit">
                    <span>{ui.estDeposit} (Zaad/eDahab)</span>
                    <strong>${depositAmount}</strong>
                  </div>
                </div>

                <div className="ce-total-row">
                  <div>
                    <div className="ce-total-label">{ui.estTotal}</div>
                    <div className="ce-total-match">
                      {presetMatchingCreatorsCount} {ui.estMatchCount}
                    </div>
                  </div>
                  <div className="ce-total-value">${animatedTotal}</div>
                </div>

                <button
                  type="button"
                  className="btn btn-primary ce-match-cta"
                  onClick={applyEstimateToDirectory}
                >
                  <span>{ui.estMatchBtn}</span>
                  <span aria-hidden="true">→</span>
                </button>

                <div className="ce-est-payline">
                  <span>
                    Zaad/eDahab: <strong className="sahan-num-fmt"><em className="sahan-num-prefix">63/65</em>{SAHAN_NUMBERS.zaad.slice(2)}</strong>
                  </span>
                  <span aria-hidden="true">·</span>
                  <a href={`tel:+252${SAHAN_NUMBERS.telesom}`} className="sahan-num-fmt">
                    <em className="sahan-num-prefix">63/65</em>{SAHAN_NUMBERS.telesom.slice(2)}
                  </a>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
