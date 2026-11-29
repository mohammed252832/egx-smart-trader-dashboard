/** Logo: three ascending candles (blue, green, amber) on a navy tile. */
export function BrandMark({ className = "h-11 w-11" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={`${className} shrink-0`} role="img" aria-label="EGX Smart Trader">
      <defs>
        <linearGradient id="brand-tile" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#14304f" />
          <stop offset="1" stopColor="#0a1626" />
        </linearGradient>
      </defs>
      <rect width="48" height="48" rx="12" fill="url(#brand-tile)" />
      <rect x="0.75" y="0.75" width="46.5" height="46.5" rx="11.25" fill="none" stroke="#2c4766" />
      <g strokeLinecap="round">
        <path d="M14 22v14" stroke="#4da3ff" strokeWidth="2" />
        <rect x="11" y="26" width="6" height="8" rx="1.5" fill="#4da3ff" />
        <path d="M24 12v22" stroke="#34d399" strokeWidth="2" />
        <rect x="21" y="16" width="6" height="12" rx="1.5" fill="#34d399" />
        <path d="M34 8v18" stroke="#f3b83a" strokeWidth="2" />
        <rect x="31" y="11" width="6" height="10" rx="1.5" fill="#f3b83a" />
      </g>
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
          EGX <span className="font-medium text-brand">Smart Trader</span>
        </span>
        {tagline && <span className="block text-xs text-muted">قرار أهدأ في البورصة المصرية</span>}
      </span>
    </span>
  );
}
