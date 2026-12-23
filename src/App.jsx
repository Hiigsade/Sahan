import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Navbar } from './components/Navbar';
import { HeroShowcase } from './components/HeroShowcase';
import { CreatorCard } from './components/CreatorCard';
import { CreatorModal } from './components/CreatorModal';
import { AiMatchmaker } from './components/AiMatchmaker';
import { AdminLoginPage } from './pages/AdminLoginPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { ReviewPage } from './pages/ReviewPage';
import { apiUrl } from './lib/api';
import { useScrollReveal } from './hooks/useScrollReveal';
import { useAnimatedNumber } from './hooks/useAnimatedNumber';
import {
  addonOptions,
  copy,
  creators as fallbackCreators,
  shootPresets,
  telemetryTicker
} from './data/sahanData';

function RevealSection({ id, className = '', children }) {
  const [ref, isVisible] = useScrollReveal({ threshold: 0.08 });
  return (
    <section
      id={id}
      ref={ref}
      className={`reveal-section ${isVisible ? 'is-visible' : ''} ${className}`.trim()}
    >
      {children}
    </section>
  );
}

export function App() {
  const [lang, setLang] = useState('en');
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem('sahan-theme');
    if (saved === 'dark' || saved === 'light') return saved;
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });
  const [specialty, setSpecialty] = useState('all');
  const [city, setCity] = useState('all');
  const [query, setQuery] = useState('');
  const [pathname, setPathname] = useState(() => window.location.pathname || '/');
  const [selectedCreator, setSelectedCreator] = useState(null);
  const [creatorsList, setCreatorsList] = useState(fallbackCreators);

  const navigate = useCallback((to, { replace = false } = {}) => {
    if (replace) {
      window.history.replaceState({}, '', to);
    } else {
      window.history.pushState({}, '', to);
    }
    setPathname(to);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  useEffect(() => {
    const onPopState = () => setPathname(window.location.pathname || '/');
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Redirect bare /admin to /admin/dashboard (which then redirects to /admin/login if unauthenticated)
  useEffect(() => {
    if (pathname === '/admin' || pathname === '/admin/') {
      navigate('/admin/dashboard', { replace: true });
    }
  }, [pathname, navigate]);

  const loadCreators = async () => {
    try {
      const res = await fetch(apiUrl('/api/creators'));
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data.creators) && data.creators.length > 0) {
        setCreatorsList(data.creators);
      }
    } catch {
      // Keep fallback static data if API is offline
    }
  };

  useEffect(() => {
    loadCreators();
  }, []);

  const [activePresetId, setActivePresetId] = useState('wedding');
  const [selectedAddons, setSelectedAddons] = useState(['drone']);
  const [openFaq, setOpenFaq] = useState(0);
  const [heroMounted, setHeroMounted] = useState(false);
  const heroRef = useRef(null);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem('sahan-theme', theme);
  }, [theme]);

  useEffect(() => {
    const id = requestAnimationFrame(() => setHeroMounted(true));
    return () => cancelAnimationFrame(id);
  }, []);

  const statCreators = useAnimatedNumber(heroMounted ? 40 : 0, 900);
  const statHours = useAnimatedNumber(heroMounted ? 48 : 0, 900);

  const handleHeroMouseMove = (e) => {
    const el = heroRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--gx', `${e.clientX - rect.left}px`);
    el.style.setProperty('--gy', `${e.clientY - rect.top}px`);
  };

  const t = copy[lang];
  const toggleTheme = () => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));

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

  const resetFilters = () => {
    setSpecialty('all');
    setCity('all');
    setQuery('');
  };

  const handleEstimatorMatch = () => {
    setSpecialty(activePreset.specialty);
    setCity('all');
    setQuery('');
    document.getElementById('creators')?.scrollIntoView({ behavior: 'smooth' });
  };

  const faqs = [
    { q: t.q1, a: t.a1 },
    { q: t.q2, a: t.a2 },
    { q: t.q3, a: t.a3 }
  ];

  if (pathname.startsWith('/review/')) {
    const bookingRef = decodeURIComponent(pathname.replace(/^\/review\//, '').split('/')[0] || '');
    return (
      <ReviewPage
        bookingRef={bookingRef}
        theme={theme}
        onToggleTheme={toggleTheme}
        onNavigate={navigate}
      />
    );
  }

  if (pathname === '/admin/login' || pathname === '/admin/login/') {
    return <AdminLoginPage theme={theme} onToggleTheme={toggleTheme} onNavigate={navigate} />;
  }

  if (pathname === '/admin/dashboard' || pathname === '/admin/dashboard/' || pathname === '/admin' || pathname === '/admin/') {
    return (
      <AdminDashboardPage
        theme={theme}
        onToggleTheme={toggleTheme}
        onNavigate={navigate}
        onCreatorsChanged={loadCreators}
      />
    );
  }

  return (
    <>
      <Navbar
        lang={lang}
        onLangChange={setLang}
        theme={theme}
        onToggleTheme={toggleTheme}
      />

      <main>
        {/* Architectural Split Hero */}
        <section className="hero" ref={heroRef} onMouseMove={handleHeroMouseMove}>
          <div className="hero-grid-bg" aria-hidden="true" />
          <div className="hero-aura" aria-hidden="true" />
          <div className="container hero-grid">
            <div className="hero-copy">
              <div className="hero-pill hero-enter-1">
                <span className="hero-pill-dot" aria-hidden="true" />
                <span>{t.hero_badge}</span>
              </div>
              <h1 className="hero-kinetic-title" aria-label={t.hero_title}>
                {t.hero_title.split(' ').map((word, idx) => (
                  <span key={`${word}-${idx}`} className="word-mask">
                    <span
                      className="word-inner"
                      style={{ '--word-delay': `${idx * 42}ms` }}
                    >
                      {word}&nbsp;
                    </span>
                  </span>
                ))}
              </h1>
              <p className="hero-sub hero-enter-2">{t.hero_sub}</p>
              <div className="hero-cta hero-enter-3">
                <a href="#creators" className="btn btn-primary btn-arrow">
                  <span>{t.hero_btn_browse}</span>
                  <span className="arrow-glyph" aria-hidden="true">→</span>
                </a>
                <a href="#estimator" className="btn btn-outline">
                  {t.hero_btn_plan}
                </a>
              </div>

              <div className="hero-stats hero-enter-4">
                <div>
                  <div className="stat-value">{statCreators}+</div>
                  <div className="stat-label">{t.stat_1_lbl}</div>
                </div>
                <div>
                  <div className="stat-value">
                    {statHours} {lang === 'en' ? 'hours' : 'saac'}
                  </div>
                  <div className="stat-label">{t.stat_2_lbl}</div>
                </div>
                <div>
                  <div className="stat-value">{t.stat_3_val}</div>
                  <div className="stat-label">{t.stat_3_lbl}</div>
                </div>
              </div>
            </div>

            <HeroShowcase lang={lang} />
          </div>
        </section>

        {/* Kinetic Telemetry Marquee */}
        <div className="telemetry-marquee" aria-hidden="true">
          <div className="marquee-track">
            {[...telemetryTicker, ...telemetryTicker].map((item, idx) => (
              <span key={`${item}-${idx}`} className="marquee-item">
                <span className="marquee-dot" />
                {item}
              </span>
            ))}
          </div>
        </div>

        {/* Creator Directory */}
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
                    onClick={() => setSpecialty(key)}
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
                  onChange={(e) => setCity(e.target.value)}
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
                  onChange={(e) => setQuery(e.target.value)}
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
                <button type="button" className="clear-filters-link" onClick={resetFilters}>
                  {t.empty_reset}
                </button>
              )}
            </div>

            {filteredCreators.length === 0 ? (
              <div className="empty-state">
                <h3>{t.empty_title}</h3>
                <p>{t.empty_desc}</p>
                <button type="button" className="btn btn-outline btn-sm" onClick={resetFilters}>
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
                    onSelect={setSelectedCreator}
                  />
                ))}
              </div>
            )}
          </div>
        </RevealSection>

        {/* Interactive Shoot Estimator */}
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
                      onClick={handleEstimatorMatch}
                    >
                      {t.est_cta}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </RevealSection>

        {/* Services Showcase (Balanced 3-column Obsidian Bento Cards) */}
        <RevealSection id="categories">
          <div className="container">
            <div className="section-header-left">
              <h2>{t.cat_title}</h2>
              <p className="section-desc">{t.cat_desc}</p>
            </div>

            <div className="grid-3">
              <article className="labs-showcase-card">
                <img
                  src="https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=1000&q=80"
                  alt="Weddings and family events"
                  loading="lazy"
                />
                <div className="labs-showcase-scrim" aria-hidden="true" />
                <div className="labs-showcase-pills">
                  <span className="frosted-pill">{lang === 'en' ? 'Events' : 'Munaasabad'}</span>
                  <span className="frosted-pill">Hargeisa</span>
                </div>
                <div className="labs-showcase-bottom">
                  <h3>{t.c1_title}</h3>
                  <p>{t.c1_desc}</p>
                  <a
                    href="#creators"
                    className="labs-showcase-link"
                    onClick={() => setSpecialty('events')}
                  >
                    {lang === 'en' ? 'Explore event creators →' : 'Eeg sawirqaadeyaasha →'}
                  </a>
                </div>
              </article>

              <article className="labs-showcase-card">
                <img
                  src="https://images.unsplash.com/photo-1554048612-b6a482bc67e5?auto=format&fit=crop&w=1000&q=80"
                  alt="Business and product shoots"
                  loading="lazy"
                />
                <div className="labs-showcase-scrim" aria-hidden="true" />
                <div className="labs-showcase-pills">
                  <span className="frosted-pill">{lang === 'en' ? 'Brand' : 'Ganacsi'}</span>
                  <span className="frosted-pill">Burco · Borama</span>
                </div>
                <div className="labs-showcase-bottom">
                  <h3>{t.c2_title}</h3>
                  <p>{t.c2_desc}</p>
                  <a
                    href="#creators"
                    className="labs-showcase-link"
                    onClick={() => setSpecialty('videography')}
                  >
                    {lang === 'en' ? 'Explore commercial →' : 'Eeg muuqaal-duubayaasha →'}
                  </a>
                </div>
              </article>

              <article className="labs-showcase-card">
                <img
                  src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1000&q=80"
                  alt="Real estate and property tours"
                  loading="lazy"
                />
                <div className="labs-showcase-scrim" aria-hidden="true" />
                <div className="labs-showcase-pills">
                  <span className="frosted-pill">{lang === 'en' ? 'Aerial' : 'Hawada'}</span>
                  <span className="frosted-pill">Berbera</span>
                </div>
                <div className="labs-showcase-bottom">
                  <h3>{t.c3_title}</h3>
                  <p>{t.c3_desc}</p>
                  <a
                    href="#creators"
                    className="labs-showcase-link"
                    onClick={() => setSpecialty('drone')}
                  >
                    {lang === 'en' ? 'Explore drone pros →' : 'Eeg drone-ka →'}
                  </a>
                </div>
              </article>
            </div>
          </div>
        </RevealSection>

        {/* Packages */}
        <RevealSection id="packages">
          <div className="container">
            <div className="section-header-left">
              <h2>{t.pkg_title}</h2>
              <p className="section-desc">{t.pkg_desc}</p>
            </div>

            <div className="pricing-grid">
              <div className="pricing-panel">
                <div>
                  <h3>{t.p1_name}</h3>
                  <p className="price-sub">{t.p1_desc}</p>
                  <div className="price-figure">{t.p1_price}</div>
                  <div className="price-sub">{t.p1_sub}</div>
                  <ul className="feature-list">
                    <li>
                      <span className="check">✓</span>
                      <span>{t.p1_f1}</span>
                    </li>
                    <li>
                      <span className="check">✓</span>
                      <span>{t.p1_f2}</span>
                    </li>
                    <li>
                      <span className="check">✓</span>
                      <span>{t.p1_f3}</span>
                    </li>
                    <li>
                      <span className="check">✓</span>
                      <span>{t.p1_f4}</span>
                    </li>
                  </ul>
                </div>
                <a href="#creators" className="btn btn-outline">
                  {t.p1_btn}
                </a>
              </div>

              <div className="pricing-panel pro">
                <div>
                  <div className="pro-header-row">
                    <h3>{t.p2_name}</h3>
                    <span className="pro-badge">{t.p2_badge}</span>
                  </div>
                  <p className="price-sub">{t.p2_desc}</p>
                  <div className="price-figure">{t.p2_price}</div>
                  <div className="price-sub">{t.p2_sub}</div>
                  <ul className="feature-list">
                    <li>
                      <span className="check">✓</span>
                      <span>{t.p2_f1}</span>
                    </li>
                    <li>
                      <span className="check">✓</span>
                      <span>{t.p2_f2}</span>
                    </li>
                    <li>
                      <span className="check">✓</span>
                      <span>{t.p2_f3}</span>
                    </li>
                    <li>
                      <span className="check">✓</span>
                      <span>{t.p2_f4}</span>
                    </li>
                  </ul>
                </div>
                <a href="#estimator" className="btn btn-primary">
                  {t.p2_btn}
                </a>
              </div>
            </div>
          </div>
        </RevealSection>

        {/* FAQ */}
        <RevealSection id="faq">
          <div className="container">
            <div className="section-header-left">
              <h2>{t.faq_title}</h2>
            </div>

            <div className="faq-list">
              {faqs.map((item, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div key={item.q} className={`faq-item ${isOpen ? 'open' : ''}`}>
                    <button
                      type="button"
                      className="faq-q"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                    >
                      <span>{item.q}</span>
                      <span className="faq-plus">+</span>
                    </button>
                    <div className="faq-a-wrap">
                      <div className="faq-a">
                        <div className="faq-a-inner">{item.a}</div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </RevealSection>

        {/* Closing CTA */}
        <RevealSection className="cta-section">
          <div className="container">
            <div className="cta-row">
              <div>
                <h2>{t.cta_title}</h2>
                <p>{t.cta_desc}</p>
              </div>
              <a href="#creators" className="btn btn-primary btn-arrow">
                <span>{t.cta_btn}</span>
                <span className="arrow-glyph" aria-hidden="true">→</span>
              </a>
            </div>
          </div>
        </RevealSection>
      </main>

      <footer className="studio-footer">
        <div className="container footer-inner">
          <div>{t.footer_copy}</div>
          <div className="footer-links">
            <a href="#creators">{t.nav_creators}</a>
            <a href="#estimator">{t.nav_estimator}</a>
            <a href="#packages">{t.footer_terms}</a>
            <a href="tel:+252637747744">{t.footer_contact}</a>
          </div>
        </div>
      </footer>

      <CreatorModal
        creator={selectedCreator}
        lang={lang}
        onClose={() => setSelectedCreator(null)}
      />

      <AiMatchmaker lang={lang} onSelectCreator={setSelectedCreator} />
    </>
  );
}

export default App;
