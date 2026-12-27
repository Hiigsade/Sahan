import { useState } from 'react';
import { addonOptions } from '../data/sahanData';

const pkgPlans = [
  {
    id: 'starter',
    specialty: 'photography',
    icon: '01',
    price: 150,
    action: 'creators',
    featured: false,
    en: {
      name: 'Starter Session',
      tag: 'Best for portraits',
      desc: 'Ideal for studio portraits, graduations, and small shop product shoots.',
      unit: '/ session',
      unitMonthly: '/ mo (1 session)',
      cta: 'Browse photographers',
      features: [
        '1 verified photographer',
        '2–3 hour guided session',
        '25 retouched HD photos',
        'Online private gallery',
        '48-hour delivery'
      ]
    },
    so: {
      name: 'Fadhiga Bilowga',
      tag: 'Ugu fiican sawirro',
      desc: 'Ku habboon sawirrada istuudiyaha, qalin-jabinta, iyo dukaamada yaryar.',
      unit: '/ fadhi',
      unitMonthly: '/ bishii (1 fadhi)',
      cta: 'Eeg sawirqaadeyaasha',
      features: [
        '1 sawirqaade la xaqiijiyey',
        '2–3 saacadood oo duubis ah',
        '25 sawir oo HD ah oo la habeeyey',
        'Gallery gaar ah oo online ah',
        '48 saacadood gudahood'
      ]
    }
  },
  {
    id: 'wedding',
    specialty: 'events',
    icon: '02',
    price: 240,
    action: 'creators',
    featured: true,
    en: {
      name: 'Event & Wedding',
      tag: 'Most popular',
      desc: 'Complete photo and 4K highlight film coverage for weddings, henna nights, and events.',
      unit: '/ full event',
      unitMonthly: '/ mo (event crew)',
      cta: 'Find event crews',
      features: [
        'Full-day photo & video coverage',
        '2–3 min 4K highlight film',
        '80+ color-graded photos',
        'Wireless audio + backup gear',
        '5-day delivery'
      ]
    },
    so: {
      name: 'Aroos & Xaflad',
      tag: 'Ugu caansan',
      desc: 'Duubis sawir iyo muuqaal 4K ah oo dhammaystiran oo loogu talagalay aroosyada iyo xafladaha.',
      unit: '/ munaasabad',
      unitMonthly: '/ bishii (koox)',
      cta: 'Hel kooxda arooska',
      features: [
        'Duubis maalin buuxda (sawir & muuqaal)',
        'Filim kooban oo 2–3 daqiiqo ah (4K)',
        '80+ sawir oo tayo sare leh',
        'Makarafoon wireless & qalab keyd ah',
        '5 maalmood gudahood'
      ]
    }
  },
  {
    id: 'drone',
    specialty: 'drone',
    icon: '03',
    price: 220,
    action: 'creators',
    featured: false,
    en: {
      name: 'Drone & Property',
      tag: 'Aerial 5.1K',
      desc: 'High-impact aerial tours for real estate listings, hotels, ports, and construction sites.',
      unit: '/ shoot',
      unitMonthly: '/ mo (site update)',
      cta: 'Explore drone pros',
      features: [
        'Experienced 4K/5.1K drone pilot',
        'Aerial video + stabilized tour',
        '20 graded exterior photos',
        'Vertical social cut included',
        '48-hour delivery'
      ]
    },
    so: {
      name: 'Drone & Guryo',
      tag: 'Hawada sare 5.1K',
      desc: 'Muuqaallo hawada sare ah oo guryaha, hoteellada, bakhaarrada, iyo dhismayaasha cusub.',
      unit: '/ duubis',
      unitMonthly: '/ bishii (cusboonaysiin)',
      cta: 'Eeg khubarada drone-ka',
      features: [
        'Duuliye drone oo khibrad leh (4K/5.1K)',
        'Muuqaal hawada sare & socod degan',
        '20 sawir oo bannaanka ah',
        'Muuqaal toosan oo baraha bulshada ah',
        '48 saacadood gudahood'
      ]
    }
  },
  {
    id: 'brand',
    specialty: 'videography',
    icon: '04',
    price: 310,
    action: 'estimator',
    featured: false,
    en: {
      name: 'Brand & Commercial',
      tag: 'Pro cinema',
      desc: 'End-to-end commercial film and social campaign production built for growing brands.',
      unit: '/ campaign',
      unitMonthly: '/ mo (retainer)',
      cta: 'Customize in estimator',
      features: [
        '2-person cinema crew + lighting',
        '60s hero ad + 3 vertical Reels',
        'Studio color grading & sound mix',
        'Full commercial usage rights',
        '72-hour delivery'
      ]
    },
    so: {
      name: 'Ganacsi & Xayeysiis',
      tag: 'Pro cinema',
      desc: 'Filim xayeysiis iyo olole baraha bulshada ah oo loo dhisay shirkadaha iyo brand-yada.',
      unit: '/ olole',
      unitMonthly: '/ bishii (joogto)',
      cta: 'Ku habeey xisaabiyaha',
      features: [
        'Koox 2 qof ah oo leh nalal istuudiyo',
        'Xayeysiis 60s ah + 3 Reels oo toosan',
        'Midab-saxid & cod-dheellitir heer sare',
        'Xuquuqda xayeysiinta oo buuxda',
        '72 saacadood gudahood'
      ]
    }
  }
];

