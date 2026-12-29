export function SahanMark({ size = 32, alt = '', className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`brand-mark sahan-brand-svg ${className}`.trim()}
      role={alt ? 'img' : undefined}
      aria-label={alt || undefined}
      aria-hidden={alt ? undefined : true}
      style={{ width: size, height: size, flexShrink: 0, display: 'block' }}
    >
      {/* Squircle badge — auto-switches contrast between Light and Dark mode via CSS */}
      <rect className="sahan-mark-bg" x="1" y="1" width="38" height="38" rx="10" />

      {/* Precision camera viewfinder frame brackets */}
      <path
        className="sahan-mark-stroke"
        d="M11 16.5V13.5C11 12.1193 12.1193 11 13.5 11H16.5"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        className="sahan-mark-stroke"
        d="M23.5 11H26.5C27.8807 11 29 12.1193 29 13.5V16.5"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        className="sahan-mark-stroke"
        d="M29 23.5V26.5C29 27.8807 27.8807 29 26.5 29H23.5"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        className="sahan-mark-stroke"
        d="M16.5 29H13.5C12.1193 29 11 27.8807 11 26.5V23.5"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Precision lens core */}
      <circle className="sahan-mark-core" cx="20" cy="20" r="4.2" />
    </svg>
  );
}
