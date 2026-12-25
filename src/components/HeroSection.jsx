import { useEffect, useRef, useState } from 'react';
import { copy } from '../data/sahanData';
import { useAnimatedNumber } from '../hooks/useAnimatedNumber';
import { HeroShowcase } from './HeroShowcase';

export function HeroSection({ lang }) {
  const [heroMounted, setHeroMounted] = useState(false);
  const heroRef = useRef(null);
  const t = copy[lang];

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

  return (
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
                <span className="word-inner" style={{ '--word-delay': `${idx * 42}ms` }}>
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
  );
}
