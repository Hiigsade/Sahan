export function SahanMark({ size = 32, alt = '' }) {
  return (
    <img
      src="/sahan-logo.png"
      alt={alt}
      className="brand-mark sahan-aperture-mark"
      width={size}
      height={size}
      style={{ width: size, height: size }}
      aria-hidden={alt ? undefined : true}
      draggable="false"
    />
  );
}
