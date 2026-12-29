import { useEffect, useRef, useState } from 'react';
import { copy } from '../data/sahanData';
import { apiUrl } from '../lib/api';
import { getCreatorLoveCount, VerifiedBadge } from './CreatorCard';

const specialtyLabels = {
  en: {
    photography: 'Photography',
    videography: 'Videography',
    drone: 'Drone & Aerial',
    events: 'Events & Weddings'
  },
  so: {
    photography: 'Sawirqaadis',
    videography: 'Muuqaal & Filim',
    drone: 'Drone & Hawada',
    events: 'Aroos & Shirar'
  }
};

export function CreatorModal({ creator, lang, onClose, isLiked = false, onToggleLike }) {
  const [step, setStep] = useState('view'); // 'view' | 'book'
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [date, setDate] = useState('');
  const [payment, setPayment] = useState('Zaad');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [bookingId, setBookingId] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [depositMethod, setDepositMethod] = useState('Zaad');
  const [copiedDeposit, setCopiedDeposit] = useState(false);
  const [clientReviews, setClientReviews] = useState([]);
  const [videoFailed, setVideoFailed] = useState(false);
  const [posterFailed, setPosterFailed] = useState(false);
  const [slideIndex, setSlideIndex] = useState(0);
  const closeBtnRef = useRef(null);
  const FALLBACK_COVER = '/assets/hero-camera/frame_00.webp';
  const DEFAULT_VIDEO_URL = 'https://assets.mixkit.co/videos/41145/41145-720.mp4';
  const DEPOSIT_NUMBERS = {
    Zaad: '636249555',
    eDahab: '656249555'
  };
  const activeDepositNumber = DEPOSIT_NUMBERS[depositMethod] || DEPOSIT_NUMBERS.Zaad;

  const t = copy[lang];
  const todayIso = new Date().toISOString().split('T')[0];

  useEffect(() => {
    setStep('view');
    setSubmitted(false);
    setSubmitting(false);
    setSubmitError('');
    setBookingId('');
    setDepositMethod('Zaad');
    setCopiedDeposit(false);
    setName('');
    setPhone('');
    setDate('');
    setPayment('Zaad');
    setNotes('');
    setClientReviews([]);
    setVideoFailed(false);
    setPosterFailed(false);
    setSlideIndex(0);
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

  const specLabel = specialtyLabels[lang]?.[creator.specialty] || creator.specialty;
  const videoSrc = creator.videoUrl || DEFAULT_VIDEO_URL;
  const isVideoItem = (url) =>
    typeof url === 'string' &&
    (/\.(mp4|webm|mov)(\?|$)/i.test(url) || url.startsWith('data:video/'));

  const getYouTubeEmbedUrl = (url) => {
    if (typeof url !== 'string') return '';
    const m = url.match(
      /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/
    );
    return m ? `https://www.youtube.com/embed/${m[1]}?rel=0` : '';
  };

  const getSlideType = (url) => {
    if (getYouTubeEmbedUrl(url)) return 'youtube';
    if (isVideoItem(url)) return 'video';
    return 'image';
  };

  const mediaSlides = (() => {
    const raw = [];
    if (creator.videoUrl) {
      raw.push({
        url: creator.videoUrl,
        type: getYouTubeEmbedUrl(creator.videoUrl) ? 'youtube' : 'video'
      });
    }
    if (Array.isArray(creator.gallery)) {
      for (const item of creator.gallery) {
        if (typeof item === 'string' && item.trim()) {
          raw.push({ url: item.trim(), type: getSlideType(item.trim()) });
        }
      }
    }
    if (creator.coverUrl) raw.push({ url: creator.coverUrl, type: 'image' });
    if (raw.length === 0) raw.push({ url: videoSrc, type: getSlideType(videoSrc) });

    const seen = new Set();
    const deduped = [];
    for (const entry of raw) {
      if (!seen.has(entry.url)) {
        seen.add(entry.url);
        deduped.push(entry);
      }
    }
    return deduped;
  })();

  const safeSlideIndex = slideIndex < mediaSlides.length ? slideIndex : 0;
  const currentSlide = mediaSlides[safeSlideIndex];
  const hasMultipleSlides = mediaSlides.length > 1;
  const goPrevSlide = () => {
    setVideoFailed(false);
    setSlideIndex((prev) => (prev - 1 + mediaSlides.length) % mediaSlides.length);
  };
  const goNextSlide = () => {
    setVideoFailed(false);
    setSlideIndex((prev) => (prev + 1) % mediaSlides.length);
  };
  const handleSlug = String(creator.id || creator.name || 'sahan')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '');
  const socialLinks = [
    {
      key: 'instagram',
      label: 'Instagram',
      url: creator.socials?.instagram || `https://instagram.com/${handleSlug}`
    },
    {
      key: 'tiktok',
      label: 'TikTok',
      url: creator.socials?.tiktok || `https://tiktok.com/@${handleSlug}`
    },
    {
      key: 'youtube',
      label: 'YouTube',
      url: creator.socials?.youtube || `https://youtube.com/@${handleSlug}`
    },
    {
      key: 'facebook',
      label: 'Facebook',
      url: creator.socials?.facebook || `https://facebook.com/${handleSlug}`
    }
  ];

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
      setDepositMethod(payment === 'eDahab' ? 'eDahab' : 'Zaad');
      setCopiedDeposit(false);
      setSubmitted(true);
    } catch (err) {
      setSubmitError(err.message || 'Could not submit booking.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyDeposit = async () => {
    try {
      await navigator.clipboard?.writeText(activeDepositNumber);
      setCopiedDeposit(true);
      setTimeout(() => setCopiedDeposit(false), 2200);
    } catch {
      // ignore clipboard restrictions
    }
  };

  if (submitted) {
    return (
      <div
        className="booking-success-overlay"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="bookingSuccessTitle"
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
      >
        <div className="booking-success-card">
          <div className="booking-success-icon" aria-hidden="true">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </div>

          <h3 id="bookingSuccessTitle" className="booking-success-title">
            {lang === 'so' ? 'Mahadsanid!' : 'Mahadsanid! · Thank you'}
          </h3>

          <p className="booking-success-msg">
            Si ugu dhakhsaha badan ayaan kugu soo jawaabaynaa, ee carbuun ku bixi lambarka hoose:
          </p>
          {lang === 'en' && (
            <p className="booking-success-msg-en">
              We will reply as soon as possible. Please send your deposit to the number below:
            </p>
          )}

          <div className="booking-method-switch" role="tablist" aria-label="Deposit payment method">
            {['Zaad', 'eDahab'].map((method) => (
              <button
                key={method}
                type="button"
                role="tab"
                aria-selected={depositMethod === method}
                className={`booking-method-btn ${depositMethod === method ? 'is-active' : ''}`}
                onClick={() => {
                  setDepositMethod(method);
                  setCopiedDeposit(false);
                }}
              >
                {method}
              </button>
            ))}
          </div>

          <div className="booking-deposit-box">
            <div className="booking-deposit-meta">
              <span className="booking-deposit-label">{depositMethod}</span>
              <strong className="booking-deposit-number">
                <em className="sahan-num-prefix">63/65</em>6249555
              </strong>
              <span className="booking-deposit-sub">
                {lang === 'so' ? 'Nuqulka tooska ah' : 'Direct copy'}: {activeDepositNumber}
              </span>
            </div>
            <button
              type="button"
              className={`booking-copy-btn ${copiedDeposit ? 'is-copied' : ''}`}
              onClick={handleCopyDeposit}
            >
              {copiedDeposit
                ? lang === 'so'
                  ? 'La koobiyay ✓'
                  : 'Copied ✓'
                : lang === 'so'
                  ? 'Koobi'
                  : 'Copy'}
            </button>
          </div>

          <div className="booking-support-line">
            <span>{lang === 'so' ? 'La xiriir:' : 'Support:'}</span>{' '}
            <a href="tel:+252637747744" className="sahan-num-fmt">
              <em className="sahan-num-prefix">63/65</em>7747744
            </a>
          </div>

          <div className="booking-success-meta">
            {bookingId ? <span>{bookingId}</span> : null}
            <span>{creator.name}</span>
            <span>{date}</span>
            <span>{depositMethod}</span>
          </div>

          <div className="booking-success-actions">
            <button
              ref={closeBtnRef}
              type="button"
              className="btn btn-primary booking-success-close"
              onClick={onClose}
            >
              {lang === 'so' ? 'Close · Xir' : 'Close'}
            </button>
          </div>
        </div>
      </div>
    );
  }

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
      <div className={`modal-panel ${step === 'book' ? 'is-compact' : ''}`}>
        <div className="modal-header">
          <div className="modal-header-id">
            <h3 id="modalCreatorTitle" className="creator-name">
              <span>{creator.name}</span>
              {creator.verified && (
                <VerifiedBadge
                  size={18}
                  label={lang === 'so' ? 'Sahan ayaa hubiyay' : 'Verified by Sahan'}
                />
              )}
            </h3>
            <p className="creator-role">
              {creator.role[lang]} · {creator.city}
            </p>
          </div>

          <div className="modal-header-actions">
            {onToggleLike && (
              <button
                type="button"
                className={`modal-love-btn ${isLiked ? 'is-liked' : ''}`}
                onClick={() => onToggleLike(creator.id)}
                aria-pressed={isLiked}
                title={
                  isLiked
                    ? lang === 'so'
                      ? 'Waad jeclaatay'
                      : 'Saved'
                    : lang === 'so'
                      ? 'Jeclo / Kaydi'
                      : 'Save creator'
                }
                aria-label={
                  isLiked
                    ? lang === 'so'
                      ? 'Ka saar kuwa la jeclaaday'
                      : 'Remove from saved'
                    : lang === 'so'
                      ? 'Ku dar kuwa la jeclaaday'
                      : 'Save creator'
                }
              >
                <svg
                  width="17"
                  height="17"
                  viewBox="0 0 24 24"
                  fill={isLiked ? 'currentColor' : 'none'}
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                </svg>
              </button>
            )}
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
        </div>

        {/* Two-Step Progress Indicator */}
        <div className="modal-steps" role="tablist" aria-label="Booking steps">
          <button
            type="button"
            role="tab"
            aria-selected={step === 'view'}
            className={`modal-step-btn ${step === 'view' ? 'is-active' : 'is-done'}`}
            onClick={() => setStep('view')}
          >
            <span className="modal-step-num">{step === 'book' ? '✓' : '1'}</span>
            <span>{lang === 'so' ? 'Eeg & Akhri' : 'View & Read'}</span>
          </button>
          <span className="modal-step-line" aria-hidden="true" />
          <button
            type="button"
            role="tab"
            aria-selected={step === 'book'}
            className={`modal-step-btn ${step === 'book' ? 'is-active' : ''}`}
            onClick={() => setStep('book')}
          >
            <span className="modal-step-num">2</span>
            <span>{lang === 'so' ? 'Ballanso' : 'Book Shoot'}</span>
          </button>
        </div>

        {step === 'view' ? (
          <>
            <div className="modal-content">
              <div className="modal-portfolio-carousel">
                <div className="modal-preview-frame modal-video-frame">
                  {currentSlide.type === 'youtube' ? (
                    <iframe
                      key={currentSlide.url}
                      className="modal-preview-video"
                      src={getYouTubeEmbedUrl(currentSlide.url)}
                      title={`${creator.name} showreel`}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      style={{ width: '100%', height: '100%', border: 'none' }}
                    />
                  ) : currentSlide.type === 'video' && !videoFailed ? (
                    <video
                      key={currentSlide.url}
                      className="modal-preview-video"
                      src={currentSlide.url}
                      poster={posterFailed || !creator.coverUrl ? FALLBACK_COVER : creator.coverUrl}
                      controls
                      playsInline
                      preload="metadata"
                      onError={() => setVideoFailed(true)}
                    >
                      Your browser does not support video playback.
                    </video>
                  ) : (
                    <img
                      key={currentSlide.url}
                      className="modal-preview-video"
                      src={
                        currentSlide.type === 'video'
                          ? posterFailed || !creator.coverUrl
                            ? FALLBACK_COVER
                            : creator.coverUrl
                          : currentSlide.url
                      }
                      alt={`${creator.name} portfolio ${safeSlideIndex + 1}`}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = FALLBACK_COVER;
                        setPosterFailed(true);
                      }}
                    />
                  )}

                  <span className="video-reel-badge" aria-hidden="true">
                    <span className="video-reel-dot" />
                    {currentSlide.type === 'video' && !videoFailed
                      ? lang === 'so'
                        ? 'Muuqaalka Shaqada'
                        : 'Showreel Video'
                      : lang === 'so'
                        ? 'Sawirka Shaqada'
                        : 'Portfolio Photo'}
                  </span>

                  {hasMultipleSlides && (
                    <>
                      <button
                        type="button"
                        className="portfolio-nav-btn is-prev"
                        onClick={goPrevSlide}
                        aria-label="Previous portfolio item"
                      >
                        ‹
                      </button>
                      <button
                        type="button"
                        className="portfolio-nav-btn is-next"
                        onClick={goNextSlide}
                        aria-label="Next portfolio item"
                      >
                        ›
                      </button>
                      <span className="portfolio-counter-pill">
                        {safeSlideIndex + 1} / {mediaSlides.length}
                      </span>
                    </>
                  )}
                </div>

                {hasMultipleSlides && (
                  <div className="portfolio-thumb-strip" role="tablist" aria-label="Portfolio items">
                    {mediaSlides.map((slide, idx) => (
                      <button
                        key={`${idx}-${slide.url.slice(0, 20)}`}
                        type="button"
                        role="tab"
                        aria-selected={idx === safeSlideIndex}
                        className={`portfolio-thumb-btn ${idx === safeSlideIndex ? 'is-active' : ''}`}
                        onClick={() => {
                          setVideoFailed(false);
                          setSlideIndex(idx);
                        }}
                      >
                        {slide.type === 'video' || slide.type === 'youtube' ? (
                          <>
                            <img
                              src={posterFailed || !creator.coverUrl ? FALLBACK_COVER : creator.coverUrl}
                              alt={`Video ${idx + 1}`}
                            />
                            <span className="portfolio-thumb-play" aria-hidden="true">▶</span>
                          </>
                        ) : (
                          <img
                            src={slide.url}
                            alt={`Slide ${idx + 1}`}
                            onError={(e) => {
                              e.currentTarget.onerror = null;
                              e.currentTarget.src = FALLBACK_COVER;
                            }}
                          />
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Quick Info Grid */}
              <div className="creator-info-grid">
                <div className="creator-info-cell">
                  <span className="creator-info-label">{lang === 'so' ? 'Qiimaha' : 'Rate'}</span>
                  <strong className="creator-info-value">
                    ${creator.rate} <small>{creator.rateUnit[lang]}</small>
                  </strong>
                </div>
                <div className="creator-info-cell">
                  <span className="creator-info-label">{lang === 'so' ? 'Qiimeynta' : 'Rating'}</span>
                  <strong className="creator-info-value">
                    <span className="star-icon" aria-hidden="true">★</span> {creator.rating}{' '}
                    <small>({creator.reviews})</small>
                  </strong>
                </div>
                <div className="creator-info-cell">
                  <span className="creator-info-label">{lang === 'so' ? 'Qaybta' : 'Specialty'}</span>
                  <strong className="creator-info-value">{specLabel}</strong>
                </div>
                <div className="creator-info-cell">
                  <span className="creator-info-label">{lang === 'so' ? 'Xaaladda' : 'Status'}</span>
                  <strong className={`creator-info-value ${creator.availableThisWeek ? 'text-ready' : ''}`}>
                    {creator.availableThisWeek ? t.available_badge : t.booked_badge}
                  </strong>
                </div>
              </div>

              <div className="creator-about-block">
                <h4 className="modal-section-heading">
                  {lang === 'so' ? 'Ku saabsan xirfadlahan' : 'About this creator'}
                </h4>
                <p className="creator-bio">{creator.bio[lang]}</p>
                <div className="creator-detail-chips">
                  <span className="meta-tag">
                    {t.modal_gear}: <strong>{creator.gear}</strong>
                  </span>
                  <span className="meta-tag">{creator.hudSpec || '4K CINEMA'}</span>
                  <span className="meta-tag">{creator.city}</span>
                  {creator.verified && (
                    <span className="meta-tag is-verified-blue">
                      <VerifiedBadge size={13} label="Verified" />
                      {lang === 'so' ? 'La hubiyay' : 'Verified Pro'}
                    </span>
                  )}
                </div>

                <div className="creator-socials-block">
                  <span className="creator-socials-label">
                    {lang === 'so' ? 'Baraha Bulshada' : 'Social Media'}
                  </span>
                  <div className="creator-socials-row">
                    {socialLinks.map((social) => (
                      <a
                        key={social.key}
                        href={social.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`social-link-btn is-${social.key}`}
                        aria-label={`${creator.name} on ${social.label}`}
                      >
                        {social.key === 'instagram' && (
                          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                            <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                            <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                          </svg>
                        )}
                        {social.key === 'tiktok' && (
                          <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                            <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64c.29 0 .58.04.86.12V9.4a6.33 6.33 0 0 0-.86-.06A6.34 6.34 0 0 0 3.14 15.7 6.34 6.34 0 0 0 15.8 15.7V8.76a8.27 8.27 0 0 0 4.79 1.52V6.84a4.86 4.86 0 0 1-1-.15z" />
                          </svg>
                        )}
                        {social.key === 'youtube' && (
                          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z" />
                            <polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02" fill="currentColor" stroke="none" />
                          </svg>
                        )}
                        {social.key === 'facebook' && (
                          <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                            <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
                          </svg>
                        )}
                        <span>{social.label}</span>
                      </a>
                    ))}
                  </div>
                </div>
              </div>

              <div className="modal-reviews-section">
                <div className="modal-reviews-title">
                  {lang === 'so' ? 'Qiimeynta Macaamiisha' : 'Verified Client Reviews'} ({clientReviews.length})
                </div>
                {clientReviews.length > 0 ? (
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
                ) : (
                  <p className="modal-reviews-empty">
                    {lang === 'so'
                      ? 'Weli faallooyin toos ah looma soo dirin. Noqo macmiilka ugu horreeya ee qiimeeya kadib duubista.'
                      : 'No verified reviews submitted yet. Be the first client to review after your shoot.'}
                  </p>
                )}
              </div>
            </div>

            {/* Step 1 Sticky Footer */}
            <div className="modal-action-bar">
              <div className="modal-price-summary">
                <span className="modal-price-big">${creator.rate}</span>
                <span className="modal-price-unit">{creator.rateUnit[lang]}</span>
              </div>
              <div className="modal-action-right">
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => setStep('book')}
                >
                  {lang === 'so' ? 'Xiga: Ballanso' : 'Next: Book shoot'}
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="modal-content modal-content-compact">
            {/* Compact selected-creator recap */}
            <div className="booking-mini-card">
              <img src={creator.coverUrl} alt={creator.name} className="booking-mini-thumb" />
              <div className="booking-mini-info">
                <div className="booking-mini-name">
                  <span>{creator.name}</span>
                  {creator.verified && <VerifiedBadge size={14} label="Verified" />}
                </div>
                <div className="booking-mini-meta">
                  {creator.city} · {specLabel}
                </div>
              </div>
              <div className="booking-mini-price">
                <strong>${creator.rate}</strong>
                <span>{creator.rateUnit[lang]}</span>
              </div>
            </div>

            <form className="booking-form booking-form-compact" onSubmit={handleSubmit}>
                <div className="form-field">
                  <label className="form-label" htmlFor="booking-name">
                    {t.form_name}
                  </label>
                  <input
                    id="booking-name"
                    className="form-control form-control-sm"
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
                    className="form-control form-control-sm"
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
                    className="form-control form-control-sm"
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
                    className="form-control form-control-sm"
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
                    className="form-control form-control-sm"
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Masalaha, Hargeisa — 4 hours evening event"
                  />
                </div>

                {submitError && (
                  <div className="form-field full">
                    <p className="booking-error-text">{submitError}</p>
                  </div>
                )}

                <div className="form-field full booking-step-actions">
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    onClick={() => setStep('view')}
                    disabled={submitting}
                  >
                    ← {lang === 'so' ? 'Dib u noqo' : 'Back'}
                  </button>
                  <button type="submit" className="btn btn-primary btn-sm" disabled={submitting}>
                    {submitting ? (lang === 'so' ? 'Diraya...' : 'Sending...') : t.form_submit}
                  </button>
                </div>
              </form>
          </div>
        )}
      </div>
    </div>
  );
}
