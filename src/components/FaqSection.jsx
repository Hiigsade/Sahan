import { useState } from 'react';
import { copy } from '../data/sahanData';
import { RevealSection } from './RevealSection';

export function FaqSection({ lang }) {
  const [openFaq, setOpenFaq] = useState(0);
  const t = copy[lang];

  const faqs = [
    { q: t.q1, a: t.a1 },
    { q: t.q2, a: t.a2 },
    { q: t.q3, a: t.a3 }
  ];

  return (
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
  );
}
