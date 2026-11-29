import type { ReactNode } from "react";
import { BrandMark } from "./brand-mark";

export function AuthShell({ title, subtitle, children }: { title: string; subtitle?: string; children: ReactNode }) {
  return (
    <main dir="rtl" className="brand-backdrop flex min-h-screen items-center justify-center px-5 py-12 text-ink">
      <div className="w-full max-w-md">
        <div className="mb-8 flex flex-col items-center text-center">
          <BrandMark className="h-16 w-16" />
          <p dir="ltr" className="mt-4 font-display text-sm font-bold tracking-tight">
            EGX <span className="font-medium text-brand">Smart Trader</span>
          </p>
          <h1 className="mt-2 text-3xl font-bold">{title}</h1>
          {subtitle && <p className="mt-3 text-sm leading-6 text-muted">{subtitle}</p>}
        </div>
        <section className="card overflow-hidden shadow-2xl shadow-black/40">
          <div className="hairline" />
          <div className="p-6 sm:p-8">{children}</div>
        </section>
        <p className="mt-6 text-center text-xs leading-6 text-muted">
          الأسعار متأخرة أو آخر إغلاق يومي وليست بيانات لحظية. أداة بحث وتحليل، وليست نصيحة استثمارية.
        </p>
      </div>
    </main>
  );
}
