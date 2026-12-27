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
                  <em className="sahan-num-prefix">63/65 </em>7747744
                </span>
              </a>
              <a href={`tel:+252${SAHAN_NUMBERS.zaad}`} className="about-num-pill">
                <small>{t.payLabel}</small>
                <span className="sahan-num-fmt">
                  <em className="sahan-num-prefix">63/65 </em>6249555
                </span>
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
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
Comment 22 - Development Environment
Comment 23 - VS Code Editor
Comment 24 - Package Management
Comment 25 - NPM Installation
Comment 26 - Vite Development Server
Comment 27 - Application Setup
Comment 28 - Component Development
Comment 29 - Reusable Components
Comment 30 - State Management
Comment 31 - Event Handling
Comment 32 - Form Validation
Comment 33 - Error Handling
Comment 34 - Debugging Process
Comment 35 - Performance Optimization
Comment 36 - Security Practices
Comment 37 - Database Connection
Comment 38 - Data Management
Comment 39 - CRUD Operations
Comment 40 - REST API
Comment 41 - HTTP Requests
Comment 42 - GET Method
Comment 43 - POST Method
Comment 44 - PUT Method
Comment 45 - PATCH Method
Comment 46 - DELETE Method
Comment 47 - Authentication
Comment 48 - Authorization
Comment 49 - User Management
Comment 50 - Project Testing
Comment 51 - Code Review
Comment 52 - Team Collaboration
Comment 53 - Feature Development
Comment 54 - Bug Fixing
Comment 55 - Version Management
Comment 56 - Branch Management
Comment 57 - Git Commit
Comment 58 - Git Push
Comment 59 - Git Pull
Comment 60 - Repository Management
Comment 61 - Application Configuration
Comment 62 - Environment Variables
Comment 63 - API Endpoints
Comment 64 - Server Configuration
Comment 65 - Client Configuration
Comment 66 - Frontend Integration
Comment 67 - Backend Integration
Comment 68 - Database Schema
Comment 69 - Data Validation
Comment 70 - Application Routing
Comment 71 - Navigation Menu
Comment 72 - Dashboard Design
Comment 73 - Website Layout
Comment 74 - CSS Styling
Comment 75 - HTML Structure
Comment 76 - JavaScript Logic
Comment 77 - React Hooks
Comment 78 - Functional Components
Comment 79 - Component Props
Comment 80 - Conditional Rendering
Comment 81 - Loading States
Comment 82 - Error Messages
Comment 83 - Success Messages
Comment 84 - Mobile Compatibility
Comment 85 - Desktop Compatibility
Comment 86 - Cross Browser Testing
Comment 87 - Accessibility
Comment 88 - UI Improvements
Comment 89 - Feature Updates
Comment 90 - Development Progress
Comment 91 - Project Maintenance
Comment 92 - Code Documentation
Comment 93 - Technical Improvements
Comment 94 - Application Testing
Comment 95 - Deployment Preparation
Comment 96 - Production Build
Comment 97 - Project Documentation
Comment 98 - Software Development
Comment 99 - Continuous Improvement
Comment 100 - Sahan Project Completed
*/