// Import React hooks used to manage component state and scroll events.
import { useEffect, useState } from "react";

// Import bilingual text content for the application.
import { copy } from "../data/sahanData";

// Import the SAHAN logo component.
import { SahanMark } from "./SahanLogo";

// Main navigation component for desktop and mobile layouts.
export function Navbar({
  lang,
  onLangChange,
  theme,
  onToggleTheme,
  currentPath = "/",
  onNavigate,
}) {
  // Track whether the mobile navigation drawer is open.
  const [menuOpen, setMenuOpen] = useState(false);

  // Track the user's scroll progress as a percentage.
  const [scrollProgress, setScrollProgress] = useState(0);

  // Get the text content for the currently selected language.
  const t = copy[lang];

  // Normalize the current URL path by removing trailing slashes.
  const normalizedPath =
    currentPath.length > 1 ? currentPath.replace(/\/+$/, "") : "/";

  // Monitor page scrolling and update the navigation progress bar.
  useEffect(() => {
    const onScroll = () => {
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;

      // Reset progress when the page has no scrollable content.
      if (docHeight <= 0) {
        setScrollProgress(0);
        return;
      }

      // Calculate scroll progress and keep the value between 0 and 100.
      setScrollProgress(
        Math.min(100, Math.max(0, (window.scrollY / docHeight) * 100)),
      );
    };

    // Register a passive scroll listener for better performance.
    window.addEventListener("scroll", onScroll, { passive: true });

    // Calculate the initial scroll progress when the effect runs.
    onScroll();

    // Remove the scroll listener when the effect is cleaned up.
    return () => window.removeEventListener("scroll", onScroll);
  }, [normalizedPath]);

  // Handle navigation clicks and close the mobile menu.
  const handleNav = (e, to) => {
    e.preventDefault();
    setMenuOpen(false);

    // Use the custom navigation handler when provided.
    if (onNavigate) {
      onNavigate(to);
    } else {
      // Otherwise, navigate using the browser's location.
      window.location.assign(to);
    }
  };

  // Define the navigation links with English and Somali labels.
  const navItems = [
    {
      path: "/creators",
      label: lang === "so" ? "Hal-abuurrada & Qiimaha" : "Creators & Estimator",
    },
    { path: "/services", label: t.nav_categories },
    { path: "/packages", label: t.nav_packages },
    { path: "/about", label: lang === "so" ? "Nagu saabsan" : "About" },
  ];

  // Check whether a navigation item matches the current page.
  const isNavItemActive = (itemPath) => {
    if (itemPath === "/creators") {
      return normalizedPath === "/creators" || normalizedPath === "/estimator";
    }
    return normalizedPath === itemPath;
  };

  // Render the main navigation header and its responsive elements.
  return (
    <header className="navbar">
      <div className="container nav-inner">
        {/* SAHAN brand logo and home navigation link. */}
        <a
          href="/"
          className="brand"
          aria-label="Sahan Home"
          onClick={(e) => handleNav(e, "/")}
        >
          <SahanMark size={34} />
          <span className="brand-word">SAHAN</span>
        </a>

        {/* Desktop navigation links. */}
        <nav className="nav-links" aria-label="Primary navigation">
          {navItems.map((item) => (
            <a
              key={item.path}
              href={item.path}
              className={isNavItemActive(item.path) ? "active" : ""}
              aria-current={isNavItemActive(item.path) ? "page" : undefined}
              onClick={(e) => handleNav(e, item.path)}
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Navigation actions: theme, language, CTA, and mobile menu. */}
        <div className="nav-actions">
          {/* Toggle between dark and light themes. */}
          <button
            type="button"
            className="theme-toggle-btn"
            onClick={onToggleTheme}
            aria-label={
              theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
            }
            title={
              theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
            }
          >
            {theme === "dark" ? (
              // Sun icon displayed when the current theme is dark.
              <svg
                width="17"
                height="17"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
              </svg>
            ) : (
              // Moon icon displayed when the current theme is light.
              <svg
                width="17"
                height="17"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
              </svg>
            )}
          </button>

          {/* Language selector for English and Somali. */}
          <div
            className="lang-toggle"
            role="group"
            aria-label="Language Switcher"
          >
            <button
              type="button"
              className={`lang-btn ${lang === "en" ? "active" : ""}`}
              onClick={() => onLangChange("en")}
            >
              EN
            </button>
            <button
              type="button"
              className={`lang-btn ${lang === "so" ? "active" : ""}`}
              onClick={() => onLangChange("so")}
            >
              SO
            </button>
          </div>

          {/* Desktop call-to-action link for discovering creators. */}
          <a
            href="/creators"
            className="btn btn-primary btn-sm nav-cta-desktop"
            onClick={(e) => handleNav(e, "/creators")}
          >
            {t.nav_cta}
          </a>

          {/* Button for opening and closing the mobile navigation menu. */}
          <button
            type="button"
            className="mobile-menu-btn"
            aria-label="Toggle navigation menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            {menuOpen ? "✕" : "☰"}
          </button>
        </div>
      </div>

      {/* Visual scroll progress indicator below the navigation bar. */}
      <div className="nav-progress-track" aria-hidden="true">
        <div
          className="nav-progress-bar"
          style={{ width: `${scrollProgress}%` }}
        />
      </div>

      {/* Mobile navigation drawer with the same main navigation links. */}
      <div className={`mobile-drawer ${menuOpen ? "open" : ""}`}>
        {/* Mobile home navigation link. */}
        <a
          href="/"
          className={normalizedPath === "/" ? "active" : ""}
          onClick={(e) => handleNav(e, "/")}
        >
          {lang === "so" ? "Bogga Hore" : "Home"}
        </a>

        {/* Generate mobile navigation links from the navigation items array. */}
        {navItems.map((item) => (
          <a
            key={item.path}
            href={item.path}
            className={isNavItemActive(item.path) ? "active" : ""}
            onClick={(e) => handleNav(e, item.path)}
          >
            {item.label}
          </a>
        ))}

        {/* Mobile call-to-action link for visiting the creators page. */}
        <a
          href="/creators"
          className="btn btn-primary btn-sm"
          onClick={(e) => handleNav(e, "/creators")}
        >
          {t.nav_cta}
        </a>
      </div>
    </header>
  );
}
