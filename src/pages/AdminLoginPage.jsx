import { useEffect, useRef, useState } from 'react';
import { apiUrl } from '../lib/api';
import { SahanMark } from '../components/SahanLogo';
import { SAHAN_NUMBERS } from '../data/sahanData';
import loginStudioImg from '../assets/images/service_commercial_studio_1798104427130.jpg';

const LOGIN_COPY = {
  en: {
    back: 'Back to site',
    shortcutHint: 'Quick access',
    panelEyebrow: 'SAHAN Studio OS',
    panelTitle: 'Manage every shoot, creator & booking from one calm desk.',
    features: [
      {
        title: 'Live booking pipeline',
        desc: 'Approve pending shoots, manage deposits, and track revenue across cities.'
      },
      {
        title: 'Create & manage creators',
        desc: 'Only administrators can add new photographers, filmmakers, and drone pilots.'
      },
      {
        title: 'Reviews & quality control',
        desc: 'Moderate verified client feedback across Hargeisa, Berbera, Burco, and Borama.'
      }
    ],
    badgeLogin: 'Admin Portal',
    badgeSetup: 'Setup Admin',
    titleLogin: 'Admin sign in',
    subLogin: 'Sign in to manage SAHAN bookings, creators, and platform settings.',
    titleSetup: 'Create admin account',
    subSetup: 'Set a password for the Admin Portal account to unlock full management.',
    adminEmailLabel: 'Admin email',
    nameLabel: 'Full name',
    namePlaceholder: 'Sahan Admin',
    emailLabel: 'Email address',
    passwordLabel: 'Password',
    passwordPlaceholder: 'Enter your password',
    passwordSetupPlaceholder: 'At least 8 characters',
    confirmPasswordLabel: 'Confirm password',
    confirmPasswordPlaceholder: 'Re-enter your password',
    showPw: 'Show password',
    hidePw: 'Hide password',
    submitLogin: 'Open Admin Portal',
    submittingLogin: 'Signing in...',
    submitSetup: 'Create & open Admin Portal',
    submittingSetup: 'Creating account...',
    errRequired: 'Please enter both your email and password.',
    errEmail: 'Please enter a valid email address.',
    errPwLength: 'Password must be at least 8 characters long.',
    errPwMatch: 'Passwords do not match.',
    errAuth: 'Unable to sign in. Please check your email and password.',
    noteLogin: 'Admin access only. Need help signing in?',
    noteSetup: 'Choose your own password (8+ chars). This setup locks once claimed.',
    supportLabel: 'Support',
    escHint: 'Press Esc to return'
  },
  so: {
    back: 'Ku noqo bogga',
    shortcutHint: 'Furaha degdegga',
    panelEyebrow: 'SAHAN Studio OS',
    panelTitle: 'Ka maamul duubis kasta, xirfadle, iyo ballan hal meel oo deggan.',
    features: [
      {
        title: 'Maamulka ballamaha',
        desc: 'La soco duubisyada sugaya, kuwa la xaqiijiyey, iyo dakhliga.'
      },
      {
        title: 'Abuur & maamul xirfadlayaasha',
        desc: 'Kaliya admin-ka ayaa abuuri kara ama ku dari kara xirfadlayaal cusub.'
      },
      {
        title: 'Qiimeynta macaamiisha',
        desc: 'Dabagalka faallooyinka Hargeisa, Berbera, Burco, iyo Borama.'
      }
    ],
    badgeLogin: 'Admin Portal',
    badgeSetup: 'Diyaari Admin',
    titleLogin: 'Soo gal Admin',
    subLogin: 'Ku gal xogtaada si aad u maamusho ballamaha iyo xirfadlayaasha SAHAN.',
    titleSetup: 'Abuur akoonka Admin',
    subSetup: 'Deji erey sir ah oo loogu talagalay akoonka maamulka (Admin Portal).',
    adminEmailLabel: 'Iimaylka Admin',
    nameLabel: 'Magaca oo buuxa',
    namePlaceholder: 'Sahan Admin',
    emailLabel: 'Cinwaanka iimaylka',
    passwordLabel: 'Ereyga sirta ah',
    passwordPlaceholder: 'Geli ereygaaga sirta ah',
    passwordSetupPlaceholder: 'Ugu yaraan 8 xaraf',
    confirmPasswordLabel: 'Xaqiiji ereyga sirta ah',
    confirmPasswordPlaceholder: 'Mar kale geli ereyga sirta ah',
    showPw: 'Muuji ereyga sirta ah',
    hidePw: 'Qari ereyga sirta ah',
    submitLogin: 'Fur Admin Portal',
    submittingLogin: 'Waa la xaqiijinayaa...',
    submitSetup: 'Abuur oo fur Admin',
    submittingSetup: 'Waa la abuurayaa...',
    errRequired: 'Fadlan geli iimaylkaaga iyo ereyga sirta ah.',
    errEmail: 'Fadlan geli iimayl sax ah.',
    errPwLength: 'Ereyga sirta ah waa inuu ahaadaa ugu yaraan 8 xaraf.',
    errPwMatch: 'Ereyada sirta ahi isma laha.',
    errAuth: 'Laguma gali karin. Fadlan hubi iimaylka iyo ereyga sirta ah.',
    noteLogin: 'Kaliya maamulka (Admin). Ma u baahan tahay caawin?',
    noteSetup: 'Dooro erey sir ah (8+ xaraf). Marka la abuuro wuu xirmayaa.',
    supportLabel: 'Caawin',
    escHint: 'Riix Esc si aad ugu noqoto'
  }
};

