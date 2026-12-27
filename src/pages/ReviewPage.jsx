import { useEffect, useState } from 'react';
import { SahanMark } from '../components/SahanLogo';
import { apiUrl } from '../lib/api';

export function ReviewPage({ bookingRef, theme, onToggleTheme, onNavigate }) {
  const token = new URLSearchParams(window.location.search).get('token') || '';
  const [state, setState] = useState('loading'); // 'loading' | 'ready' | 'submitted' | 'already' | 'error'
  const [bookingInfo, setBookingInfo] = useState(null);
  const [error, setError] = useState('');
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function verifyLink() {
      if (!bookingRef || !token) {
        setError('This review link is incomplete or missing its security token.');
        setState('error');
        return;
      }

      try {
        const res = await fetch(
          apiUrl(`/api/reviews/verify/${encodeURIComponent(bookingRef)}?token=${encodeURIComponent(token)}`)
        );
        const data = await res.json();
        if (cancelled) return;
        if (!res.ok) {
          setError(data.error || 'This review link is invalid or expired.');
          setState('error');
          return;
        }
        setBookingInfo(data.booking);
        setState(data.booking.reviewed ? 'already' : 'ready');
      } catch {
        if (!cancelled) {
          setError('Could not connect to the server. Please try again in a moment.');
          setState('error');
        }
      }
    }

    verifyLink();
    return () => {
      cancelled = true;
    };
  }, [bookingRef, token]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting || rating < 1 || rating > 5) return;
    setSubmitting(true);
    setError('');

    try {
      const res = await fetch(apiUrl('/api/reviews'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookingRef,
          token,
          rating,
          comment: comment.trim()
        })
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not save your review.');
      }
      setState('submitted');
    } catch (err) {
      setError(err.message || 'Could not save your review.');
    } finally {
      setSubmitting(false);
    }
  };

  const activeStar = hoverRating || rating;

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
        <div className="admin-auth-card review-page-card">
          {state === 'loading' && (
            <p className="creator-role" style={{ textAlign: 'center' }}>
              Verifying your booking link...
            </p>
          )}

          {state === 'error' && (
            <div style={{ textAlign: 'center' }}>
              <div className="admin-403-code" style={{ fontSize: '2.4rem' }}>
                Invalid Link
              </div>
              <p className="admin-auth-sub">{error}</p>
              <button type="button" className="btn btn-primary" onClick={() => onNavigate('/')}>
                Go to SAHAN
              </button>
            </div>
          )}

          {state === 'already' && (
            <div style={{ textAlign: 'center' }}>
              <div className="admin-auth-badge">Verified Booking</div>
              <h1>Already Reviewed</h1>
              <p className="admin-auth-sub">
                Thank you! A verified review has already been submitted for{' '}
                <strong>{bookingInfo?.creatorName}</strong> ({bookingInfo?.bookingRef}).
              </p>
              <button type="button" className="btn btn-primary" onClick={() => onNavigate('/')}>
                Back to marketplace
              </button>
            </div>
          )}

          {state === 'submitted' && (
            <div style={{ textAlign: 'center' }}>
              <div className="admin-auth-badge">Review Published</div>
              <h1>Thank you, {bookingInfo?.clientName}!</h1>
              <p className="admin-auth-sub">
                Your <strong>{rating}-star</strong> verified review for{' '}
                <strong>{bookingInfo?.creatorName}</strong> is now live on SAHAN and helps other clients book with confidence.
              </p>
              <button type="button" className="btn btn-primary" onClick={() => onNavigate('/')}>
                Explore creators
              </button>
            </div>
          )}

          {state === 'ready' && (
            <>
              <div className="admin-auth-badge">Verified Shoot · {bookingInfo?.bookingRef}</div>
              <h1>Rate {bookingInfo?.creatorName}</h1>
              <p className="admin-auth-sub">
                Hi {bookingInfo?.clientName}, how was your shoot on {bookingInfo?.shootDate}? Your honest feedback stays tied to your verified booking.
              </p>

              <form className="admin-auth-form" onSubmit={handleSubmit}>
                <div className="form-field">
                  <span className="form-label">Star rating</span>
                  <div className="review-stars-row" role="radiogroup" aria-label="Rating out of 5 stars">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        className={`review-star-btn ${star <= activeStar ? 'is-active' : ''}`}
                        aria-label={`${star} star${star > 1 ? 's' : ''}`}
                        aria-checked={rating === star}
                        role="radio"
                        onMouseEnter={() => setHoverRating(star)}
                        onMouseLeave={() => setHoverRating(0)}
                        onClick={() => setRating(star)}
                      >
                        ★
                      </button>
                    ))}
                  </div>
                </div>

                <div className="form-field">
                  <label className="form-label" htmlFor="review-comment">
                    Share a short review (optional)
                  </label>
                  <textarea
                    id="review-comment"
                    className="form-control"
                    rows={4}
                    maxLength={500}
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Were they on time? How was the quality and delivery speed?"
                  />
                </div>

                {error && (
                  <div className="admin-error" role="alert">
                    {error}
                  </div>
                )}

                <button type="submit" className="btn btn-primary admin-submit-btn" disabled={submitting}>
                  {submitting ? 'Submitting review...' : 'Submit verified review'}
                </button>
              </form>
            </>
          )}
        </div>
      </main>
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