const compareRows = {
  en: [
    { label: 'Delivery speed', vals: ['48 hours', '5 days', '48 hours', '72 hours'] },
    { label: 'Team size', vals: ['1 creator', '1–2 crew', '1 pilot', '2-person crew'] },
    { label: '4K Video highlight', vals: ['Add-on', 'Included', 'Included', 'Included'] },
    { label: 'Edited photos', vals: ['25 HD', '80+ HD', '20 Aerial', 'Product set'] },
    { label: 'Revision rounds', vals: ['1 round', '2 rounds', '1 round', '3 rounds'] },
    { label: 'Zaad & eDahab payment', vals: ['✓', '✓', '✓', '✓'] }
  ],
  so: [
    { label: 'Waqtiga geynta', vals: ['48 saac', '5 maalmood', '48 saac', '72 saac'] },
    { label: 'Tirada kooxda', vals: ['1 qof', '1–2 qof', '1 duuliye', 'Koox 2 qof ah'] },
    { label: 'Muuqaal 4K ah', vals: ['Dheeraad', 'Ku jira', 'Ku jira', 'Ku jira'] },
    { label: 'Sawirro la habeeyey', vals: ['25 HD', '80+ HD', '20 Hawada', 'Sawirro alaab'] },
    { label: 'Dib-u-habayn', vals: ['1 jeer', '2 jeer', '1 jeer', '3 jeer'] },
    { label: 'Zaad & eDahab', vals: ['✓', '✓', '✓', '✓'] }
  ]
};

const pageCopy = {
  en: {
    back: '← Back to home',
    eyebrow: 'Transparent Pricing',
    title: 'Four clear plans for every shoot.',
    subtitle:
      'Pick a straightforward fixed package with no hidden fees. Pay securely with Zaad or eDahab, and customize any plan with add-ons whenever you need extra reach.',
    billingOne: 'Single shoot',
    billingMonthly: 'Monthly retainer',
    saveBadge: 'Save 15%',
    compareTitle: 'Compare every plan',
    compareSub: 'Side-by-side breakdown so you know exactly what is included before booking.',
    featureCol: 'Feature',
    addonsTitle: 'Popular optional add-ons',
    addonsSub: 'Stack extra gear or faster edits onto any of the 4 packages above.',
    addonsBtn: 'Open cost estimator →',
    trust: [
      { k: 'Zaad / eDahab · 63/656249555', v: 'Instant deposit & confirmation' },
      { k: 'Call / Support · 63/657747744', v: 'Fast booking assistance' },
      { k: 'Verified pros', v: 'Reviewed portfolios & real ratings' },
      { k: 'Backup guarantee', v: 'Replacement crew if plans change' }
    ],
    faqTitle: 'Pricing questions',
    faqs: [
      {
        q: 'How does the deposit work?',
        a: 'Once you book a creator or package, send your small deposit via Zaad/eDahab (63/656249555) to lock in your date. Need help? Call 63/657747744.'
      },
      {
        q: 'Can I customize a package with drone or extra hours?',
        a: 'Yes! Open the Cost Estimator to mix any base package with 4K drone aerials, same-day reels, a second operator, or mobile lighting.'
      },
      {
        q: 'Do you cover Berbera, Burco, and Borama?',
        a: 'Yes, all four packages are available across Hargeisa, Berbera, Burco, and Borama with local verified creators.'
      }
    ]
  },
  so: {
    back: '← Ku noqo bogga hore',
    eyebrow: 'Qiimo Cad oo Daah-furan',
    title: 'Afar xirmo oo cad oo duubis kasta ku habboon.',
    subtitle:
      'Dooro xirmo qiimaheedu cad yahay oo aan lahayn khidmad qarsoon. Si fudud ugu bixi Zaad ama eDahab, kuna dar adeegyo dheeraad ah markaad u baahato.',
    billingOne: 'Hal duubis',
    billingMonthly: 'Qorshe bille ah',
    saveBadge: 'Kaydi 15%',
    compareTitle: 'Isbarbardhig dhammaan xirmooyinka',
    compareSub: 'Eeg waxa ku jira qorshe kasta ka hor intaadan ballansan.',
    featureCol: 'Adeegga',
    addonsTitle: 'Adeegyo dheeraad ah oo aad ku dari karto',
    addonsSub: 'Ku dar qalab ama tafatir degdeg ah mid kasta oo ka mid ah 4-ta xirmo.',
    addonsBtn: 'Fur xisaabiyaha qiimaha →',
    trust: [
      { k: 'Zaad / eDahab · 63/656249555', v: 'Carbuun degdeg ah & xaqiijin' },
      { k: 'Wac / Caawin · 63/657747744', v: 'La xiriirid degdeg ah' },
      { k: 'Xirfadlayaal la hubiyey', v: 'Muuqaallo & qiimeyn dhab ah' },
      { k: 'Dammaanad beddel', v: 'Koox keyd ah haddii wax isbeddelaan' }
    ],
    faqTitle: "Su'aalaha qiimaha",
    faqs: [
      {
        q: 'Sidee ayay carbuuntu u shaqaysaa?',
        a: 'Marka aad ballansato, ku dir carbuunta yar Zaad/eDahab (63/656249555) si laguu xaqiijiyo maalintaada. Wixii caawin ah wac 63/657747744.'
      },
      {
        q: 'Ma ku dari karaa drone ama saacado dheeraad ah?',
        a: 'Haa! Fur xisaabiyaha qiimaha si aad ugu darto drone 4K, reels isla maalintaas ah, kaamiro labaad, ama nalal guurguura.'
      },
      {
        q: 'Ma ka shaqaysaan Berbera, Burco, iyo Borama?',
        a: 'Haa, afarta xirmo oo dhan waxaa laga heli karaa Hargeisa, Berbera, Burco, iyo Borama.'
      }
    ]
  }
};

