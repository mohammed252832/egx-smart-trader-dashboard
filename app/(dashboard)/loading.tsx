/** Shown instantly while a dashboard page streams in, so navigation never feels frozen. */
export default function Loading() {
  return (
    <main dir="rtl" className="min-h-screen" aria-busy="true" aria-live="polite">
      <span className="sr-only">جارٍ التحميل…</span>
      <div className="mx-auto max-w-7xl space-y-6 px-4 py-10 sm:px-8">
        <div className="skeleton h-10 w-72 max-w-full" />
        <div className="skeleton h-4 w-96 max-w-full" />
        <div className="grid gap-5 pt-4 sm:grid-cols-3">
          <div className="skeleton h-28" />
          <div className="skeleton h-28" />
          <div className="skeleton h-28" />
        </div>
        <div className="skeleton h-72" />
      </div>
    </main>
  );
}
