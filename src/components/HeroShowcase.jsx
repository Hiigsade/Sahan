import { useEffect, useRef, useState } from 'react';
import { heroSlides } from '../data/sahanData';

export function HeroShowcase({ lang }) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const tiltRef = useRef(null);

  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % heroSlides.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [paused]);

  const handleMouseMove = (e) => {
    const el = tiltRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const rx = (0.5 - py) * 9;
    const ry = (px - 0.5) * 11;
    el.style.setProperty('--hero-rx', `${rx.toFixed(2)}deg`);
    el.style.setProperty('--hero-ry', `${ry.toFixed(2)}deg`);
    el.style.setProperty('--hero-sx', `${(px * 100).toFixed(1)}%`);
    el.style.setProperty('--hero-sy', `${(py * 100).toFixed(1)}%`);
  };

  const handleMouseLeave = () => {
    setPaused(false);
    const el = tiltRef.current;
    if (!el) return;
    el.style.setProperty('--hero-rx', '0deg');
    el.style.setProperty('--hero-ry', '0deg');
  };

  const current = heroSlides[activeIdx];
  const prevSlide = () => setActiveIdx((prev) => (prev - 1 + heroSlides.length) % heroSlides.length);
  const nextSlide = () => setActiveIdx((prev) => (prev + 1) % heroSlides.length);

  return (
    <div className="hero-3d-stage">
      <div className="hero-3d-orbit" aria-hidden="true" />
      <div
        ref={tiltRef}
        className="hero-visual hero-enter-visual hero-3d-card"
        onMouseEnter={() => setPaused(true)}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
      >
        <div className="hero-3d-sheen" aria-hidden="true" />
        <div className="viewfinder-frame">
        {/* Animated slide progress segments */}
        <div className="hero-progress-segments" aria-hidden="true">
          {heroSlides.map((slide, idx) => (
            <div key={slide.id} className="hero-seg-track">
              <div
                className={`hero-seg-fill ${idx === activeIdx ? 'is-running' : idx < activeIdx ? 'is-done' : ''}`}
                style={{ animationPlayState: paused ? 'paused' : 'running' }}
              />
            </div>
          ))}
        </div>

        {heroSlides.map((slide, idx) => (
          <img
            key={slide.id}
            src={slide.image}
            alt={slide.title[lang]}
            className={`hero-slide-img ${idx === activeIdx ? 'is-active' : ''}`}
          />
        ))}

        <div className="hero-frame-scrim" aria-hidden="true" />

        <div className="hero-frame-controls">
          <button
            type="button"
            className="hero-nav-btn"
            aria-label="Previous shoot"
            onClick={prevSlide}
          >
            ‹
          </button>
          <button
            type="button"
            className="hero-nav-btn"
            aria-label="Next shoot"
            onClick={nextSlide}
          >
            ›
          </button>
        </div>
      </div>

      <div className="hero-visual-bar">
        <div>
          <span className="hero-visual-title">{current.title[lang]}</span>
          <span className="hero-visual-meta"> · {current.meta[lang]}</span>
        </div>
        <span className="hero-slide-index">
          0{activeIdx + 1} / 0{heroSlides.length}
        </span>
      </div>
      </div>
    </div>
  );
}
