// import { useCallback, useEffect, useMemo, useRef, useState } from "react";
// import { Navbar } from "./components/Navbar";
// import { HeroShowcase } from "./components/HeroShowcase";
// import { CreatorModal } from "./components/CreatorModal";
// import { AiMatchmaker } from "./components/AiMatchmaker";
// import { Footer } from "./components/Footer";
// import { AdminLoginPage } from "./pages/AdminLoginPage";
// import { AdminDashboardPage } from "./pages/AdminDashboardPage";
// import { ReviewPage } from "./pages/ReviewPage";
// import { PackagesPage } from "./pages/PackagesPage";
// import { ServicesPage } from "./pages/ServicesPage";
// import { CreatorsEstimatorPage } from "./pages/CreatorsEstimatorPage";
// import { AboutPage } from "./pages/AboutPage";
// import { apiUrl } from "./lib/api";
// import { useScrollReveal } from "./hooks/useScrollReveal";
// import { useAnimatedNumber } from "./hooks/useAnimatedNumber";
// import {
//   copy,
//   creators as fallbackCreators,
//   telemetryTicker,
// } from "./data/sahanData";

// function RevealSection({ id, className = "", children }) {
//   const [ref, isVisible] = useScrollReveal({ threshold: 0.08 });
//   return (
//     <section
//       id={id}
//       ref={ref}
//       className={`reveal-section ${isVisible ? "is-visible" : ""} ${className}`.trim()}
//     >
//       {children}
//     </section>
//   );
// }
// // pindhe

// export function App() {
//   const [lang, setLang] = useState("en");
//   const [theme, setTheme] = useState(() => {
//     const saved = localStorage.getItem("sahan-theme");
//     if (saved === "dark" || saved === "light") return saved;
//     return window.matchMedia?.("(prefers-color-scheme: dark)").matches
//       ? "dark"
//       : "light";
//   });
//   const [specialty, setSpecialty] = useState("all");
//   const [city, setCity] = useState("all");
//   const [query, setQuery] = useState("");
//   const [sortBy, setSortBy] = useState("recommended");
//   const [onlySaved, setOnlySaved] = useState(false);
//   const [savedIds, setSavedIds] = useState(() => {
//     try {
//       const raw = localStorage.getItem("sahan_saved_creators");
//       const parsed = raw ? JSON.parse(raw) : [];
//       return Array.isArray(parsed) ? parsed : [];
//     } catch {
//       return [];
//     }
//   });
//   const [pathname, setPathname] = useState(
//     () => window.location.pathname || "/",
//   );
//   const [selectedCreator, setSelectedCreator] = useState(null);
//   const [creatorsList, setCreatorsList] = useState(fallbackCreators);
//   const [authToken, setAuthToken] = useState("");
//   const [loginFocusSignal, setLoginFocusSignal] = useState(0);

//   const toggleSaveCreator = useCallback((creatorId) => {
//     setSavedIds((prev) => {
//       const next = prev.includes(creatorId)
//         ? prev.filter((id) => id !== creatorId)
//         : [...prev, creatorId];
//       try {
//         localStorage.setItem("sahan_saved_creators", JSON.stringify(next));
//       } catch {
//         // ignore storage quota failures
//       }
//       return next;
//     });
//   }, []);

//   const navigate = useCallback((to, { replace = false } = {}) => {
//     if (replace) {
//       window.history.replaceState({}, "", to);
//     } else {
//       window.history.pushState({}, "", to);
//     }
//     setPathname(to);
//     window.scrollTo({ top: 0, behavior: "auto" });
//   }, []);

//   useEffect(() => {
//     const onPopState = () => setPathname(window.location.pathname || "/");
//     window.addEventListener("popstate", onPopState);
//     return () => window.removeEventListener("popstate", onPopState);
//   }, []);

