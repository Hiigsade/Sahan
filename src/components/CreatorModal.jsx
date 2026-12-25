import { useEffect, useRef, useState } from 'react';
import { copy } from '../data/sahanData';
import { apiUrl } from '../lib/api';
import { SocialLinks } from './SocialLinks';

export function CreatorModal({ creator, lang, onClose }) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [date, setDate] = useState('');
  const [payment, setPayment] = useState('Zaad');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [bookingId, setBookingId] = useState('');
  const [waWarning, setWaWarning] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [activePhotoIdx, setActivePhotoIdx] = useState(0);
  const [clientReviews, setClientReviews] = useState([]);
  const closeBtnRef = useRef(null);

  const t = copy[lang];
  const todayIso = new Date().toISOString().split('T')[0];

  useEffect(() => {
    setSubmitted(false);
    setSubmitting(false);
    setSubmitError('');
    setBookingId('');
    setWaWarning('');
    setName('');
    setPhone('');
    setDate('');
    setNotes('');
    setActivePhotoIdx(0);
    setClientReviews([]);
    if (!creator) return;
    let cancelled = false;
    fetch(apiUrl(`/api/creators/${encodeURIComponent(creator.id)}/reviews`))
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && Array.isArray(data?.reviews)) {
          setClientReviews(data.reviews);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [creator]);

  useEffect(() => {
    if (!creator) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeBtnRef.current?.focus();

    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [creator, onClose]);

  if (!creator) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !date || submitting) return;

    setSubmitting(true);
    setSubmitError('');

    try {
      const res = await fetch(apiUrl('/api/bookings'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          creatorId: creator.id,
          name: name.trim(),
          phone: phone.trim(),
          date,
          payment,
          notes: notes.trim()
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not submit booking.');
      }

      setBookingId(data.bookingId || '');
      if (data.whatsappSent === false && data.whatsappError) {
        setWaWarning(data.whatsappError);
      }
      setSubmitted(true);
    } catch (err) {
      setSubmitError(err.message || 'Could not submit booking.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modalCreatorTitle"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-panel">
        <div className="modal-header">
          <div>
            <h3 id="modalCreatorTitle" className="creator-name">
              {creator.name}
            </h3>
            <p className="creator-role">
              {creator.role[lang]} · {creator.city}
            </p>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            className="modal-close"
            onClick={onClose}
            aria-label="Close modal"
          >
            ✕
          </button>
        </div>

        <div className="modal-content">
          <div className="modal-preview-frame">
            <img
              src={creator.gallery[activePhotoIdx]}
              alt={`${creator.name} portfolio sample ${activePhotoIdx + 1}`}
            />
            <span className="frame-counter" aria-hidden="true">
              0{activePhotoIdx + 1} / 0{creator.gallery.length}
            </span>
          </div>

          <div className="portfolio-strip">
            {creator.gallery.map((imgUrl, idx) => (
              <button
                key={imgUrl}
                type="button"
                className={`portfolio-thumb ${activePhotoIdx === idx ? 'active' : ''}`}
                aria-label={`View portfolio image ${idx + 1}`}
                onClick={() => setActivePhotoIdx(idx)}
              >
                <img
                  src={imgUrl}
                  alt={`${creator.name} thumbnail ${idx + 1}`}
                  loading="lazy"
                />
              </button>
            ))}
          </div>

          <p className="creator-bio">{creator.bio[lang]}</p>

          <div className="creator-meta-row">
            <span className="meta-tag">
              {t.modal_gear}: {creator.gear}
            </span>
            <span className="meta-tag">
              ★ {creator.rating} ({creator.reviews})
            </span>
            <span className="meta-tag available">
              ${creator.rate} {creator.rateUnit[lang]}
            </span>
          </div>

          <SocialLinks socials={creator.socials} creatorName={creator.name} size="md" />

          {clientReviews.length > 0 && (
            <div className="modal-reviews-section">
              <div className="modal-reviews-title">
                {lang === 'en' ? 'Verified Client Reviews' : 'Qiimeynta Macaamiisha'} ({clientReviews.length})
              </div>
              <div className="modal-reviews-list">
                {clientReviews.slice(0, 4).map((rev) => (
                  <div key={rev._id} className="modal-review-item">
                    <div className="modal-review-head">
                      <strong>{rev.clientName}</strong>
                      <span className="modal-review-stars" aria-label={`${rev.rating} out of 5 stars`}>
                        {'★'.repeat(rev.rating)}
                        {'☆'.repeat(5 - rev.rating)}
                      </span>
                    </div>
                    {rev.comment && <p className="modal-review-comment">{rev.comment}</p>}
                  </div>
                ))}
              </div>
            </div>
          )}

          {submitted ? (
            <div className="booking-confirmed" role="status">
              <h4>
                {t.confirm_title} {bookingId ? `(${bookingId})` : ''}
              </h4>
              <p>
                {t.confirm_desc} ({creator.name} · {date} · {payment})
              </p>
              {waWarning && (
                <p style={{ marginTop: '8px', color: '#b45309', fontSize: '0.85rem', fontWeight: 600 }}>
                  WhatsApp alert not delivered: {waWarning}
                </p>
              )}
            </div>
          ) : (
            <form className="booking-form" onSubmit={handleSubmit}>
              <div className="form-field full">
                <h4>{t.modal_book_title}</h4>
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="booking-name">
                  {t.form_name}
                </label>
                <input
                  id="booking-name"
                  className="form-control"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Axmed Maxamed"
                />
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="booking-phone">
                  {t.form_phone}
                </label>
                <input
                  id="booking-phone"
                  className="form-control"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+252 63 ..."
                />
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="booking-date">
                  {t.form_date}
                </label>
                <input
                  id="booking-date"
                  className="form-control"
                  type="date"
                  min={todayIso}
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                />
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="booking-payment">
                  {t.form_payment}
                </label>
                <select
                  id="booking-payment"
                  className="form-control"
                  value={payment}
                  onChange={(e) => setPayment(e.target.value)}
                >
                  <option value="Zaad">Zaad</option>
                  <option value="eDahab">eDahab</option>
                  <option value="Bank / Invoice">Bank / Invoice</option>
                </select>
              </div>

              <div className="form-field full">
                <label className="form-label" htmlFor="booking-notes">
                  {t.form_notes}
                </label>
                <textarea
                  id="booking-notes"
                  className="form-control"
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Masalaha, Hargeisa — 4 hours evening event"
                />
              </div>

              {submitError && (
                <div className="form-field full">
                  <p style={{ color: '#dc2626', fontSize: '0.88rem', fontWeight: 600 }}>
                    {submitError}
                  </p>
                </div>
              )}

              <div className="form-field full">
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? (lang === 'so' ? 'Diraya...' : 'Sending...') : t.form_submit}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
