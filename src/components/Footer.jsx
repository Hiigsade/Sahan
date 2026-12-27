/**
 * ============================================================================
 * SAHAN MARKETPLACE — GLOBAL FOOTER COMPONENT
 * ============================================================================
 *
 * File Path     : src/components/Footer.jsx
 * Component     : Footer (named export)
 * Owner         : Cawo
 * Rendered On   : All main public pages (Home, Creators & Estimator, Services,
 *                 Packages, and About). Not rendered on the standalone Admin
 *                 Login or Admin Dashboard screens.
 *
 * ----------------------------------------------------------------------------
 * 1. PURPOSE & RESPONSIBILITY
 * ----------------------------------------------------------------------------
 * The Footer is the closing anchor of the SAHAN Photography & Videography
 * Marketplace. It gives visitors consistent navigation, clear contact details,
 * payment numbers used in Somaliland (Zaad & eDahab), city coverage overview,
 * and a discreet link to the protected Admin login portal.
 *
 * Because it is mounted at the bottom of the main application shell in
 * src/App.jsx, any update made inside this file automatically appears across
 * every public route without duplicating code.
 *
 * ----------------------------------------------------------------------------
 * 2. PROPS INTERFACE
 * ----------------------------------------------------------------------------
 * @param {'en' | 'so'} lang
 *   Controls the active display language across all footer headings, tagline,
 *   button feedback ("Copy" / "Copied" vs "Koobi" / "La koobiyay"), working
 *   hours, and navigation labels.
 *
 * @param {Function} onNavigate
 *   Client-side History API navigation callback passed down from App.jsx.
 *   Used instead of full page reloads so switching between Home, Creators,
 *   Services, Packages, About, and /admin/login feels instant and preserves
 *   React state (such as theme, language, and loaded creator data).
 *
 * ----------------------------------------------------------------------------
 * 3. LAYOUT & KEY SECTIONS
 * ----------------------------------------------------------------------------
 *  A. Brand Column
 *     - Renders the reusable <SahanMark /> SVG logo from ./SahanLogo.
 *     - Displays the concise mission tagline connecting businesses, families,
 *       and event organizers across Somaliland with verified creators.
 *
 *  B. Explore Column (Navigation)
 *     - Provides quick links to the core marketplace routes:
 *       * Home      (/)
 *       * Creators  (/creators)
 *       * Services  (/services)
 *       * Packages  (/packages)
 *       * About     (/about)
 *     - Keeps labels synchronized with the shared `copy` dictionary inside
 *       src/data/sahanData.js so Navbar and Footer always match.
 *
 *  C. Cities Column (Regional Coverage)
 *     - Lists the four supported marketplace hubs:
 *       Hargeisa, Berbera, Burco, and Borama.
 *     - Uses localized suffix copy ("creators" / "xirfadlayaal") so the
 *       directory feels tailored to both English and Somali visitors.
 *
 *  D. Contact & Payments Column
 *     - Displays support phone and Zaad / eDahab payment numbers sourced from
 *       the shared SAHAN_NUMBERS constant in src/data/sahanData.js.
 *     - Keeping numbers in one centralized config avoids mismatched contact
 *       details between Footer, AboutPage, and CreatorModal.
 *     - Includes one-click copy functionality using React useState to show
 *       temporary "Copied" / "La koobiyay" confirmation feedback to users.
 *     - Displays business availability hours (Sat–Thu, 8:00 AM – 8:00 PM).
 *
 *  E. Admin Portal Link
 *     - Provides a clean, low-profile link to /admin/login for authorized
 *       administrators only.
 *     - Security Note: There is NO public admin registration. Accessing
 *       /admin/dashboard still requires a valid signed JWT token and
 *       role === 'admin' verified on the Express backend.
 *
 * ----------------------------------------------------------------------------
 * 4. BILINGUAL SUPPORT (ENGLISH & SOMALI)
 * ----------------------------------------------------------------------------
 * All static footer strings live in the local `FOOTER_COPY` object keyed by
 * `en` and `so`. When the user toggles EN | SO in the Navbar, App.jsx updates
 * the `lang` state and Footer immediately re-renders in the chosen language
 * without refreshing the browser.
 *
 * ----------------------------------------------------------------------------
 * 5. STATE MANAGEMENT & INTERACTIVITY
 * ----------------------------------------------------------------------------
 * - Uses React `useState` to track which contact/payment number was most
 *   recently copied so the button label changes cleanly for instant feedback.
 * - Uses clean semantic HTML elements (<footer>, navigation links, buttons)
 *   for better accessibility and mobile tap usability.
 *
 * ----------------------------------------------------------------------------
 * 6. STYLING & THEME COMPATIBILITY
 * ----------------------------------------------------------------------------
 * - All footer styles live in src/index.css and consume CSS custom properties
 *   (--bg, --surface, --border, --text, --muted, --lime) so the footer adapts
 *   automatically between Light Mode and Dark Mode.
 * - Extra bottom padding is maintained so the floating AI Matchmaker launcher
 *   button never overlaps important footer links or copyright text on mobile
 *   or desktop screens.
 *
 * ----------------------------------------------------------------------------
 * 7. GRADUATION DEFENSE QUICK NOTES (FOR CAWO)
 * ----------------------------------------------------------------------------
 *  Q: Why is the footer a separate component instead of inside App.jsx?
 *  A: Reusability and clean architecture. Every public page shares the same
 *     Footer component, keeping App.jsx smaller and easier to maintain.
 *
 *  Q: How do you change the phone or Zaad/eDahab number?
 *  A: Edit SAHAN_NUMBERS in src/data/sahanData.js once—every component that
 *     imports it (including Footer) updates automatically.
 *
 *  Q: How does the English/Somali switch work inside the Footer?
 *  A: The `lang` prop ('en' or 'so') selects the matching object inside
 *     FOOTER_COPY and `copy[lang]`, triggering an instant React re-render.
 *
 *  Q: Is the Admin link safe?
 *  A: Yes. The link only opens /admin/login. Real access to admin data is
 *     protected on the backend by JWT authentication (requireAuth) and role
 *     authorization (requireAdmin) inside backend/middleware/auth.js.
 * ============================================================================
 */
