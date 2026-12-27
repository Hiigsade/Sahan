import { SAHAN_NUMBERS } from '../data/sahanData';
import studioPhoto from '../assets/images/service_conference_event_1798104425426.jpg';

const ABOUT_COPY = {
  en: {
    eyebrow: 'About SAHAN Center',
    title: 'Built to connect Somaliland with verified filmmakers & photographers.',
    lead: 'SAHAN Center brings together vetted camera crews, drone pilots, and portrait studios across Hargeisa, Berbera, Burco, and Borama—with clear pricing, 48-hour delivery, and trusted Zaad & eDahab payments.',
    stats: [
      { value: '4', label: 'Active cities' },
      { value: '40+', label: 'Verified creators' },
      { value: '48h', label: 'Average highlight turnaround' },
      { value: '30%', label: 'Simple booking deposit' }
    ],
    stepsEyebrow: 'Curated Roster',
    stepsTitle: 'How creators join SAHAN',
    stepsSub:
      'There is no public sign-up or self-service portal. Every photographer, filmmaker, and drone pilot is vetted and added exclusively by the SAHAN Admin team.',
    steps: [
      {
        num: '01',
        title: 'Reach out to our team',
        desc: 'Contact the SAHAN desk directly by phone with your portfolio, primary city, and specialty.'
      },
      {
        num: '02',
        title: 'Gear & portfolio review',
        desc: 'Our team verifies your camera kit, sample work, and delivery standards to keep marketplace quality high.'
      },
      {
        num: '03',
        title: 'Admin creates your profile',
        desc: 'Once approved, the SAHAN Admin adds your profile, rates, and availability directly to the public directory.'
      }
    ],
    ctaPrimary: 'Browse creators',
    ctaSecondary: 'View packages',
    supportTitle: 'Want to work with SAHAN?',
    supportDesc: 'Reach the SAHAN desk directly to share your portfolio or ask booking questions.',
    callLabel: 'Call & support',
    payLabel: 'Zaad & eDahab'
  },
  so: {
    eyebrow: 'Ku saabsan SAHAN Center',
    title: 'Waxaan ku xirnaa macaamiisha xirfadlayaal kaamiro oo la hubiyey.',
    lead: 'SAHAN Center wuxuu isu keenaa filimqaadayaal, sawirqaadayaal, iyo duuliyeyaal drone oo ku sugan Hargeisa, Berbera, Burco, iyo Borama—qiime cad, gudbin 48 saac ah, iyo lacag-bixin Zaad & eDahab ah.',
    stats: [
      { value: '4', label: 'Magaalooyin' },
      { value: '40+', label: 'Xirfadlayaal la hubiyey' },
      { value: '48s', label: 'Gudbinta celceliska' },
      { value: '30%', label: 'Deebaajiga ballanta' }
    ],
    stepsEyebrow: 'Xirfadlayaal La Xulay',
    stepsTitle: 'Sida xirfadlayaashu ugu soo biiraan SAHAN',
    stepsSub:
      'Ma jirto isdiiwaangelin dadweyne ama cameraman portal. Kaliya maamulka (Admin) SAHAN ayaa si toos ah u abuura una dara xirfadlayaasha liiska.',
    steps: [
      {
        num: '01',
        title: 'La xiriir kooxdayada',
        desc: 'Nagala soo xiriir taleefanka adigoo wata shaqooyinkaagii hore, magaaladaada, iyo takhasuskaaga.'
      },
      {
        num: '02',
        title: 'Qiimeynta qalabka & tayada',
        desc: 'Kooxdu waxay hubisaa kaamiradaada, tayada shaqada, iyo xilliga aad ku gudbin karto duubista.'
      },
      {
        num: '03',
        title: 'Admin-ku wuu ku darayaa',
        desc: 'Marka la xaqiijiyo, Admin-ka SAHAN ayaa si toos ah ugu abuura xogtaada, qiimahaaga, iyo diyaarsanaantaada bogga.'
      }
    ],
    ctaPrimary: 'Eeg xirfadlayaasha',
    ctaSecondary: 'Eeg xirmooyinka',
    supportTitle: 'Ma rabtaa inaad nala shaqeyso?',
    supportDesc: 'La xiriir xafiiska SAHAN si aad ula wadaagto shaqooyinkaaga ama su’aalaha ballamaha.',
    callLabel: 'Wac & caawin',
    payLabel: 'Zaad & eDahab'
  }
};

export function AboutPage({ lang = 'en', onNavigate, verifiedCount = 6 }) {
  const t = ABOUT_COPY[lang] || ABOUT_COPY.en;
  const stats = t.stats.map((st, idx) =>
    idx === 1 ? { ...st, value: String(verifiedCount) } : st
  );

  const goTo = (e, to) => {
    if (e && typeof e.preventDefault === 'function') e.preventDefault();
    onNavigate?.(to);
  };

  return (
    <div className="about-page">
      <section className="about-hero">
        <div className="container about-hero-grid">
          <div className="about-hero-copy">
            <span className="directory-eyebrow">
              <span className="directory-eyebrow-dot" aria-hidden="true" />
              {t.eyebrow}
            </span>
            <h1>{t.title}</h1>
            <p className="about-lead">{t.lead}</p>

            <div className="about-hero-actions">
              <a
                href="/creators"
                className="btn btn-primary btn-arrow"
                onClick={(e) => goTo(e, '/creators')}
              >
                <span>{t.ctaPrimary}</span>
                <span className="arrow-glyph" aria-hidden="true">→</span>
              </a>
              <a
                href="/packages"
                className="btn btn-outline"
                onClick={(e) => goTo(e, '/packages')}
              >
                {t.ctaSecondary}
              </a>
            </div>
          </div>

          <div className="about-hero-media">
            <img src={studioPhoto} alt="SAHAN production crew covering a live event" />
          </div>
        </div>
      </section>

      <section className="about-stats-band">
        <div className="container about-stats-grid">
          {stats.map((st) => (
            <div key={st.label} className="about-stat-item">
              <div className="about-stat-val">{st.value}</div>
              <div className="about-stat-lbl">{st.label}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="about-steps-section" id="how-creators-join">
        <div className="container">
          <div className="about-steps-head">
            <div>
              <span className="directory-eyebrow">
                <span className="directory-eyebrow-dot" aria-hidden="true" />
                {t.stepsEyebrow}
              </span>
              <h2>{t.stepsTitle}</h2>
              <p>{t.stepsSub}</p>
            </div>
          </div>

          <div className="about-steps-grid">
            {t.steps.map((step, idx) => (
              <article
                key={step.num}
                className={`about-step-card ${idx === t.steps.length - 1 ? 'is-final' : ''}`}
              >
                <div className="about-step-num">{step.num}</div>
                <h3>{step.title}</h3>
                <p>{step.desc}</p>
              </article>
            ))}
          </div>

          <div className="about-support-card">
            <div>
              <h3>{t.supportTitle}</h3>
              <p>{t.supportDesc}</p>
            </div>
            <div className="about-support-nums">
              <a href={`tel:+252${SAHAN_NUMBERS.telesom}`} className="about-num-pill">
                <small>{t.callLabel}</small>
                <span className="sahan-num-fmt">
                  <em className="sahan-num-prefix">63/65</em>7747744
                </span>
              </a>
              <a href={`tel:+252${SAHAN_NUMBERS.zaad}`} className="about-num-pill">
                <small>{t.payLabel}</small>
                <span className="sahan-num-fmt">
                  <em className="sahan-num-prefix">63/65</em>6249555
                </span>
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
