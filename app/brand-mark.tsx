/** Logo: image asset provided by the project owner. */
export function BrandMark({ className = "h-11 w-11" }: { className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src="/logo.png" alt="MW Smart Trader" className={`${className} shrink-0 object-contain`} />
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