//   // Global shortcut: Ctrl + Shift + L (or Cmd + Shift + L on macOS) opens the login page
//   useEffect(() => {
//     const onKeyDown = (e) => {
//       const isL = e.key === "L" || e.key === "l" || e.code === "KeyL";
//       if ((e.ctrlKey || e.metaKey) && e.shiftKey && !e.altKey && isL) {
//         e.preventDefault();
//         const cur = window.location.pathname || "/";
//         if (
//           cur === "/admin/login" ||
//           cur === "/admin/login/" ||
//           cur === "/login" ||
//           cur === "/login/"
//         ) {
//           setLoginFocusSignal((n) => n + 1);
//         } else {
//           navigate("/admin/login");
//           setLoginFocusSignal((n) => n + 1);
//         }
//       }
//     };
//     window.addEventListener("keydown", onKeyDown);
//     return () => window.removeEventListener("keydown", onKeyDown);
//   }, [navigate]);

//   // Redirect bare /admin to /admin/dashboard (which then redirects to /admin/login if unauthenticated)
//   useEffect(() => {
//     if (pathname === "/admin" || pathname === "/admin/") {
//       navigate("/admin/dashboard", { replace: true });
//     }
//   }, [pathname, navigate]);

//   const loadCreators = async () => {
//     try {
//       const res = await fetch(apiUrl("/api/creators"));
//       if (!res.ok) return;
//       const data = await res.json();
//       if (Array.isArray(data.creators) && data.creators.length > 0) {
//         setCreatorsList(data.creators);
//       }
//     } catch {
//       // Keep fallback static data if API is offline
//     }
//   };

//   useEffect(() => {
//     loadCreators();
//   }, []);

//   const [activePresetId, setActivePresetId] = useState("wedding");
//   const [selectedAddons, setSelectedAddons] = useState(["drone"]);
//   const [openFaq, setOpenFaq] = useState(0);
//   const [heroMounted, setHeroMounted] = useState(false);
//   const heroRef = useRef(null);

//   useEffect(() => {
//     document.documentElement.dataset.theme = theme;
//     localStorage.setItem("sahan-theme", theme);
//   }, [theme]);

//   useEffect(() => {
//     const id = requestAnimationFrame(() => setHeroMounted(true));
//     return () => cancelAnimationFrame(id);
//   }, []);

//   const verifiedCreatorCount = useMemo(
//     () => creatorsList.filter((c) => Boolean(c.verified)).length,
//     [creatorsList],
//   );
//   const statCreators = useAnimatedNumber(
//     heroMounted ? verifiedCreatorCount : 0,
//     900,
//   );
//   const statHours = useAnimatedNumber(heroMounted ? 48 : 0, 900);

//   const handleHeroMouseMove = (e) => {
//     const el = heroRef.current;
//     if (!el) return;
//     const rect = el.getBoundingClientRect();
//     el.style.setProperty("--gx", `${e.clientX - rect.left}px`);
//     el.style.setProperty("--gy", `${e.clientY - rect.top}px`);
//   };

//   const t = copy[lang];
//   const toggleTheme = () =>
//     setTheme((prev) => (prev === "dark" ? "light" : "dark"));

//   const toggleAddon = (id) => {
//     setSelectedAddons((prev) =>
//       prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
//     );
//   };

//   // pindhe

//   const clearAddons = () => setSelectedAddons([]);

//   const normalizedPath =
//     pathname.length > 1 ? pathname.replace(/\/+$/, "") : "/";

//   const faqs = [
//     { q: t.q1, a: t.a1 },
//     { q: t.q2, a: t.a2 },
//     { q: t.q3, a: t.a3 },
//   ];

//   if (pathname.startsWith("/review/")) {
//     const bookingRef = decodeURIComponent(
//       pathname.replace(/^\/review\//, "").split("/")[0] || "",
//     );
//     return (
//       <ReviewPage
//         bookingRef={bookingRef}
//         theme={theme}
//         onToggleTheme={toggleTheme}
//         onNavigate={navigate}
//       />
//     );
//   }

//   // pindhe

//   if (
//     pathname === "/login" ||
//     pathname === "/login/" ||
//     pathname === "/admin/login" ||
//     pathname === "/admin/login/"
//   ) {
//     return (
//       <AdminLoginPage
//         lang={lang}
//         onLangChange={setLang}
//         theme={theme}
//         onToggleTheme={toggleTheme}
//         authToken={authToken}
//         onAuthSuccess={(token) => setAuthToken(token)}
//         onNavigate={navigate}
//         focusSignal={loginFocusSignal}
//       />
//     );
//   }

