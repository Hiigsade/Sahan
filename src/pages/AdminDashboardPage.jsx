import { useCallback, useEffect, useMemo, useState } from 'react';
import { apiUrl } from '../lib/api';
import { SahanMark } from '../components/SahanLogo';

const STATUS_OPTIONS = ['pending', 'confirmed', 'completed', 'cancelled'];
const CITIES = ['Hargeisa', 'Berbera', 'Burco', 'Borama'];
const SPECIALTIES = ['photography', 'videography', 'drone', 'events'];

function SahanLogoMark({ theme }) {
  return (
    <svg width="28" height="28" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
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

export function AdminDashboardPage({ theme, onToggleTheme, onNavigate, onCreatorsChanged }) {
  const [authState, setAuthState] = useState('checking'); // 'checking' | 'authorized' | 'forbidden'
  const [adminUser, setAdminUser] = useState(null);
  const [stats, setStats] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [creators, setCreators] = useState([]);
  const [reviewsList, setReviewsList] = useState([]);
  const [tab, setTab] = useState('bookings');
  const [bookingFilter, setBookingFilter] = useState('all');
  const [bookingSearch, setBookingSearch] = useState('');
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  // Add Creator form state
  const [newName, setNewName] = useState('');
  const [newRoleEn, setNewRoleEn] = useState('');
  const [newCity, setNewCity] = useState('Hargeisa');
  const [newSpecialty, setNewSpecialty] = useState('photography');
  const [newRate, setNewRate] = useState('180');
  const [newGear, setNewGear] = useState('');
  const [newCoverUrl, setNewCoverUrl] = useState('');
  const [newTiktok, setNewTiktok] = useState('');
  const [newYoutube, setNewYoutube] = useState('');
  const [newInstagram, setNewInstagram] = useState('');
  const [newPortfolio, setNewPortfolio] = useState('');
  const [creating, setCreating] = useState(false);

  // Edit Creator inline state
  const [editingId, setEditingId] = useState(null);
  const [editDraft, setEditDraft] = useState({
    name: '',
    city: 'Hargeisa',
    specialty: 'photography',
    rate: '',
    gear: '',
    tiktok: '',
    youtube: '',
    instagram: '',
    portfolio: ''
  });

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast((cur) => (cur === msg ? '' : cur)), 2800);
  };

  const getToken = () => localStorage.getItem('sahan_admin_token') || '';

  const loadAll = useCallback(async () => {
    const token = getToken();
    if (!token) {
      onNavigate('/admin/login', { replace: true });
      return;
    }

    setError('');
    try {
      const meRes = await fetch(apiUrl('/api/auth/me'), {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (meRes.status === 401) {
        localStorage.removeItem('sahan_admin_token');
        onNavigate('/admin/login', { replace: true });
        return;
      }

      const meData = await meRes.json();
      if (!meRes.ok) throw new Error(meData.error || 'Could not verify session.');

      setAdminUser(meData.user);

      // Verify admin authorization on the protected backend endpoint
      const overviewRes = await fetch(apiUrl('/api/admin/overview'), {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (overviewRes.status === 401) {
        localStorage.removeItem('sahan_admin_token');
        onNavigate('/admin/login', { replace: true });
        return;
      }

      if (overviewRes.status === 403 || meData.user.role !== 'admin') {
        setAuthState('forbidden');
        return;
      }

      const overviewData = await overviewRes.json();
      const [bookingsRes, creatorsRes, reviewsRes] = await Promise.all([
        fetch(apiUrl('/api/bookings'), { headers: { Authorization: `Bearer ${token}` } }),
        fetch(apiUrl('/api/creators')),
        fetch(apiUrl('/api/admin/reviews'), { headers: { Authorization: `Bearer ${token}` } })
      ]);

      const bookingsData = await bookingsRes.json();
      const creatorsData = await creatorsRes.json();
      const reviewsData = reviewsRes.ok ? await reviewsRes.json() : { reviews: [] };

      if (!bookingsRes.ok) throw new Error(bookingsData.error || 'Failed to load bookings.');
      if (!creatorsRes.ok) throw new Error(creatorsData.error || 'Failed to load creators.');

      setStats(overviewData.stats);
      setBookings(bookingsData.bookings || []);
      setCreators(creatorsData.creators || []);
      setReviewsList(reviewsData.reviews || []);
      setAuthState('authorized');
    } catch (err) {
      setError(err.message || 'Failed to load admin console.');
    }
  }, [onNavigate]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleLogout = () => {
    localStorage.removeItem('sahan_admin_token');
    onNavigate('/admin/login', { replace: true });
  };

  const filteredBookings = useMemo(() => {
    const q = bookingSearch.trim().toLowerCase();
    return bookings.filter((b) => {
      if (bookingFilter !== 'all' && b.status !== bookingFilter) return false;
      if (!q) return true;
      return (
        b.bookingRef?.toLowerCase().includes(q) ||
        b.clientName?.toLowerCase().includes(q) ||
        b.creatorName?.toLowerCase().includes(q) ||
        b.clientPhone?.toLowerCase().includes(q)
      );
    });
  }, [bookings, bookingFilter, bookingSearch]);

  const updateBookingStatus = async (bookingId, status) => {
    try {
      const res = await fetch(apiUrl(`/api/bookings/${bookingId}`), {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${getToken()}`
        },
        body: JSON.stringify({ status })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not update booking.');
      setBookings((prev) =>
        prev.map((b) => (b._id === bookingId ? { ...b, ...data.booking } : b))
      );
      showToast(`Booking status updated to ${status}`);
      loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const buildReviewLink = (booking) =>
    `${window.location.origin}/review/${encodeURIComponent(booking.bookingRef)}?token=${encodeURIComponent(
      booking.reviewToken || ''
    )}`;

  const copyReviewLink = async (booking) => {
    try {
      await navigator.clipboard.writeText(buildReviewLink(booking));
      showToast(`Review link copied for ${booking.bookingRef}`);
    } catch {
      showToast('Could not copy automatically — open the WhatsApp button to send.');
    }
  };

  const buildWhatsAppReviewUrl = (booking) => {
    const cleanPhone = String(booking.clientPhone || '').replace(/[^\d]/g, '');
    const msg = `Hi ${booking.clientName}! Thank you for booking ${booking.creatorName} through SAHAN (${booking.bookingRef}). Could you leave a quick verified rating? ${buildReviewLink(booking)}`;
    return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(msg)}`;
  };

  const deleteReview = async (reviewId) => {
    try {
      const res = await fetch(apiUrl(`/api/reviews/${reviewId}`), {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${getToken()}` }
      });
      if (!res.ok) throw new Error('Could not delete review.');
      setReviewsList((prev) => prev.filter((r) => r._id !== reviewId));
      onCreatorsChanged?.();
      showToast('Review deleted & rating recalculated');
      loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const deleteBooking = async (bookingId) => {
    try {
      const res = await fetch(apiUrl(`/api/bookings/${bookingId}`), {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${getToken()}` }
      });
      if (!res.ok) throw new Error('Could not delete booking.');
      setBookings((prev) => prev.filter((b) => b._id !== bookingId));
      showToast('Booking deleted');
      loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleAddCreator = async (e) => {
    e.preventDefault();
    if (!newName.trim() || !newGear.trim() || creating) return;
    setCreating(true);
    setError('');
    try {
      const res = await fetch(apiUrl('/api/creators'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${getToken()}`
        },
        body: JSON.stringify({
          name: newName.trim(),
          roleEn: newRoleEn.trim() || 'Visual Creator',
          city: newCity,
          specialty: newSpecialty,
          rate: Number(newRate),
          gear: newGear.trim(),
          coverUrl: newCoverUrl.trim() || undefined,
          socials: {
            tiktok: newTiktok.trim(),
            youtube: newYoutube.trim(),
            instagram: newInstagram.trim(),
            portfolio: newPortfolio.trim()
          }
        })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not add creator.');
      setCreators((prev) => [...prev, data.creator]);
      setNewName('');
      setNewRoleEn('');
      setNewGear('');
      setNewCoverUrl('');
      setNewTiktok('');
      setNewYoutube('');
      setNewInstagram('');
      setNewPortfolio('');
      setNewRate('180');
      onCreatorsChanged?.();
      showToast(`Added ${data.creator.name} (starts Unverified)`);
      loadAll();
    } catch (err) {
      setError(err.message);
    } finally {
      setCreating(false);
    }
  };

  const patchCreator = async (creatorId, payload, message) => {
    try {
      const res = await fetch(apiUrl(`/api/creators/${creatorId}`), {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${getToken()}`
        },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not update creator.');
      setCreators((prev) => prev.map((c) => (c.id === creatorId ? data.creator : c)));
      onCreatorsChanged?.();
      if (message) showToast(message);
      loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const startEdit = (creator) => {
    setEditingId(creator.id);
    setEditDraft({
      name: creator.name,
      city: creator.city,
      specialty: creator.specialty,
      rate: String(creator.rate),
      gear: creator.gear,
      tiktok: creator.socials?.tiktok || '',
      youtube: creator.socials?.youtube || '',
      instagram: creator.socials?.instagram || '',
      portfolio: creator.socials?.portfolio || ''
    });
  };

  const saveEdit = async (creatorId) => {
    await patchCreator(
      creatorId,
      {
        name: editDraft.name.trim(),
        city: editDraft.city,
        specialty: editDraft.specialty,
        rate: Number(editDraft.rate),
        gear: editDraft.gear.trim(),
        socials: {
          tiktok: editDraft.tiktok.trim(),
          youtube: editDraft.youtube.trim(),
          instagram: editDraft.instagram.trim(),
          portfolio: editDraft.portfolio.trim()
        }
      },
      'Creator details saved'
    );
    setEditingId(null);
  };

  const deleteCreator = async (creatorId) => {
    try {
      const res = await fetch(apiUrl(`/api/creators/${creatorId}`), {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${getToken()}` }
      });
      if (!res.ok) throw new Error('Could not delete creator.');
      setCreators((prev) => prev.filter((c) => c.id !== creatorId));
      onCreatorsChanged?.();
      showToast('Creator removed');
      loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  if (authState === 'checking') {
    return (
      <div className="admin-auth-shell">
        <div className="admin-auth-main">
          <div className="admin-auth-card" style={{ textAlign: 'center' }}>
            <p className="creator-role">Verifying administrator credentials...</p>
          </div>
        </div>
      </div>
    );
  }

  if (authState === 'forbidden') {
    return (
      <div className="admin-auth-shell">
        <main className="admin-auth-main">
          <div className="admin-auth-card" style={{ textAlign: 'center' }}>
            <div className="admin-403-code">403</div>
            <h1>Access Denied</h1>
            <p className="admin-auth-sub">
              Your account ({adminUser?.email}) is signed in with role <strong>{adminUser?.role}</strong>, which does not have administrator permission to view this dashboard.
            </p>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'center', marginTop: 18 }}>
              <button type="button" className="btn btn-primary" onClick={() => onNavigate('/')}>
                Return to marketplace
              </button>
              <button type="button" className="btn btn-outline" onClick={handleLogout}>
                Sign out
              </button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="admin-console-shell">
      <header className="admin-console-header">
        <div className="container admin-console-header-inner">
          <div className="admin-console-brand">
            <a
              href="/"
              className="brand"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/');
              }}
            >
              <SahanMark size={28} />
              <span className="brand-word">SAHAN</span>
            </a>
            <span className="admin-console-pill">Admin Console</span>
          </div>

          <div className="admin-console-actions">
            <span className="admin-user-chip">{adminUser?.email}</span>
            <button
              type="button"
              className="theme-toggle-btn"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {theme === 'dark' ? '☀' : '☾'}
            </button>
            <button type="button" className="btn btn-outline btn-sm" onClick={() => onNavigate('/')}>
              View site
            </button>
            <button type="button" className="btn btn-primary btn-sm" onClick={handleLogout}>
              Sign out
            </button>
          </div>
        </div>
      </header>

      <main className="container admin-console-main">
        {toast && (
          <div className="admin-toast" role="status">
            {toast}
          </div>
        )}
        {error && (
          <div className="admin-error" role="alert" style={{ marginBottom: 18 }}>
            {error}
          </div>
        )}

        {/* KPI Row */}
        <section className="admin-kpi-grid" style={{ border: 'none', padding: 0, marginBottom: 28 }}>
          <div className="admin-kpi-card">
            <div className="admin-kpi-label">Total Bookings</div>
            <div className="admin-kpi-value">{stats?.totalBookings ?? bookings.length}</div>
          </div>
          <div className="admin-kpi-card">
            <div className="admin-kpi-label">Pending Confirmation</div>
            <div className="admin-kpi-value">{stats?.pendingBookings ?? 0}</div>
          </div>
          <div className="admin-kpi-card">
            <div className="admin-kpi-label">Verified Creators</div>
            <div className="admin-kpi-value">
              {stats?.verifiedCreators ?? 0} / {stats?.totalCreators ?? creators.length}
            </div>
          </div>
          <div className="admin-kpi-card">
            <div className="admin-kpi-label">Booking Pipeline</div>
            <div className="admin-kpi-value">${stats?.pipelineUsd ?? 0}</div>
          </div>
        </section>

        {/* Tabs */}
        <div className="admin-tabs" style={{ marginBottom: 20 }}>
          <button
            type="button"
            className={`filter-pill ${tab === 'bookings' ? 'active' : ''}`}
            onClick={() => setTab('bookings')}
          >
            Bookings ({bookings.length})
          </button>
          <button
            type="button"
            className={`filter-pill ${tab === 'creators' ? 'active' : ''}`}
            onClick={() => setTab('creators')}
          >
            Creators ({creators.length})
          </button>
          <button
            type="button"
            className={`filter-pill ${tab === 'reviews' ? 'active' : ''}`}
            onClick={() => setTab('reviews')}
          >
            Reviews ({reviewsList.length})
          </button>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            style={{ marginLeft: 'auto' }}
            onClick={loadAll}
          >
            Refresh DB
          </button>
        </div>

        {tab === 'bookings' ? (
          <div className="admin-panel-card">
            <div className="admin-toolbar">
              <div className="filter-pills">
                {['all', ...STATUS_OPTIONS].map((st) => (
                  <button
                    key={st}
                    type="button"
                    className={`filter-pill ${bookingFilter === st ? 'active' : ''}`}
                    onClick={() => setBookingFilter(st)}
                  >
                    {st}
                  </button>
                ))}
              </div>
              <input
                type="search"
                className="control-input"
                placeholder="Search SHN-code, client, or creator..."
                value={bookingSearch}
                onChange={(e) => setBookingSearch(e.target.value)}
              />
            </div>

            {filteredBookings.length === 0 ? (
              <p className="creator-role" style={{ padding: '24px 0' }}>
                No matching bookings found in MongoDB.
              </p>
            ) : (
              <div className="admin-list">
                {filteredBookings.map((b) => (
                  <div key={b._id} className="admin-row">
                    <div className="admin-row-main">
                      <div className="admin-row-title">
                        <strong>{b.bookingRef}</strong> · {b.creatorName}
                        <span className={`admin-status-badge status-${b.status}`}>{b.status}</span>
                      </div>
                      <div className="admin-row-meta">
                        {b.clientName} ({b.clientPhone}) · {b.shootDate} · {b.paymentMethod} ·{' '}
                        {b.whatsappSent ? 'WhatsApp sent ✓' : 'WhatsApp pending'}
                      </div>
                      {b.notes && <div className="admin-row-notes">{b.notes}</div>}
                    </div>
                      <div className="admin-row-actions">
                        {b.status === 'completed' && b.reviewToken && (
                          b.reviewed ? (
                            <span className="admin-status-badge status-confirmed" style={{ marginLeft: 0 }}>
                              Reviewed ★
                            </span>
                          ) : (
                            <>
                              <button
                                type="button"
                                className="btn btn-outline btn-sm"
                                onClick={() => copyReviewLink(b)}
                              >
                                Copy review link
                              </button>
                              <a
                                href={buildWhatsAppReviewUrl(b)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="btn btn-primary btn-sm"
                              >
                                Send on WhatsApp
                              </a>
                            </>
                          )
                        )}
                        <select
                        className="control-select"
                        value={b.status}
                        aria-label={`Status for ${b.bookingRef}`}
                        onChange={(e) => updateBookingStatus(b._id, e.target.value)}
                      >
                        {STATUS_OPTIONS.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={() => deleteBooking(b._id)}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : tab === 'reviews' ? (
          <div className="admin-panel-card">
            <h2 className="admin-subhead">Verified Client Reviews ({reviewsList.length})</h2>
            {reviewsList.length === 0 ? (
              <p className="creator-role" style={{ padding: '18px 0' }}>
                No verified reviews yet. Mark a booking as <strong>completed</strong> to generate a one-time review link for the client!
              </p>
            ) : (
              <div className="admin-list">
                {reviewsList.map((r) => (
                  <div key={r._id} className="admin-row">
                    <div className="admin-row-main">
                      <div className="admin-row-title">
                        <strong>{r.clientName}</strong> ·{' '}
                        <span className="modal-review-stars">
                          {'★'.repeat(r.rating)}
                          {'☆'.repeat(5 - r.rating)}
                        </span>{' '}
                        ({r.creator?.name || r.creatorSlug})
                      </div>
                      <div className="admin-row-meta">
                        Booking {r.bookingRef}
                      </div>
                      {r.comment && <div className="admin-row-notes">{r.comment}</div>}
                    </div>
                    <div className="admin-row-actions">
                      <button
                        type="button"
                        className="btn btn-outline btn-sm"
                        onClick={() => deleteReview(r._id)}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div className="admin-panel-card">
              <h2 className="admin-subhead">Add New Creator</h2>
              <form className="admin-add-form" onSubmit={handleAddCreator}>
                <input
                  className="form-control"
                  placeholder="Creator name"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                />
                <input
                  className="form-control"
                  placeholder="Role (e.g. Drone Pilot)"
                  value={newRoleEn}
                  onChange={(e) => setNewRoleEn(e.target.value)}
                />
                <select className="form-control" value={newCity} onChange={(e) => setNewCity(e.target.value)}>
                  {CITIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <select
                  className="form-control"
                  value={newSpecialty}
                  onChange={(e) => setNewSpecialty(e.target.value)}
                >
                  {SPECIALTIES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
                <input
                  className="form-control"
                  type="number"
                  min="1"
                  placeholder="Rate USD"
                  required
                  value={newRate}
                  onChange={(e) => setNewRate(e.target.value)}
                />
                <input
                  className="form-control"
                  placeholder="Primary gear (e.g. Sony FX3)"
                  required
                  value={newGear}
                  onChange={(e) => setNewGear(e.target.value)}
                />
                <input
                  className="form-control"
                  placeholder="Cover image URL (optional)"
                  value={newCoverUrl}
                  onChange={(e) => setNewCoverUrl(e.target.value)}
                />
                <input
                  className="form-control"
                  type="url"
                  placeholder="TikTok URL (optional)"
                  value={newTiktok}
                  onChange={(e) => setNewTiktok(e.target.value)}
                />
                <input
                  className="form-control"
                  type="url"
                  placeholder="YouTube URL (optional)"
                  value={newYoutube}
                  onChange={(e) => setNewYoutube(e.target.value)}
                />
                <input
                  className="form-control"
                  type="url"
                  placeholder="Instagram URL (optional)"
                  value={newInstagram}
                  onChange={(e) => setNewInstagram(e.target.value)}
                />
                <input
                  className="form-control"
                  type="url"
                  placeholder="Portfolio website URL (optional)"
                  value={newPortfolio}
                  onChange={(e) => setNewPortfolio(e.target.value)}
                />
                <button type="submit" className="btn btn-primary btn-sm" disabled={creating}>
                  {creating ? 'Adding...' : '+ Add creator'}
                </button>
              </form>
            </div>

            <div className="admin-panel-card">
              <h2 className="admin-subhead">Manage Creators ({creators.length})</h2>
              <div className="admin-list">
                {creators.map((c) => {
                  const isEditing = editingId === c.id;
                  return (
                    <div key={c.id} className="admin-row">
                      {isEditing ? (
                        <div className="admin-edit-grid">
                          <input
                            className="form-control"
                            value={editDraft.name}
                            onChange={(e) => setEditDraft((d) => ({ ...d, name: e.target.value }))}
                          />
                          <select
                            className="form-control"
                            value={editDraft.city}
                            onChange={(e) => setEditDraft((d) => ({ ...d, city: e.target.value }))}
                          >
                            {CITIES.map((city) => (
                              <option key={city} value={city}>
                                {city}
                              </option>
                            ))}
                          </select>
                          <select
                            className="form-control"
                            value={editDraft.specialty}
                            onChange={(e) => setEditDraft((d) => ({ ...d, specialty: e.target.value }))}
                          >
                            {SPECIALTIES.map((sp) => (
                              <option key={sp} value={sp}>
                                {sp}
                              </option>
                            ))}
                          </select>
                          <input
                            className="form-control"
                            type="number"
                            min="1"
                            value={editDraft.rate}
                            onChange={(e) => setEditDraft((d) => ({ ...d, rate: e.target.value }))}
                          />
                          <input
                            className="form-control"
                            value={editDraft.gear}
                            onChange={(e) => setEditDraft((d) => ({ ...d, gear: e.target.value }))}
                          />
                          <input
                            className="form-control"
                            type="url"
                            placeholder="TikTok URL"
                            value={editDraft.tiktok}
                            onChange={(e) => setEditDraft((d) => ({ ...d, tiktok: e.target.value }))}
                          />
                          <input
                            className="form-control"
                            type="url"
                            placeholder="YouTube URL"
                            value={editDraft.youtube}
                            onChange={(e) => setEditDraft((d) => ({ ...d, youtube: e.target.value }))}
                          />
                          <input
                            className="form-control"
                            type="url"
                            placeholder="Instagram URL"
                            value={editDraft.instagram}
                            onChange={(e) => setEditDraft((d) => ({ ...d, instagram: e.target.value }))}
                          />
                          <input
                            className="form-control"
                            type="url"
                            placeholder="Portfolio URL"
                            value={editDraft.portfolio}
                            onChange={(e) => setEditDraft((d) => ({ ...d, portfolio: e.target.value }))}
                          />
                          <div style={{ display: 'flex', gap: 8 }}>
                            <button type="button" className="btn btn-primary btn-sm" onClick={() => saveEdit(c.id)}>
                              Save
                            </button>
                            <button type="button" className="btn btn-outline btn-sm" onClick={() => setEditingId(null)}>
                              Cancel
                            </button>
                          </div>
                        </div>
                      ) : (
                        <>
                          <div className="admin-row-main">
                            <div className="admin-row-title">
                              <strong>{c.name}</strong> · ${c.rate}
                            </div>
                            <div className="admin-row-meta">
                              {c.city} · {c.specialty} · {c.gear}
                            </div>
                          </div>
                          <div className="admin-row-actions">
                            <button
                              type="button"
                              className={`filter-pill ${c.verified ? 'active' : ''}`}
                              onClick={() =>
                                patchCreator(
                                  c.id,
                                  { verified: !c.verified },
                                  `${c.name} marked as ${!c.verified ? 'Verified' : 'Unverified'}`
                                )
                              }
                            >
                              {c.verified ? 'Verified ✓' : 'Unverified'}
                            </button>
                            <button
                              type="button"
                              className={`filter-pill ${c.availableThisWeek ? 'active' : ''}`}
                              onClick={() =>
                                patchCreator(
                                  c.id,
                                  { availableThisWeek: !c.availableThisWeek },
                                  `${c.name} marked as ${!c.availableThisWeek ? 'Available' : 'Booked'}`
                                )
                              }
                            >
                              {c.availableThisWeek ? 'Available' : 'Booked'}
                            </button>
                            <button type="button" className="btn btn-outline btn-sm" onClick={() => startEdit(c)}>
                              Edit
                            </button>
                            <button
                              type="button"
                              className="btn btn-outline btn-sm"
                              onClick={() => deleteCreator(c.id)}
                            >
                              Delete
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
