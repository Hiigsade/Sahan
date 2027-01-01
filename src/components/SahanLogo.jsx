// Reusable SAHAN logo component with configurable size and alternative text.
export function SahanMark({ size = 32, alt = "" }) {
  return (
    // Display the SAHAN logo image with the provided dimensions and accessibility settings.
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