//   // pindhe

//   if (
//     pathname === "/admin/dashboard" ||
//     pathname === "/admin/dashboard/" ||
//     pathname === "/admin" ||
//     pathname === "/admin/"
//   ) {
//     return (
//       <AdminDashboardPage
//         theme={theme}
//         onToggleTheme={toggleTheme}
//         authToken={authToken}
//         onClearAuth={() => setAuthToken("")}
//         onNavigate={navigate}
//         onCreatorsChanged={loadCreators}
//       />
//     );
//   }

//   const goTo = (e, to) => {
//     if (e && typeof e.preventDefault === "function") e.preventDefault();
//     navigate(to);
//   };

//   const isCreatorsEstimatorPage =
//     normalizedPath === "/creators" || normalizedPath === "/estimator";
//   const isServicesPage = normalizedPath === "/services";
//   const isPackagesPage = normalizedPath === "/packages";
//   const isAboutPage = normalizedPath === "/about";
//   const isHomePage =
//     !isCreatorsEstimatorPage &&
//     !isServicesPage &&
//     !isPackagesPage &&
//     !isAboutPage;

//   const hubCards = [
//     {
//       path: "/creators",
//       index: "01",
//       title: lang === "so" ? "Hal-abuurrada" : "Creators",
//       desc:
//         lang === "so"
//           ? "Shaandhee sawirqaadeyaal, filim-duubayaal iyo drone pros la hubiyay."
//           : "Filter verified photographers, videographers, and drone pros across Somaliland.",
//     },
//     {
//       path: "/services",
//       index: "02",
//       title: t.nav_categories,
//       desc:
//         lang === "so"
//           ? "Aroosyo, xayeysiis ganacsi, iyo duubista hawada sare."
//           : "Events, commercial brand campaigns & aerial drone tours.",
//     },
//     {
//       path: "/packages",
//       index: "03",
//       title: t.nav_packages,
//       desc:
//         lang === "so"
//           ? "Afar xirmo oo qiime cad leh oo ku habboon baahidaada."
//           : "Four transparent fixed packages built for every budget.",
//     },
//   ];
//   // pindhe

//   return (
//     <>
//       <Navbar
//         lang={lang}
//         onLangChange={setLang}
//         theme={theme}
//         onToggleTheme={toggleTheme}
//         currentPath={normalizedPath}
//         onNavigate={navigate}
//       />

//       <main key={normalizedPath} className="page-enter">
//         {/* HOME PAGE */}
//         {isHomePage && (
//           <>
//             {/* Architectural Split Hero */}
//             <section
//               className="hero"
//               ref={heroRef}
//               onMouseMove={handleHeroMouseMove}
//             >
//               <div className="hero-grid-bg" aria-hidden="true" />
//               <div className="hero-aura" aria-hidden="true" />
//               <div className="container hero-grid">
//                 <div className="hero-copy">
//                   <div className="hero-pill hero-enter-1">
//                     <span className="hero-pill-dot" aria-hidden="true" />
//                     <span>
//                       {lang === "en"
//                         ? `${verifiedCreatorCount} verified creators · Instant Zaad & eDahab booking`
//                         : `${verifiedCreatorCount} xirfadlayaal la hubiyay · Zaad & eDahab`}
//                     </span>
//                   </div>
//                   <div
//                     key={`hero-lockup-${theme}`}
//                     className={`sahan-hero-lockup ${theme === "dark" ? "is-dark" : "is-light"}`}
//                   >
//                     <h1
//                       className="sahan-wordmark"
//                       aria-label="the SAHAN Center"
//                     >
//                       <span className="sahan-wm-line sahan-wm-top">
//                         <span className="sahan-wm-inner">the</span>
//                       </span>
//                       <span className="sahan-wm-line sahan-wm-mid">
//                         <span className="sahan-wm-inner sahan-wm-lime">
//                           SAHAN
//                         </span>
//                       </span>
//                       <span className="sahan-wm-line sahan-wm-bot">
//                         <span className="sahan-wm-inner">Center</span>
//                       </span>
//                     </h1>

