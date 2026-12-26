function isSafeHttpUrl(url) {
  if (typeof url !== 'string' || !url.trim()) return false;
  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

const PLATFORMS = [
  {
    key: 'tiktok',
    label: 'TikTok',
    icon: (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64c.29 0 .58.04.86.13V9.4a6.33 6.33 0 0 0-.86-.06A6.34 6.34 0 0 0 3.14 15.7a6.34 6.34 0 0 0 10.82 4.48 6.27 6.27 0 0 0 1.86-4.49V8.73a8.26 8.26 0 0 0 4.84 1.56V6.84a4.85 4.85 0 0 1-1.07-.15Z" />
      </svg>
    )
  },
  {
    key: 'youtube',
    label: 'YouTube',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M23.5 6.2a3.02 3.02 0 0 0-2.12-2.14C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.38.56A3.02 3.02 0 0 0 .5 6.2C0 8.08 0 12 0 12s0 3.92.5 5.8a3.02 3.02 0 0 0 2.12 2.14c1.88.56 9.38.56 9.38.56s7.5 0 9.38-.56a3.02 3.02 0 0 0 2.12-2.14C24 15.92 24 12 24 12s0-3.92-.5-5.8ZM9.6 15.6V8.4L15.8 12l-6.2 3.6Z" />
      </svg>
    )
  },
  {
    key: 'instagram',
    label: 'Instagram',
    icon: (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="2" y="2" width="20" height="20" rx="5" />
        <circle cx="12" cy="12" r="4.5" />
        <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
      </svg>
    )
  },
  {
    key: 'portfolio',
    label: 'Portfolio',
    icon: (
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="10" />
        <path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
      </svg>
    )
  }
];

export function SocialLinks({ socials, creatorName = 'creator', size = 'sm' }) {
  if (!socials || typeof socials !== 'object') return null;

  const activeLinks = PLATFORMS.filter((p) => isSafeHttpUrl(socials[p.key]));
  if (activeLinks.length === 0) return null;

  return (
    <div className={`social-links-row ${size === 'md' ? 'is-md' : ''}`}>
      {activeLinks.map((platform) => (
        <a
          key={platform.key}
          href={socials[platform.key]}
          target="_blank"
          rel="noopener noreferrer"
          className="social-icon-link"
          title={`${creatorName} on ${platform.label}`}
          aria-label={`${creatorName} on ${platform.label}`}
          onClick={(e) => e.stopPropagation()}
        >
          {platform.icon}
          {size === 'md' && <span>{platform.label}</span>}
        </a>
      ))}
    </div>
  );
}
