import { useRef, useState } from "react";
import { copy } from "../data/sahanData";

// Default image used when a creator's cover image fails to load.
const FALLBACK_COVER = "/assets/hero-camera/frame_00.webp";

// Translates creator specialties into English and Somali.
const specialtyLabels = {
  en: {
    photography: "Photography",
    videography: "Videography",
    drone: "Drone & Aerial",
    events: "Events & Weddings",
  },
  so: {
    photography: "Sawirqaadis",
    videography: "Muuqaal & Filim",
    drone: "Drone & Hawada",
    events: "Aroos & Shirar",
  },
};

// Displays the verification badge for approved creators.
export function VerifiedBadge({ size = 18, label = "Verified by Sahan" }) {
  return (
    <span className="verified-check-badge" title={label} aria-label={label}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <path
          d="M12 2L14.9 4.2L18.5 3.9L19.6 7.4L22.6 9.5L21.5 13L22.6 16.5L19.6 18.6L18.5 22.1L14.9 21.8L12 24L9.1 21.8L5.5 22.1L4.4 18.6L1.4 16.5L2.5 13L1.4 9.5L4.4 7.4L5.5 3.9L9.1 4.2L12 2Z"
          fill="#1D9BF0"
        />
        <path
          d="M8.5 12.6L10.9 15L15.8 9.6"
          stroke="#FFFFFF"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

// Calculates the creator's likes count, including the current user's like.
export function getCreatorLoveCount(creator, isLiked = false) {
  const base =
    typeof creator?.likes === "number" && Number.isFinite(creator.likes)
      ? creator.likes
      : (Number(creator?.reviews) || 0) * 3 + 12;
  return base + (isLiked ? 1 : 0);
}

// Displays creator information, portfolio preview, availability, and actions.
export function CreatorCard({
  creator,
  lang,
  index,
  onSelect,
  isLiked = false,
  onToggleLike,
}) {
  const cardRef = useRef(null);
  const [imgSrc, setImgSrc] = useState(creator.coverUrl || FALLBACK_COVER);
  const t = copy[lang];
  const specLabel =
    specialtyLabels[lang]?.[creator.specialty] || creator.specialty;
  const loveCount = getCreatorLoveCount(creator, isLiked);

  // Applies a subtle 3D tilt and spotlight effect when the mouse moves.
  const handleMouseMove = (e) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const rx = (y / rect.height - 0.5) * -5;
    const ry = (x / rect.width - 0.5) * 5;

    el.style.setProperty("--mx", `${x}px`);
    el.style.setProperty("--my", `${y}px`);
    el.style.setProperty("--rx", `${rx.toFixed(2)}deg`);
    el.style.setProperty("--ry", `${ry.toFixed(2)}deg`);
  };

  // Resets the card's 3D rotation when the mouse leaves.
  const handleMouseLeave = () => {
    const el = cardRef.current;
    if (!el) return;
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
  };

  // Prevents card selection when the like button is clicked.
  const handleLikeClick = (e) => {
    e.stopPropagation();
    if (onToggleLike) onToggleLike(creator.id);
  };

  return (
    <article
      ref={cardRef}
      className="creator-card reveal-card"
      style={{ "--stagger": `${index * 60}ms` }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      <div className="creator-spotlight" aria-hidden="true" />
      <div>
        <div
          className="creator-cover-wrap"
          role="button"
          tabIndex={0}
          aria-label={`${creator.name} — ${t.view_portfolio}`}
          onClick={() => onSelect(creator)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              onSelect(creator);
            }
          }}
        >
          <img
            className="creator-cover"
            src={imgSrc}
            alt={creator.name}
            loading="lazy"
            onError={() => {
              if (imgSrc !== FALLBACK_COVER) setImgSrc(FALLBACK_COVER);
            }}
          />
          <div className="creator-cover-scrim" aria-hidden="true" />
          <div className="card-shimmer" aria-hidden="true" />
          <span className="cover-city-pill">
            <svg
              width="11"
              height="11"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
              <circle cx="12" cy="10" r="3" />
            </svg>
            {creator.city}
          </span>

          {/* Allows users to save or remove a creator from their favorites. */}
          {onToggleLike && (
            <button
              type="button"
              className={`cover-love-btn ${isLiked ? "is-liked" : ""}`}
              onClick={handleLikeClick}
              aria-pressed={isLiked}
              aria-label={
                isLiked
                  ? lang === "so"
                    ? `Ka saar ${creator.name} kuwa la jeclaaday`
                    : `Remove ${creator.name} from saved`
                  : lang === "so"
                    ? `Ku dar ${creator.name} kuwa la jeclaaday`
                    : `Save ${creator.name}`
              }
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill={isLiked ? "currentColor" : "none"}
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
              </svg>
              <span>{loveCount}</span>
            </button>
          )}

          <div className="cover-bottom-bar" aria-hidden="true">
            <span className="cover-spec-chip">
              {creator.hudSpec || "4K CINEMA"}
            </span>
            <span className="cover-specialty-chip">{specLabel}</span>
          </div>
        </div>

        <div className="creator-body">
          <div className="creator-top">
            <div className="creator-identity">
              <h3 className="creator-name">
                <span>{creator.name}</span>
                {creator.verified && (
                  <VerifiedBadge
                    size={17}
                    label={
                      lang === "so" ? "Sahan ayaa hubiyay" : "Verified by Sahan"
                    }
                  />
                )}
              </h3>
              <div className="creator-role">{creator.role[lang]}</div>
            </div>
            <div className="creator-rate">
              <span>${creator.rate}</span>
              <span className="creator-rate-unit">
                {creator.rateUnit[lang]}
              </span>
            </div>
          </div>

          <p className="creator-bio creator-bio-clamp">{creator.bio[lang]}</p>

          {/* Shows the creator's equipment and current booking availability. */}
          <div className="creator-specs-line">
            <span className="creator-gear-text">
              <svg
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" />
                <circle cx="12" cy="13" r="3" />
              </svg>
              <span>{creator.gear}</span>
            </span>
            <span
              className={`avail-status ${creator.availableThisWeek ? "is-ready" : ""}`}
            >
              <span className="avail-dot" aria-hidden="true" />
              {creator.availableThisWeek ? t.available_badge : t.booked_badge}
            </span>
          </div>
        </div>
      </div>

      {/* Displays creator ratings, review count, and profile navigation. */}
      <div className="creator-footer">
        <div className="creator-rating">
          <span className="star-icon" aria-hidden="true">
            ★
          </span>{" "}
          <strong>{creator.rating}</strong>{" "}
          <span className="review-count">({creator.reviews})</span>
        </div>
        <button
          type="button"
          className="btn btn-primary btn-sm btn-arrow"
          onClick={() => onSelect(creator)}
        >
          <span>{lang === "so" ? "Eeg & ballanso" : "View profile"}</span>
          <span className="arrow-glyph" aria-hidden="true">
            →
          </span>
        </button>
      </div>
    </article>
  );
}