export function PackagesPage({ lang = 'en', onNavigate, onSelectSpecialty }) {
  const [billing, setBilling] = useState('single'); // 'single' | 'monthly'
  const [openFaq, setOpenFaq] = useState(0);
  const t = pageCopy[lang] || pageCopy.en;
  const rows = compareRows[lang] || compareRows.en;

  const getDisplayPrice = (basePrice) =>
    billing === 'monthly' ? Math.round(basePrice * 0.85) : basePrice;

  const handlePlanAction = (plan) => {
    if (plan.action === 'estimator') {
      onNavigate('/estimator');
    } else {
      if (onSelectSpecialty) onSelectSpecialty(plan.specialty);
      onNavigate('/creators');
    }
  };

  return (
    <section id="packages" className="subpage-section pkg-page">
      <div className="container">
        <a
          href="/"
          className="subpage-back-link"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/');
          }}
        >
          {t.back}
        </a>

        {/* Header + Billing Toggle */}
        <div className="pkg-hero-header">
          <div className="pkg-hero-copy">
            <span className="directory-eyebrow">
              <span className="directory-eyebrow-dot" aria-hidden="true" />
              {t.eyebrow}
            </span>
            <h1 className="pkg-page-title">{t.title}</h1>
            <p className="section-desc">{t.subtitle}</p>
          </div>

          <div className="pkg-billing-toggle" role="group" aria-label="Billing cycle">
            <button
              type="button"
              className={`pkg-billing-btn ${billing === 'single' ? 'is-active' : ''}`}
              onClick={() => setBilling('single')}
            >
              {t.billingOne}
            </button>
            <button
              type="button"
              className={`pkg-billing-btn ${billing === 'monthly' ? 'is-active' : ''}`}
              onClick={() => setBilling('monthly')}
            >
              <span>{t.billingMonthly}</span>
              <span className="pkg-save-pill">{t.saveBadge}</span>
            </button>
          </div>
        </div>

        {/* 4-Plan Pricing Grid */}
        <div className="pkg-grid-4">
          {pkgPlans.map((plan) => {
            const copyItem = plan[lang] || plan.en;
            const displayPrice = getDisplayPrice(plan.price);
            return (
              <article
                key={plan.id}
                className={`pkg-card ${plan.featured ? 'is-featured' : ''}`}
              >
                <div>
                  <div className="pkg-card-top">
                    <span className="pkg-num">{plan.icon}</span>
                    <span className={`pkg-tag ${plan.featured ? 'is-featured' : ''}`}>
                      {copyItem.tag}
                    </span>
                  </div>

                  <h2 className="pkg-name">{copyItem.name}</h2>
                  <p className="pkg-desc">{copyItem.desc}</p>

                  <div className="pkg-price-row">
                    <span className="pkg-currency">$</span>
                    <span className="pkg-price">{displayPrice}</span>
                    <span className="pkg-unit">
                      {billing === 'monthly' ? copyItem.unitMonthly : copyItem.unit}
                    </span>
                  </div>
                  {billing === 'monthly' && (
                    <div className="pkg-was-price">
                      {lang === 'so' ? 'Qiimihii hore' : 'Regular'}: <s>${plan.price}</s>
                    </div>
                  )}

                  <ul className="pkg-features">
                    {copyItem.features.map((feat) => (
                      <li key={feat}>
                        <span className="pkg-check" aria-hidden="true">✓</span>
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  className={`btn ${plan.featured ? 'btn-primary' : 'btn-outline'} pkg-cta-btn`}
                  onClick={() => handlePlanAction(plan)}
                >
                  <span>{copyItem.cta}</span>
                  <span aria-hidden="true">→</span>
                </button>
              </article>
            );
          })}
        </div>

        {/* Trust Strip */}
        <div className="pkg-trust-strip">
          {t.trust.map((item) => (
            <div key={item.k} className="pkg-trust-item">
              <strong>{item.k}</strong>
              <span>{item.v}</span>
            </div>
          ))}
        </div>

        {/* Feature Comparison Matrix */}
        <div className="pkg-compare-block">
          <div className="section-header-left">
            <h2>{t.compareTitle}</h2>
            <p className="section-desc">{t.compareSub}</p>
          </div>

          <div className="pkg-table-wrap">
            <table className="pkg-compare-table">
              <thead>
                <tr>
                  <th>{t.featureCol}</th>
                  {pkgPlans.map((plan) => (
                    <th key={plan.id} className={plan.featured ? 'is-featured-col' : ''}>
                      {(plan[lang] || plan.en).name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.label}>
                    <td className="pkg-row-label">{row.label}</td>
                    {row.vals.map((val, idx) => (
                      <td
                        key={`${row.label}-${idx}`}
                        className={pkgPlans[idx].featured ? 'is-featured-col' : ''}
                      >
                        {val === '✓' ? (
                          <span className="pkg-matrix-check" aria-label="Included">✓</span>
                        ) : (
                          val
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Popular Add-ons Strip */}
        <div className="pkg-addons-block">
          <div className="pkg-addons-head">
            <div>
              <h2>{t.addonsTitle}</h2>
              <p className="section-desc">{t.addonsSub}</p>
            </div>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => onNavigate('/estimator')}
            >
              {t.addonsBtn}
            </button>
          </div>

          <div className="pkg-addons-grid">
            {addonOptions.map((addon) => (
              <button
                key={addon.id}
                type="button"
                className="pkg-addon-card"
                onClick={() => onNavigate('/estimator')}
              >
                <span className="pkg-addon-name">{addon.label[lang] || addon.label.en}</span>
                <span className="pkg-addon-price">+${addon.price}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Compact Packages FAQ */}
        <div className="pkg-faq-block">
          <h2>{t.faqTitle}</h2>
          <div className="faq-list">
            {t.faqs.map((item, idx) => {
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
      </div>
    </section>
  );
}
/*
Comment 1 - Sahan Project
Comment 2 - Frontend Development
Comment 3 - Backend Development
Comment 4 - Software Engineering
Comment 5 - React Development
Comment 6 - JavaScript Programming
Comment 7 - Node.js Development
Comment 8 - Express.js Development
Comment 9 - MongoDB Database
Comment 10 - API Integration
Comment 11 - Project Structure
Comment 12 - Clean Code
Comment 13 - Code Organization
Comment 14 - User Interface
Comment 15 - User Experience
Comment 16 - Responsive Design
Comment 17 - Website Development
Comment 18 - Web Application
Comment 19 - Git Version Control
Comment 20 - GitHub Repository
Comment 21 - Source Code
Comment 22 - VS Code Editor
Comment 23 - NPM Installation
Comment 24 - Vite Development Server
Comment 25 - Component Development
Comment 26 - Reusable Components
Comment 27 - State Management
Comment 28 - Event Handling
Comment 29 - Form Validation
Comment 30 - Error Handling
Comment 31 - Debugging Process
Comment 32 - Performance Optimization
Comment 33 - Database Connection
Comment 34 - Data Management
Comment 35 - CRUD Operations
Comment 36 - REST API
Comment 37 - HTTP Requests
Comment 38 - Authentication
Comment 39 - Authorization
Comment 40 - User Management
Comment 41 - Project Testing
Comment 42 - Code Review
Comment 43 - Feature Development
Comment 44 - Bug Fixing
Comment 45 - Branch Management
Comment 46 - Git Commit
Comment 47 - Git Push
Comment 48 - GitHub Repository Management
Comment 49 - Project Documentation
Comment 50 - Sahan Project Development Completed
*/