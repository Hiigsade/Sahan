import { useEffect, useState } from 'react';
import { apiUrl } from '../lib/api';
import { SahanMark } from '../components/SahanLogo';

function SahanLogoMark({ theme }) {
  return (
    <svg width="32" height="32" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M12 21V15C12 13.3431 13.3431 12 15 12H21" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
      <path d="M43 12H49C50.6569 12 52 13.3431 52 15V21" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
      <path d="M12 43V49C12 50.6569 13.3431 52 15 52H21" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
      <path d="M43 52H49C50.6569 52 52 50.6569 52 49V43" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
      <circle cx="32" cy="32" r="12" stroke="currentColor" strokeWidth="4" />
      <path d="M25.5 23.5L32 20" stroke={theme === 'dark' ? '#C8FF1A' : '#84CC16'} strokeWidth="3.2" strokeLinecap="round" />
      <path d="M38.5 40.5L32 44" stroke={theme === 'dark' ? '#C8FF1A' : '#84CC16'} strokeWidth="3.2" strokeLinecap="round" />
      <circle cx="32" cy="32" r="4.25" fill="#C8FF1A" />
    </svg>
  );
}

export function AdminLoginPage({ theme, onToggleTheme, onNavigate }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // If already logged in with a valid admin token, jump straight to dashboard
  useEffect(() => {
    const existingToken = localStorage.getItem('sahan_admin_token');
    if (!existingToken) return;

    let cancelled = false;
    fetch(apiUrl('/api/auth/me'), {
      headers: { Authorization: `Bearer ${existingToken}` }
    })
      .then(async (res) => {
        if (!res.ok || cancelled) return;
        const data = await res.json();
        if (data?.user?.role === 'admin' && !cancelled) {
          onNavigate('/admin/dashboard', { replace: true });
        }
      })
      .catch(() => {
        // stay on login page
      });

    return () => {
      cancelled = true;
    };
  }, [onNavigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password || loading) return;

    setLoading(true);
    setError('');

    try {
      const res = await fetch(apiUrl('/api/auth/login'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Authentication failed.');
      }

      if (data?.user?.role !== 'admin') {
        localStorage.setItem('sahan_admin_token', data.token);
        onNavigate('/admin/dashboard', { replace: true });
        return;
      }

      localStorage.setItem('sahan_admin_token', data.token);
      onNavigate('/admin/dashboard', { replace: true });
    } catch (err) {
      setError(err.message || 'Unable to sign in. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-auth-shell">
      <div className="admin-auth-topbar">
        <a
          href="/"
          className="brand"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('/');
          }}
        >
          <SahanMark size={32} />
          <span className="brand-word">SAHAN</span>
        </a>

        <button
          type="button"
          className="theme-toggle-btn"
          onClick={onToggleTheme}
          aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {theme === 'dark' ? '☀' : '☾'}
        </button>
      </div>

      <main className="admin-auth-main">
        <div className="admin-auth-card">
          <div className="admin-auth-badge">Authorized Access Only</div>
          <h1>Admin Sign In</h1>
          <p className="admin-auth-sub">
            Sign in with your administrator email and password to manage SAHAN bookings and verified creators.
          </p>

          <form className="admin-auth-form" onSubmit={handleSubmit} noValidate>
            <div className="form-field">
              <label className="form-label" htmlFor="admin-login-email">
                Administrator email
              </label>
              <input
                id="admin-login-email"
                className="form-control"
                type="email"
                autoComplete="username"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@sahan.so"
              />
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="admin-login-password">
                Password
              </label>
              <div className="admin-password-wrap">
                <input
                  id="admin-login-password"
                  className="form-control"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                />
                <button
                  type="button"
                  className="admin-password-toggle"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>

            {error && (
              <div className="admin-error" role="alert">
                {error}
              </div>
            )}

            <button type="submit" className="btn btn-primary admin-submit-btn" disabled={loading}>
              {loading ? 'Verifying credentials...' : 'Sign in to dashboard'}
            </button>
          </form>

          <div className="admin-auth-footer">
            <span>Public registration is disabled. Accounts are provisioned by system administrators.</span>
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/');
              }}
            >
              ← Return to marketplace
            </a>
          </div>
        </div>
      </main>
    </div>
  );
}