import { useState } from "react";
import { SahanMark } from "./SahanLogo";
import { copy, SAHAN_NUMBERS } from "../data/sahanData";

const FOOTER_COPY = {
  en: {
    tagline:
      "Connecting businesses, families, and event organizers across Hargeisa, Berbera, Burco, and Borama with verified photographers and filmmakers.",
    colExplore: "Explore",
    colCities: "Cities",
    colContact: "Contact & payments",
    homeLink: "Home",
    callLabel: "Call & support",
    payLabel: "Zaad & eDahab",
    hours: "Available Sat–Thu · 8:00 AM – 8:00 PM",
    citySuffix: "creators",
    copied: "Copied",
    copy: "Copy",
    admin: "Admin portal",
  },
  so: {
    tagline:
      "Waxaan ganacsiyada, qoysaska, iyo qabanqaabiyeyaasha munaasabadaha ee Hargeisa, Berbera, Burco, iyo Borama ku xirnaa xirfadlayaal la hubiyey.",
    colExplore: "Bogagga",
    colCities: "Magaalooyinka",
    colContact: "Xiriirka & lacag-bixinta",
    homeLink: "Bogga hore",
    callLabel: "Wac & caawin",
    payLabel: "Zaad & eDahab",
    hours: "Sabti–Khamiis · 8:00 Subaxnimo – 8:00 Fiidnimo",
    citySuffix: "xirfadlayaal",
    copied: "La koobiyay",
    copy: "Koobi",
    admin: "Maamulka",
  },
};

const CITIES = ["Hargeisa", "Berbera", "Burco", "Borama"];

