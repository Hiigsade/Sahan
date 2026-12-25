import { copy } from '../data/sahanData';
import { RevealSection } from './RevealSection';

export function ClosingCta({ lang }) {
  const t = copy[lang];

  return (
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
  );
}
