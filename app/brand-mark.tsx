/** Logo: three overlapping pyramids with a rising arrow on a navy tile. */
export function BrandMark({ className = "h-11 w-11" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={`${className} shrink-0`} role="img" aria-label="MW Smart Trader">
      <defs>
        <linearGradient id="mw-brand-tile" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#14304f" />
          <stop offset="1" stopColor="#0a1626" />
        </linearGradient>
        <linearGradient id="mw-brand-gold-small" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#d2a456" />
          <stop offset="1" stopColor="#9c6a28" />
        </linearGradient>
        <linearGradient id="mw-brand-gold-mid" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#efc064" />
          <stop offset="1" stopColor="#b8832a" />
        </linearGradient>
        <linearGradient id="mw-brand-gold-big" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffd77e" />
          <stop offset="1" stopColor="#d99a28" />
        </linearGradient>
        <linearGradient id="mw-brand-arrow" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="#34d399" />
          <stop offset="1" stopColor="#6ee7b7" />
        </linearGradient>
      </defs>
      <rect width="48" height="48" rx="12" fill="url(#mw-brand-tile)" />
      <rect x="0.75" y="0.75" width="46.5" height="46.5" rx="11.25" fill="none" stroke="#2c4766" />
      <g stroke="#0a1626" strokeWidth="0.7" strokeLinejoin="round">
        <path d="M36 14.5 L26 40.5 L46 40.5 Z" fill="url(#mw-brand-gold-big)" />
        <path d="M23.5 21 L14.5 40.5 L32.5 40.5 Z" fill="url(#mw-brand-gold-mid)" />
        <path d="M12 27 L4 40.5 L20 40.5 Z" fill="url(#mw-brand-gold-small)" />
      </g>
      <path
        d="M4.4 39.8 L12 26.6 L17.3 35.2 L23.2 20.4 L29.2 32.6 L35.7 14 C 38.2 11.6, 39.9 9.3, 41 6.8"
        fill="none"
        stroke="#0a1626"
        strokeWidth="3.6"
        opacity="0.45"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M4.4 39.8 L12 26.6 L17.3 35.2 L23.2 20.4 L29.2 32.6 L35.7 14 C 38.2 11.6, 39.9 9.3, 41 6.8"
        fill="none"
        stroke="url(#mw-brand-arrow)"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M41.6 5.43 L41.41 10.59 L37.93 9.06 Z" fill="#5eead4" stroke="#5eead4" strokeWidth="0.5" strokeLinejoin="round" />
    </svg>
  );
}

/** Logo + wordmark. `tagline` adds the Arabic strapline under the name. */
export function Wordmark({ tagline = true }: { tagline?: boolean }) {
  return (
    <span className="flex items-center gap-3">
      <BrandMark />
      <span className="leading-tight">
        <span dir="ltr" className="block font-display text-lg font-bold tracking-tight">
          MW <span className="font-medium text-brand">Smart Trader</span>
        </span>
        {tagline && <span className="block text-xs text-muted">قرار أهدأ في البورصة المصرية</span>}
      </span>
    </span>
  );
}
