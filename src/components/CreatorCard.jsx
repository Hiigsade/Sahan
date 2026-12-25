import { useRef } from 'react';
import { copy } from '../data/sahanData';
import { SocialLinks } from './SocialLinks';

export function CreatorCard({ creator, lang, index, onSelect }) {
  const cardRef = useRef(null);
  const t = copy[lang];

  const handleMouseMove = (e) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const rx = ((y / rect.height) - 0.5) * -6;
    const ry = ((x / rect.width) - 0.5) * 6;

    el.style.setProperty('--mx', `${x}px`);
    el.style.setProperty('--my', `${y}px`);
    el.style.setProperty('--rx', `${rx.toFixed(2)}deg`);
    el.style.setProperty('--ry', `${ry.toFixed(2)}deg`);
  };

  const handleMouseLeave = () => {
    const el = cardRef.current;
    if (!el) return;
    el.style.setProperty('--rx', '0deg');
    el.style.setProperty('--ry', '0deg');
  };

  return (
    <article
      ref={cardRef}
      className="creator-card reveal-card"
      style={{ '--stagger': `${index * 70}ms` }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      <div className="creator-spotlight" aria-hidden="true" />
      <div>
        <div className="creator-cover-wrap">
          <img
            className="creator-cover"
            src={creator.coverUrl}
            alt={creator.name}
            loading="lazy"
          />
          <div className="card-shimmer" aria-hidden="true" />
          <span className="cover-city-pill">{creator.city}</span>
        </div>

        <div className="creator-body">
          <div className="creator-top">
            <div>
              <h3 className="creator-name">
                <span>{creator.name}</span>
                {creator.verified && (
                  <span
                    className="verified-check-badge"
                    title="Verified by Sahan"
                    aria-label="Verified by Sahan"
                  >
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  </span>
                )}
              </h3>
              <div className="creator-role">{creator.role[lang]}</div>
            </div>
            <div className="creator-rate">
              <span>${creator.rate}</span>
              <span className="creator-rate-unit">{creator.rateUnit[lang]}</span>
            </div>
          </div>

          <p className="creator-bio">{creator.bio[lang]}</p>

          <div className="creator-specs-line">
            <span className="creator-gear-text">{creator.gear}</span>
            <span className={`avail-status ${creator.availableThisWeek ? 'is-ready' : ''}`}>
              <span className="avail-dot" aria-hidden="true" />
              {creator.availableThisWeek ? t.available_badge : t.booked_badge}
            </span>
          </div>

          <SocialLinks socials={creator.socials} creatorName={creator.name} />
        </div>
      </div>

      <div className="creator-footer">
        <div className="creator-rating">
          <span className="star-icon" aria-hidden="true">★</span>{' '}
          <strong>{creator.rating}</strong>{' '}
          <span className="review-count">({creator.reviews})</span>
        </div>
        <button
          type="button"
          className="btn btn-primary btn-sm btn-arrow"
          onClick={() => onSelect(creator)}
        >
          <span>{t.view_portfolio}</span>
          <span className="arrow-glyph" aria-hidden="true">→</span>
        </button>
      </div>
    </article>
  );
}
