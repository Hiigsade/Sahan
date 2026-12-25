import { copy } from '../data/sahanData';
import { RevealSection } from './RevealSection';

export function ServicesShowcase({ lang, onSelectSpecialty }) {
  const t = copy[lang];

  const items = [
    {
      specialty: 'events',
      img: 'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=1000&q=80',
      alt: 'Weddings and family events',
      pills: [lang === 'en' ? 'Events' : 'Munaasabad', 'Hargeisa'],
      title: t.c1_title,
      desc: t.c1_desc,
      linkText: lang === 'en' ? 'Explore event creators →' : 'Eeg sawirqaadeyaasha →'
    },
    {
      specialty: 'videography',
      img: 'https://images.unsplash.com/photo-1554048612-b6a482bc67e5?auto=format&fit=crop&w=1000&q=80',
      alt: 'Business and product shoots',
      pills: [lang === 'en' ? 'Brand' : 'Ganacsi', 'Burco · Borama'],
      title: t.c2_title,
      desc: t.c2_desc,
      linkText: lang === 'en' ? 'Explore commercial →' : 'Eeg muuqaal-duubayaasha →'
    },
    {
      specialty: 'drone',
      img: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1000&q=80',
      alt: 'Real estate and property tours',
      pills: [lang === 'en' ? 'Aerial' : 'Hawada', 'Berbera'],
      title: t.c3_title,
      desc: t.c3_desc,
      linkText: lang === 'en' ? 'Explore drone pros →' : 'Eeg drone-ka →'
    }
  ];

  return (
    <RevealSection id="categories">
      <div className="container">
        <div className="section-header-left">
          <h2>{t.cat_title}</h2>
          <p className="section-desc">{t.cat_desc}</p>
        </div>

        <div className="grid-3">
          {items.map((item) => (
            <article key={item.specialty} className="labs-showcase-card">
              <img src={item.img} alt={item.alt} loading="lazy" />
              <div className="labs-showcase-scrim" aria-hidden="true" />
              <div className="labs-showcase-pills">
                {item.pills.map((pill) => (
                  <span key={pill} className="frosted-pill">
                    {pill}
                  </span>
                ))}
              </div>
              <div className="labs-showcase-bottom">
                <h3>{item.title}</h3>
                <p>{item.desc}</p>
                <a
                  href="#creators"
                  className="labs-showcase-link"
                  onClick={() => onSelectSpecialty(item.specialty)}
                >
                  {item.linkText}
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </RevealSection>
  );
}
