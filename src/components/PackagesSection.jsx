import { copy } from '../data/sahanData';
import { RevealSection } from './RevealSection';

export function PackagesSection({ lang }) {
  const t = copy[lang];

  return (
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
                <li><span className="check">✓</span><span>{t.p1_f1}</span></li>
                <li><span className="check">✓</span><span>{t.p1_f2}</span></li>
                <li><span className="check">✓</span><span>{t.p1_f3}</span></li>
                <li><span className="check">✓</span><span>{t.p1_f4}</span></li>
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
                <li><span className="check">✓</span><span>{t.p2_f1}</span></li>
                <li><span className="check">✓</span><span>{t.p2_f2}</span></li>
                <li><span className="check">✓</span><span>{t.p2_f3}</span></li>
                <li><span className="check">✓</span><span>{t.p2_f4}</span></li>
              </ul>
            </div>
            <a href="#estimator" className="btn btn-primary">
              {t.p2_btn}
            </a>
          </div>
        </div>
      </div>
    </RevealSection>
  );
}