//                     <div
//                       className="sahan-split-badge"
//                       aria-label="SAHAN Connect Businesses SCB 2027 AI Chatbot"
//                     >
//                       <div className="sahan-split-left">
//                         <span>SAHAN</span>
//                         <span className="is-accent">CONNECT</span>
//                         <span>BUSINESSES</span>
//                       </div>
//                       <div className="sahan-split-right">
//                         <span className="sahan-split-year">
//                           <strong>SCB.</strong>{" "}
//                           <em className="is-accent">2027</em>
//                         </span>
//                         <span className="sahan-split-sub">AI CHATBOT</span>
//                       </div>
//                     </div>
//                   </div>
//                   <div className="hero-cta hero-enter-3">
//                     <a
//                       href="/creators"
//                       className="btn btn-primary btn-arrow"
//                       onClick={(e) => goTo(e, "/creators")}
//                     >
//                       <span>{t.hero_btn_browse}</span>
//                       <span className="arrow-glyph" aria-hidden="true">
//                         →
//                       </span>
//                     </a>
//                     <a
//                       href="/packages"
//                       className="btn btn-outline"
//                       onClick={(e) => goTo(e, "/packages")}
//                     >
//                       {lang === "so" ? "Eeg xirmooyinka" : "View packages"}
//                     </a>
//                   </div>

//                   <div className="hero-stats hero-enter-4">
//                     <div>
//                       <div className="stat-value">{statCreators}</div>
//                       <div className="stat-label">{t.stat_1_lbl}</div>
//                     </div>
//                     <div>
//                       <div className="stat-value">
//                         {statHours} {lang === "en" ? "hours" : "saac"}
//                       </div>
//                       <div className="stat-label">{t.stat_2_lbl}</div>
//                     </div>
//                     <div>
//                       <div className="stat-value">{t.stat_3_val}</div>
//                       <div className="stat-label">{t.stat_3_lbl}</div>
//                     </div>
//                   </div>
//                 </div>

//                 <HeroShowcase lang={lang} />
//               </div>
//             </section>

//             {/* Kinetic Telemetry Marquee */}
//             <div className="telemetry-marquee" aria-hidden="true">
//               <div className="marquee-track">
//                 {[...telemetryTicker, ...telemetryTicker].map((item, idx) => (
//                   <span key={`${item}-${idx}`} className="marquee-item">
//                     <span className="marquee-dot" />
//                     {item}
//                   </span>
//                 ))}
//               </div>
//             </div>

//             {/* Dedicated Page Hub on Home */}
//             <section className="home-hub-section">
//               <div className="container">
//                 <div className="section-header-left">
//                   <span className="directory-eyebrow">
//                     <span
//                       className="directory-eyebrow-dot"
//                       aria-hidden="true"
//                     />
//                     {lang === "so" ? "Baadh Sahan" : "Explore Sahan"}
//                   </span>
//                   <h2>
//                     {lang === "so"
//                       ? "Dooro qaybta aad u baahan tahay"
//                       : "Everything you need for your next shoot"}
//                   </h2>
//                 </div>

//                 <div className="home-hub-grid">
//                   {hubCards.map((card) => (
//                     <a
//                       key={card.path}
//                       href={card.path}
//                       className="home-hub-card"
//                       onClick={(e) => goTo(e, card.path)}
//                     >
//                       <div className="home-hub-top">
//                         <span className="home-hub-index">{card.index}</span>
//                         <span className="home-hub-arrow" aria-hidden="true">
//                           →
//                         </span>
//                       </div>
//                       <h3>{card.title}</h3>
//                       <p>{card.desc}</p>
//                     </a>
//                   ))}
//                 </div>
//               </div>
//             </section>
//           </>
//         )}

