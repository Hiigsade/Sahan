import { useMemo } from 'react';
import { copy } from '../data/sahanData';
import { CreatorCard } from './CreatorCard';
import { RevealSection } from './RevealSection';

export function CreatorDirectory({
  creatorsList,
  lang,
  specialty,
  onSpecialtyChange,
  city,
  onCityChange,
  query,
  onQueryChange,
  onResetFilters,
  onSelectCreator
}) {
  const t = copy[lang];

  const filteredCreators = useMemo(() => {
    const q = query.trim().toLowerCase();
    return creatorsList.filter((c) => {
      if (specialty !== 'all' && c.specialty !== specialty) return false;
      if (city !== 'all' && c.city !== city) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.gear.toLowerCase().includes(q) ||
        c.role[lang].toLowerCase().includes(q) ||
        c.bio[lang].toLowerCase().includes(q)
      );
    });
  }, [creatorsList, specialty, city, query, lang]);

  return (
    <RevealSection id="creators" className="creators-section">
      <div className="container">
        <div className="section-header-left">
          <h2>{t.dir_title}</h2>
          <p className="section-desc">{t.dir_desc}</p>
        </div>

        <div className="filter-bar">
          <div className="filter-pills" role="group" aria-label="Filter by specialty">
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
                className={`filter-pill ${specialty === key ? 'active' : ''}`}
                onClick={() => onSpecialtyChange(key)}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="filter-controls">
            <select
              className="control-select"
              aria-label="Filter by city"
              value={city}
              onChange={(e) => onCityChange(e.target.value)}
            >
              <option value="all">{t.city_all}</option>
              <option value="Hargeisa">Hargeisa</option>
              <option value="Berbera">Berbera</option>
              <option value="Burco">Burco</option>
              <option value="Borama">Borama</option>
            </select>

            <input
              type="search"
              className="control-input"
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              placeholder={t.search_placeholder}
              aria-label={t.search_placeholder}
            />
          </div>
        </div>

        <div className="directory-meta-bar">
          <span className="directory-count">
            {lang === 'en'
              ? `Showing ${filteredCreators.length} of ${creatorsList.length} creators`
              : `Waxaa muuqda ${filteredCreators.length} ka mid ah ${creatorsList.length}`}
          </span>
          {(specialty !== 'all' || city !== 'all' || query.trim() !== '') && (
            <button type="button" className="clear-filters-link" onClick={onResetFilters}>
              {t.empty_reset}
            </button>
          )}
        </div>

        {filteredCreators.length === 0 ? (
          <div className="empty-state">
            <h3>{t.empty_title}</h3>
            <p>{t.empty_desc}</p>
            <button type="button" className="btn btn-outline btn-sm" onClick={onResetFilters}>
              {t.empty_reset}
            </button>
          </div>
        ) : (
          <div className="grid-3">
            {filteredCreators.map((creator, index) => (
              <CreatorCard
                key={creator.id}
                creator={creator}
                lang={lang}
                index={index}
                onSelect={onSelectCreator}
              />
            ))}
          </div>
        )}
      </div>
    </RevealSection>
  );
}
