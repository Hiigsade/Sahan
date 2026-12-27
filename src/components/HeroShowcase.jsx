import { useEffect, useState } from 'react';
import weddingImg from '../assets/images/service_wedding_cinema_1798104426551.jpg';
import commercialImg from '../assets/images/service_commercial_studio_1798104427130.jpg';
import droneImg from '../assets/images/service_realestate_drone_1798104425757.jpg';
import eventImg from '../assets/images/service_conference_event_1798104425426.jpg';

const SHOWCASE_SLIDES = [
  {
    id: 'weddings',
    image: weddingImg,
    label: { en: 'Weddings', so: 'Aroosyada' },
    title: { en: 'Wedding & henna cinema', so: 'Duubista aroosyada & xinaha' },
    meta: { en: 'Hargeisa  |  4K film & photo', so: 'Hargeisa  |  Muuqaal 4K & sawirro' }
  },
  {
    id: 'commercial',
    image: commercialImg,
    label: { en: 'Commercial', so: 'Ganacsi' },
    title: { en: 'Brand & product studio', so: 'Xayeysiiska ganacsiga' },
    meta: { en: 'Hargeisa  |  48h turnaround', so: 'Hargeisa  |  48 saac gudahood' }
  },
  {
    id: 'aerial',
    image: droneImg,
    label: { en: 'Aerial', so: 'Drone' },
    title: { en: 'Property & drone coverage', so: 'Muuqaallada hawada & guryaha' },
    meta: { en: 'Berbera  |  Licensed drone ops', so: 'Berbera  |  Duuliyeyaal la hubiyay' }
  },
  {
    id: 'events',
    image: eventImg,
    label: { en: 'Events', so: 'Shirar' },
    title: { en: 'Conferences & live events', so: 'Shirarka & munaasabadaha' },
    meta: { en: 'Burco & Borama  |  Multi-cam team', so: 'Burco & Borama  |  Koox kaamiro' }
  }
];

export function HeroShowcase({ lang = 'en' }) {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % SHOWCASE_SLIDES.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, []);

  const current = SHOWCASE_SLIDES[activeIndex];

  return (
    <div className="hero-media-col">
      <figure className="hero-photo-frame">
        {SHOWCASE_SLIDES.map((slide, idx) => (
          <img
            key={slide.id}
            src={slide.image}
            alt={slide.title[lang]}
            className={`hero-photo-img ${idx === activeIndex ? 'is-active' : ''}`}
            loading={idx === 0 ? 'eager' : 'lazy'}
          />
        ))}
        <div className="hero-photo-scrim" aria-hidden="true" />
        <figcaption className="hero-photo-caption">
          <strong className="hero-photo-title">{current.title[lang]}</strong>
          <span className="hero-photo-meta">{current.meta[lang]}</span>
        </figcaption>
      </figure>

      <div className="hero-photo-tabs" role="tablist" aria-label="Featured shoot categories">
        {SHOWCASE_SLIDES.map((slide, idx) => (
          <button
            key={slide.id}
            type="button"
            role="tab"
            aria-selected={idx === activeIndex}
            className={`hero-photo-tab ${idx === activeIndex ? 'is-active' : ''}`}
            onClick={() => setActiveIndex(idx)}
          >
            {slide.label[lang]}
          </button>
        ))}
      </div>
    </div>
  );
}