//         {/* UNIFIED CREATORS & COST ESTIMATOR PAGE */}
//         {isCreatorsEstimatorPage && (
//           <CreatorsEstimatorPage
//             lang={lang}
//             creatorsList={creatorsList}
//             specialty={specialty}
//             setSpecialty={setSpecialty}
//             city={city}
//             setCity={setCity}
//             query={query}
//             setQuery={setQuery}
//             sortBy={sortBy}
//             setSortBy={setSortBy}
//             onlySaved={onlySaved}
//             setOnlySaved={setOnlySaved}
//             savedIds={savedIds}
//             onToggleSaveCreator={toggleSaveCreator}
//             onSelectCreator={setSelectedCreator}
//             activePresetId={activePresetId}
//             setActivePresetId={setActivePresetId}
//             selectedAddons={selectedAddons}
//             onToggleAddon={toggleAddon}
//             onClearAddons={clearAddons}
//             onNavigate={navigate}
//           />
//         )}

//         {}
//         {isServicesPage && (
//           <ServicesPage
//             lang={lang}
//             onNavigate={navigate}
//             onFilterCreators={({ specialty: nextSpec, city: nextCity }) => {
//               setSpecialty(nextSpec || "all");
//               setCity(nextCity || "all");
//               setQuery("");
//               setOnlySaved(false);
//             }}
//           />
//         )}

//         {/* DEDICATED PACKAGES PAGE (4 PLANS) */}
//         {isPackagesPage && (
//           <PackagesPage
//             lang={lang}
//             onNavigate={navigate}
//             onSelectSpecialty={(spec) => {
//               setSpecialty(spec);
//               setCity("all");
//               setOnlySaved(false);
//             }}
//           />
//         )}

//         {/* DEDICATED ABOUT PAGE */}
//         {isAboutPage && (
//           <AboutPage
//             lang={lang}
//             onNavigate={navigate}
//             verifiedCount={verifiedCreatorCount}
//           />
//         )}

//         {/* FAQ (shown on Home page) */}
//         {isHomePage && (
//           <RevealSection id="faq">
//             <div className="container">
//               <div className="section-header-left">
//                 <h2>{t.faq_title}</h2>
//               </div>

//               <div className="faq-list">
//                 {faqs.map((item, idx) => {
//                   const isOpen = openFaq === idx;
//                   return (
//                     <div
//                       key={item.q}
//                       className={`faq-item ${isOpen ? "open" : ""}`}
//                     >
//                       <button
//                         type="button"
//                         className="faq-q"
//                         aria-expanded={isOpen}
//                         onClick={() => setOpenFaq(isOpen ? null : idx)}
//                       >
//                         <span>{item.q}</span>
//                         <span className="faq-plus">+</span>
//                       </button>
//                       <div className="faq-a-wrap">
//                         <div className="faq-a">
//                           <div className="faq-a-inner">{item.a}</div>
//                         </div>
//                       </div>
//                     </div>
//                   );
//                 })}
//               </div>
//             </div>
//           </RevealSection>
//         )}

//         {/* Closing CTA */}
//         <RevealSection className="cta-section">
//           <div className="container">
//             <div className="cta-row">
//               <div>
//                 <h2>{t.cta_title}</h2>
//                 <p>{t.cta_desc}</p>
//               </div>
//               <a
//                 href="/creators"
//                 className="btn btn-primary btn-arrow"
//                 onClick={(e) => goTo(e, "/creators")}
//               >
//                 <span>{t.cta_btn}</span>
//                 <span className="arrow-glyph" aria-hidden="true">
//                   →
//                 </span>
//               </a>
//             </div>
//           </div>
//         </RevealSection>
//       </main>

//       <Footer
//         lang={lang}
//         onLangChange={setLang}
//         onNavigate={navigate}
//         onFilterCity={(cityName) => {
//           setSpecialty("all");
//           setCity(cityName);
//           setQuery("");
//           setOnlySaved(false);
//         }}
//       />

//       <CreatorModal
//         creator={selectedCreator}
//         lang={lang}
//         onClose={() => setSelectedCreator(null)}
//         isLiked={
//           selectedCreator ? savedIds.includes(selectedCreator.id) : false
//         }
//         onToggleLike={toggleSaveCreator}
//       />

//       <AiMatchmaker
//         lang={lang}
//         creators={creatorsList}
//         onSelectCreator={setSelectedCreator}
//       />
//     </>
//   );
// }
// // Sahan project - testing Git workflow
// export default App;
