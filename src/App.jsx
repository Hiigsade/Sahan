import { useCallback, useEffect, useState } from 'react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { TelemetryMarquee } from './components/TelemetryMarquee';
import { CreatorDirectory } from './components/CreatorDirectory';
import { ShootEstimator } from './components/ShootEstimator';
import { ServicesShowcase } from './components/ServicesShowcase';
import { PackagesSection } from './components/PackagesSection';
import { FaqSection } from './components/FaqSection';
import { ClosingCta } from './components/ClosingCta';
import { Footer } from './components/Footer';
import { CreatorModal } from './components/CreatorModal';
import { AiMatchmaker } from './components/AiMatchmaker';
import { AdminLoginPage } from './pages/AdminLoginPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { ReviewPage } from './pages/ReviewPage';
import { apiUrl } from './lib/api';
import { creators as fallbackCreators } from './data/sahanData';

export function App() {
  const [lang, setLang] = useState('en');
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem('sahan-theme');
    if (saved === 'dark' || saved === 'light') return saved;
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });
  const [pathname, setPathname] = useState(() => window.location.pathname || '/');
  const [specialty, setSpecialty] = useState('all');
  const [city, setCity] = useState('all');
  const [query, setQuery] = useState('');
  const [selectedCreator, setSelectedCreator] = useState(null);
  const [creatorsList, setCreatorsList] = useState(fallbackCreators);

  const navigate = useCallback((to, { replace = false } = {}) => {
    if (replace) {
      window.history.replaceState({}, '', to);
    } else {
      window.history.pushState({}, '', to);
    }
    setPathname(to);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const toggleTheme = () => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));

  const resetFilters = () => {
    setSpecialty('all');
    setCity('all');
    setQuery('');
  };

  const handleEstimatorMatch = (matchedSpecialty) => {
    setSpecialty(matchedSpecialty);
    setCity('all');
    setQuery('');
    document.getElementById('creators')?.scrollIntoView({ behavior: 'smooth' });
  };

  const loadCreators = async () => {
    try {
      const res = await fetch(apiUrl('/api/creators'));
      if (!res.ok) return;
      const data = await res.json();
      if (Array.isArray(data.creators) && data.creators.length > 0) {
        setCreatorsList(data.creators);
      }
    } catch {
      // Keep fallback data if API is unreachable
    }
  };

  useEffect(() => {
    const onPopState = () => setPathname(window.location.pathname || '/');
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    if (pathname === '/admin' || pathname === '/admin/') {
      navigate('/admin/dashboard', { replace: true });
    }
  }, [pathname, navigate]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem('sahan-theme', theme);
  }, [theme]);

  useEffect(() => {
    loadCreators();
  }, []);

  // Route: Verified client review page
  if (pathname.startsWith('/review/')) {
    const bookingRef = decodeURIComponent(pathname.replace(/^\/review\//, '').split('/')[0] || '');
    return (
      <ReviewPage
        bookingRef={bookingRef}
        theme={theme}
        onToggleTheme={toggleTheme}
        onNavigate={navigate}
      />
    );
  }

  // Route: Dedicated Admin Login
  if (pathname === '/admin/login' || pathname === '/admin/login/') {
    return <AdminLoginPage theme={theme} onToggleTheme={toggleTheme} onNavigate={navigate} />;
  }

  // Route: Protected Admin Dashboard
  if (
    pathname === '/admin/dashboard' ||
    pathname === '/admin/dashboard/' ||
    pathname === '/admin' ||
    pathname === '/admin/'
  ) {
    return (
      <AdminDashboardPage
        theme={theme}
        onToggleTheme={toggleTheme}
        onNavigate={navigate}
        onCreatorsChanged={loadCreators}
      />
    );
  }

  // Route: Public Marketplace Homepage
  return (
    <>
      <Navbar lang={lang} onLangChange={setLang} theme={theme} onToggleTheme={toggleTheme} />

      <main>
        <HeroSection lang={lang} />
        <TelemetryMarquee />
        <CreatorDirectory
          creatorsList={creatorsList}
          lang={lang}
          specialty={specialty}
          onSpecialtyChange={setSpecialty}
          city={city}
          onCityChange={setCity}
          query={query}
          onQueryChange={setQuery}
          onResetFilters={resetFilters}
          onSelectCreator={setSelectedCreator}
        />
        <ShootEstimator lang={lang} onMatchCreators={handleEstimatorMatch} />
        <ServicesShowcase lang={lang} onSelectSpecialty={setSpecialty} />
        <PackagesSection lang={lang} />
        <FaqSection lang={lang} />
        <ClosingCta lang={lang} />
      </main>

      <Footer lang={lang} />

      <CreatorModal
        creator={selectedCreator}
        lang={lang}
        onClose={() => setSelectedCreator(null)}
      />

      <AiMatchmaker lang={lang} onSelectCreator={setSelectedCreator} />
    </>
  );
}

export default App;