function EyeIcon({ open }) {
  if (open) {
    return (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
        <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
        <line x1="1" y1="1" x2="23" y2="23" />
      </svg>
    );
  }
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

export function AdminLoginPage({
  lang = 'en',
  onLangChange,
  theme,
  onToggleTheme,
  authToken,
  onAuthSuccess,
  onNavigate,
  focusSignal = 0
}) {
  const [setupStatus, setSetupStatus] = useState({
    adminNeedsSetup: false,
    adminEmailHint: 'admin@sahan.so'
  });
  const [checkingSetup, setCheckingSetup] = useState(true);
  const [name, setName] = useState('Sahan Admin');
  const [email, setEmail] = useState('admin@sahan.so');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const emailInputRef = useRef(null);

  const t = LOGIN_COPY[lang] || LOGIN_COPY.en;
  const needsSetup = setupStatus.adminNeedsSetup;
  const activeEmailHint = setupStatus.adminEmailHint;

  useEffect(() => {
    if (!checkingSetup) {
      emailInputRef.current?.focus();
    }
  }, [checkingSetup, focusSignal]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        onNavigate('/');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onNavigate]);

  useEffect(() => {
    let cancelled = false;

    async function init() {
      if (authToken) {
        try {
          const meRes = await fetch(apiUrl('/api/auth/me'), {
            headers: { Authorization: `Bearer ${authToken}` }
          });
          if (meRes.ok && !cancelled) {
            const meData = await meRes.json();
            if (meData?.user?.role === 'admin') {
              onNavigate('/admin/dashboard', { replace: true });
              return;
            }
          }
        } catch {
          // continue to login form
        }
      }

      try {
        const res = await fetch(apiUrl('/api/auth/setup-status'));
        if (res.ok && !cancelled) {
          const data = await res.json();
          const next = {
            adminNeedsSetup: Boolean(data?.adminNeedsSetup ?? data?.needsSetup),
            adminEmailHint: data?.adminEmailHint || 'admin@sahan.so'
          };
          setSetupStatus(next);
          setEmail(next.adminEmailHint);
          setName('Sahan Admin');
        }
      } catch {
        // leave defaults
      } finally {
        if (!cancelled) setCheckingSetup(false);
      }
    }

    init();
    return () => {
      cancelled = true;
    };
  }, [authToken, onNavigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;

    const trimmedEmail = email.trim().toLowerCase();
    setError('');

    if (needsSetup) {
      if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
        setError(t.errEmail);
        return;
      }
      if (password.length < 8) {
        setError(t.errPwLength);
        return;
      }
      if (password !== confirmPassword) {
        setError(t.errPwMatch);
        return;
      }
    } else if (!trimmedEmail || !password) {
      setError(t.errRequired);
      return;
    }

    setLoading(true);
    try {
      const endpoint = needsSetup ? '/api/auth/setup' : '/api/auth/login';
      const payload = needsSetup
        ? {
            name: name.trim() || 'Sahan Admin',
            email: trimmedEmail,
            password
          }
        : { email: trimmedEmail, password };

      const res = await fetch(apiUrl(endpoint), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.token) {
        throw new Error(data.error || t.errAuth);
      }

      if (onAuthSuccess) {
        onAuthSuccess(data.token, data.user);
      }
      onNavigate('/admin/dashboard', { replace: true });
    } catch (err) {
      setError(err.message || t.errAuth);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="sahan-login-shell">
      <aside className="sahan-login-visual">
        <img src={loginStudioImg} alt="" className="sahan-login-visual-img" />
        <div className="sahan-login-visual-scrim" />
        <div className="sahan-login-grid-overlay" aria-hidden="true" />

        <div className="sahan-login-visual-inner">
          <div className="sahan-login-visual-top">
            <a
              href="/"
              className="sahan-login-brand"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/');
              }}
            >
              <SahanMark size={34} />
              <span className="brand-word">SAHAN</span>
            </a>

            <div className="sahan-login-shortcut-badge" title="Keyboard shortcut">
              <span>{t.shortcutHint}</span>
              <span className="sahan-kbd-group">
                <kbd>Ctrl</kbd>
                <kbd>Shift</kbd>
                <kbd>L</kbd>
              </span>
            </div>
          </div>

          <div className="sahan-login-visual-copy">
            <span className="sahan-login-eyebrow">
              <span className="sahan-login-eyebrow-dot" aria-hidden="true" />
              {t.panelEyebrow} · {t.badgeLogin}
            </span>
            <h2>{t.panelTitle}</h2>

            <ul className="sahan-login-features">
              {t.features.map((item, idx) => (
                <li key={item.title}>
                  <span className="sahan-login-feat-num">0{idx + 1}</span>
                  <div>
                    <strong>{item.title}</strong>
                    <p>{item.desc}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="sahan-login-visual-foot">
            <span>Hargeisa · Berbera · Burco · Borama</span>
            <span className="sahan-login-esc-hint">{t.escHint}</span>
          </div>
        </div>
      </aside>

      <div className="sahan-login-pane">
        <header className="sahan-login-topbar">
          <a
            href="/"
            className="sahan-login-back-link"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/');
            }}
          >
            <span aria-hidden="true">←</span>
            <span>{t.back}</span>
          </a>

          <div className="sahan-login-mobile-brand">
            <SahanMark size={28} />
            <span className="brand-word">SAHAN</span>
          </div>

          <div className="sahan-login-controls">
            {onLangChange && (
              <div className="sahan-footer-lang" role="group" aria-label="Language">
                <button
                  type="button"
                  className={lang === 'en' ? 'is-active' : ''}
                  onClick={() => onLangChange('en')}
                >
                  EN
                </button>
                <span aria-hidden="true">/</span>
                <button
                  type="button"
                  className={lang === 'so' ? 'is-active' : ''}
                  onClick={() => onLangChange('so')}
                >
                  SO
                </button>
              </div>
            )}

            <button
              type="button"
              className="theme-toggle-btn"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {theme === 'dark' ? '☀' : '☾'}
            </button>
          </div>
        </header>

        <main className="sahan-login-main">
          <div className="sahan-login-card">
            <div className="sahan-login-card-head">
              <span className="sahan-login-status-tag">
                <span className="sahan-login-status-dot" aria-hidden="true" />
                {needsSetup ? t.badgeSetup : t.badgeLogin}
              </span>
              <h1>{needsSetup ? t.titleSetup : t.titleLogin}</h1>
              <p className="sahan-login-sub">{needsSetup ? t.subSetup : t.subLogin}</p>
            </div>

            {checkingSetup ? (
              <div className="sahan-login-loading" aria-live="polite">
                <span className="sahan-login-spinner" aria-hidden="true" />
              </div>
            ) : (
              <form className="sahan-login-form" onSubmit={handleSubmit} noValidate>
                <div className="sahan-login-test-hint">
                  <span>{t.adminEmailLabel}:</span>
                  <strong>{activeEmailHint}</strong>
                </div>

                {needsSetup && (
                  <div className="sahan-login-field">
                    <label htmlFor="login-name">{t.nameLabel}</label>
                    <input
                      id="login-name"
                      className="sahan-login-input"
                      type="text"
                      autoComplete="name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder={t.namePlaceholder}
                    />
                  </div>
                )}

                <div className="sahan-login-field">
                  <label htmlFor="login-email">{t.emailLabel}</label>
                  <input
                    ref={emailInputRef}
                    id="login-email"
                    className="sahan-login-input"
                    type="email"
                    autoComplete="username"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={activeEmailHint}
                  />
                </div>

                <div className="sahan-login-field">
                  <label htmlFor="login-password">{t.passwordLabel}</label>
                  <div className="sahan-login-pw-wrap">
                    <input
                      id="login-password"
                      className="sahan-login-input"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete={needsSetup ? 'new-password' : 'current-password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={needsSetup ? t.passwordSetupPlaceholder : t.passwordPlaceholder}
                    />
                    <button
                      type="button"
                      className="sahan-login-pw-btn"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? t.hidePw : t.showPw}
                    >
                      <EyeIcon open={showPassword} />
                    </button>
                  </div>
                </div>

                {needsSetup && (
                  <div className="sahan-login-field">
                    <label htmlFor="login-confirm-password">{t.confirmPasswordLabel}</label>
                    <input
                      id="login-confirm-password"
                      className="sahan-login-input"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder={t.confirmPasswordPlaceholder}
                    />
                  </div>
                )}

                {error && (
                  <div className="sahan-login-error" role="alert">
                    <div>{error}</div>
                    {!needsSetup && /invalid email or password/i.test(error) && (
                      <div style={{ marginTop: 6, fontSize: '0.8rem', opacity: 0.9 }}>
                        {lang === 'so'
                          ? 'Hubi iimaylka (admin@sahan.so) iyo ADMIN_PASSWORD ee ku jira Settings → Secrets.'
                          : 'Check admin@sahan.so and ADMIN_PASSWORD in Settings → Secrets.'}
                      </div>
                    )}
                  </div>
                )}

                <button
                  type="submit"
                  className="btn btn-primary sahan-login-submit"
                  disabled={loading}
                >
                  {loading
                    ? needsSetup
                      ? t.submittingSetup
                      : t.submittingLogin
                    : needsSetup
                      ? t.submitSetup
                      : t.submitLogin}
                  {!loading && <span aria-hidden="true">→</span>}
                </button>
              </form>
            )}

            <div className="sahan-login-card-foot">
              <p>{needsSetup ? t.noteSetup : t.noteLogin}</p>
              {!needsSetup && (
                <a href={`tel:+252${SAHAN_NUMBERS.telesom}`} className="sahan-login-support-link">
                  <span>{t.supportLabel}:</span>{' '}
                  <span className="sahan-num-fmt">
                    <em className="sahan-num-prefix">63/65</em>7747744
                  </span>
                </a>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