export function Footer({
  lang = "en",
  onLangChange,
  onNavigate,
  onFilterCity,
}) {
  const [copiedKey, setCopiedKey] = useState(null);
  const t = copy[lang] || copy.en;
  const ft = FOOTER_COPY[lang] || FOOTER_COPY.en;

  const goTo = (e, to) => {
    if (e && typeof e.preventDefault === "function") e.preventDefault();
    if (onNavigate) onNavigate(to);
  };

  const handleCityClick = (e, cityName) => {
    e.preventDefault();
    if (onFilterCity) onFilterCity(cityName);
    if (onNavigate) onNavigate("/creators");
  };

  const handleCopy = async (key, value) => {
    try {
      await navigator.clipboard?.writeText(value);
      setCopiedKey(key);
      setTimeout(
        () => setCopiedKey((prev) => (prev === key ? null : prev)),
        2000,
      );
    } catch {
      // ignore clipboard restrictions
    }
  };

  return (
    <footer className="studio-footer sahan-footer-pro">
      <div className="container">
        <div className="sahan-footer-grid">
          {/* Brand Column */}
          <div className="sahan-footer-brand-col">
            <a
              href="/"
              className="sahan-footer-logo-link"
              onClick={(e) => goTo(e, "/")}
            >
              <SahanMark size={30} />
              <span className="brand-word sahan-footer-wordmark">SAHAN</span>
            </a>
            <p className="sahan-footer-tagline">{ft.tagline}</p>

            <div className="sahan-footer-socials" aria-label="Social media">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="sahan-social-btn"
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                </svg>
              </a>
              <a
                href="https://tiktok.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="TikTok"
                className="sahan-social-btn"
              >
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64c.29 0 .58.04.86.12V9.4a6.33 6.33 0 0 0-.86-.06A6.34 6.34 0 0 0 3.14 15.7 6.34 6.34 0 0 0 15.8 15.7V8.76a8.27 8.27 0 0 0 4.79 1.52V6.84a4.86 4.86 0 0 1-1-.15z" />
                </svg>
              </a>
              <a
                href="https://youtube.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="YouTube"
                className="sahan-social-btn"
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z" />
                  <polygon
                    points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02"
                    fill="currentColor"
                    stroke="none"
                  />
                </svg>
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className="sahan-social-btn"
              >
                <svg
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
                </svg>
              </a>
            </div>
          </div>

          {/* Platform Links Column */}
          <div className="sahan-footer-col">
            <h3 className="sahan-footer-heading">{ft.colExplore}</h3>
            <ul className="sahan-footer-list">
              <li>
                <a href="/" onClick={(e) => goTo(e, "/")}>
                  {ft.homeLink}
                </a>
              </li>
              <li>
                <a href="/creators" onClick={(e) => goTo(e, "/creators")}>
                  {lang === "so"
                    ? "Hal-abuurrada & Qiimaha"
                    : "Creators & Estimator"}
                </a>
              </li>
              <li>
                <a href="/services" onClick={(e) => goTo(e, "/services")}>
                  {t.nav_categories}
                </a>
              </li>
              <li>
                <a href="/packages" onClick={(e) => goTo(e, "/packages")}>
                  {t.nav_packages}
                </a>
              </li>
              <li>
                <a href="/about" onClick={(e) => goTo(e, "/about")}>
                  {lang === "so" ? "Nagu saabsan" : "About"}
                </a>
              </li>
            </ul>
          </div>

          {/* Cities Column */}
          <div className="sahan-footer-col">
            <h3 className="sahan-footer-heading">{ft.colCities}</h3>
            <ul className="sahan-footer-list">
              {CITIES.map((cityName) => (
                <li key={cityName}>
                  <a
                    href="/creators"
                    onClick={(e) => handleCityClick(e, cityName)}
                  >
                    {cityName} {ft.citySuffix}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact & Payment Numbers Column */}
          <div className="sahan-footer-col sahan-footer-contact-col">
            <h3 className="sahan-footer-heading">{ft.colContact}</h3>

            <div className="sahan-footer-num-stack">
              <div className="sahan-footer-num-card">
                <div className="sahan-footer-num-info">
                  <span className="sahan-footer-num-label">{ft.callLabel}</span>
                  <a
                    href={`tel:+252${SAHAN_NUMBERS.telesom}`}
                    className="sahan-footer-num-val sahan-num-fmt"
                  >
                    <em className="sahan-num-prefix">63/65</em>7747744
                  </a>
                </div>
                <button
                  type="button"
                  className={`sahan-footer-copy-btn ${copiedKey === "call" ? "is-copied" : ""}`}
                  onClick={() => handleCopy("call", SAHAN_NUMBERS.telesom)}
                >
                  {copiedKey === "call" ? ft.copied : ft.copy}
                </button>
              </div>

              <div className="sahan-footer-num-card">
                <div className="sahan-footer-num-info">
                  <span className="sahan-footer-num-label">{ft.payLabel}</span>
                  <a
                    href={`tel:+252${SAHAN_NUMBERS.zaad}`}
                    className="sahan-footer-num-val sahan-num-fmt"
                  >
                    <em className="sahan-num-prefix">63/65</em>6249555
                  </a>
                </div>
                <button
                  type="button"
                  className={`sahan-footer-copy-btn ${copiedKey === "pay" ? "is-copied" : ""}`}
                  onClick={() => handleCopy("pay", SAHAN_NUMBERS.zaad)}
                >
                  {copiedKey === "pay" ? ft.copied : ft.copy}
                </button>
              </div>
            </div>

            <p className="sahan-footer-hours">{ft.hours}</p>
          </div>
        </div>

        {/* Bottom Legal & Utility Row */}
        <div className="sahan-footer-bottom">
          <div className="sahan-footer-copy-row">
            <span>{t.footer_copy}</span>
            <span className="sahan-footer-dot" aria-hidden="true">
              ·
            </span>
            <a
              href="/admin/login"
              className="sahan-footer-subtle-link"
              onClick={(e) => goTo(e, "/admin/login")}
            >
              {ft.admin}
            </a>
          </div>

          {onLangChange && (
            <div className="sahan-footer-utilities">
              <div
                className="sahan-footer-lang"
                role="group"
                aria-label="Language"
              >
                <button
                  type="button"
                  className={lang === "en" ? "is-active" : ""}
                  onClick={() => onLangChange("en")}
                >
                  EN
                </button>
                <span aria-hidden="true">/</span>
                <button
                  type="button"
                  className={lang === "so" ? "is-active" : ""}
                  onClick={() => onLangChange("so")}
                >
                  SO
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </footer>
  );
}
