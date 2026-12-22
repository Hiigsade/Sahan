import { useEffect, useState } from 'react';
import { copy } from '../data/sahanData';
import { SahanMark } from './SahanLogo';

export function Navbar({ lang, onLangChange, theme, onToggleTheme }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const t = copy[lang];

  useEffect(() => {
    const onScroll = () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) {
        setScrollProgress(0);
        return;
      }
      setScrollProgress(Math.min(100, Math.max(0, (window.scrollY / docHeight) * 100)));
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header className="navbar">
      <div className="container nav-inner">
        <a href="#" className="brand" aria-label="Sahan Home">
          <SahanMark size={34} />
          <span className="brand-word">SAHAN</span>
        </a>

        <nav className="nav-links" aria-label="Primary navigation">
          <a href="#creators">{t.nav_creators}</a>
          <a href="#estimator">{t.nav_estimator}</a>
          <a href="#categories">{t.nav_categories}</a>
          <a href="#packages">{t.nav_packages}</a>
        </nav>

        <div className="nav-actions">
          <button
            type="button"
            className="theme-toggle-btn"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {theme === 'dark' ? (
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
              </svg>
            ) : (
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
              </svg>
            )}
          </button>

          <div className="lang-toggle" role="group" aria-label="Language Switcher">
            <button
              type="button"
              className={`lang-btn ${lang === 'en' ? 'active' : ''}`}
              onClick={() => onLangChange('en')}
            >
              EN
            </button>
            <button
              type="button"
              className={`lang-btn ${lang === 'so' ? 'active' : ''}`}
              onClick={() => onLangChange('so')}
            >
              SO
            </button>
          </div>

          <a href="#creators" className="btn btn-primary btn-sm nav-cta-desktop">
            {t.nav_cta}
          </a>

          <button
            type="button"
            className="mobile-menu-btn"
            aria-label="Toggle navigation menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            {menuOpen ? '✕' : '☰'}
          </button>
        </div>
      </div>

      <div className="nav-progress-track" aria-hidden="true">
        <div className="nav-progress-bar" style={{ width: `${scrollProgress}%` }} />
      </div>

      <div className={`mobile-drawer ${menuOpen ? 'open' : ''}`}>
        <a href="#creators" onClick={() => setMenuOpen(false)}>
          {t.nav_creators}
        </a>
        <a href="#estimator" onClick={() => setMenuOpen(false)}>
          {t.nav_estimator}
        </a>
        <a href="#categories" onClick={() => setMenuOpen(false)}>
          {t.nav_categories}
        </a>
        <a href="#packages" onClick={() => setMenuOpen(false)}>
          {t.nav_packages}
        </a>
        <a href="#faq" onClick={() => setMenuOpen(false)}>
          {t.nav_faq}
        </a>
        <a href="#creators" className="btn btn-primary btn-sm" onClick={() => setMenuOpen(false)}>
          {t.nav_cta}
        </a>
      </div>
    </header>
  );
}
