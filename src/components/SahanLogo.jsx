export function SahanMark({ size = 32, cutout = 'var(--bg)' }) {
  return (
    <svg
      className="brand-mark"
      width={size}
      height={Math.round(size * 0.84)}
      viewBox="0 0 100 84"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* Chunky rounded lime camera body + top bump */}
      <path
        d="M34 6C36.2 2.5 39 1 43 1H57C61 1 63.8 2.5 66 6L69.5 12H76C89 12 96 20 96 34V58C96 72 88 80 74 80H26C12 80 4 72 4 58V34C4 20 11 12 24 12H30.5L34 6Z"
        fill="#C8FF1A"
      />
      {/* Lens ring cutout */}
      <circle cx="50" cy="46" r="21" stroke={cutout} strokeWidth="7.5" />
      {/* Curved lens glint arc */}
      <path
        d="M52 35C56.8 35.8 60.2 39.4 61 44"
        stroke={cutout}
        strokeWidth="6.2"
        strokeLinecap="round"
      />
    </svg>
  );
}
