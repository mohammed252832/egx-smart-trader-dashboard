import Link from "next/link";
import type { ReactNode } from "react";
import { ACCENT, TOOLS, toolBySlug, type ToolSlug } from "@/lib/tools/registry";
import { ToolIcon } from "./tool-icon";

export type Faq = { q: string; a: string };

export function ToolShell({
  slug,
  how,
  faq,
  children,
}: {
  slug: ToolSlug;
  /** "How it is calculated": short paragraphs, formulas go in `formula`. */
  how: { paragraphs: string[]; formula?: string[] };
  faq: Faq[];
  children: ReactNode;
}) {
  const tool = toolBySlug(slug);
  const accent = ACCENT[tool.accent];
  const next = tool.step === null ? null : TOOLS.find((item) => item.step === tool.step! + 1) ?? null;
  const others = TOOLS.filter((item) => item.slug !== slug && item.slug !== next?.slug);

  return (
    <main dir="rtl" className="min-h-screen">
      <section className="brand-backdrop border-b border-line">
        <div className="mx-auto max-w-7xl px-4 pb-8 pt-6 sm:px-8">
          <nav aria-label="مسار الصفحة" className="mb-5 text-xs text-muted">
            <Link href="/" className="hover:text-ink">الرئيسية</Link>
            <span className="mx-2">/</span>
            <Link href="/tools" className="hover:text-ink">الأدوات</Link>
            <span className="mx-2">/</span>
            <span className="text-ink">{tool.title}</span>
          </nav>
          <div className="flex items-start gap-4">
            <span className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl ${accent.tile}`}>
              <ToolIcon slug={slug} className="h-7 w-7" />
            </span>
            <div>
              {tool.step !== null && <p className={`mb-1 text-xs font-bold ${accent.text}`}>الخطوة {tool.step} من 4 في مسار الصفقة</p>}
              <h1 className="text-2xl font-bold sm:text-3xl">{tool.title}</h1>
              <p className="mt-2 max-w-3xl text-sm leading-7 text-muted">{tool.short}</p>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-8">
        {children}

        <section aria-labelledby="how-title" className="card p-6">
          <h2 id="how-title" className="text-lg font-bold">كيف تُحسب النتيجة؟</h2>
          <div className="mt-3 space-y-3 text-sm leading-7 text-muted">
            {how.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
          {how.formula && (
            <div dir="ltr" className="mt-4 space-y-1 rounded-xl border border-line bg-page p-4 font-mono text-sm text-brand">
              {how.formula.map((line) => (
                <p key={line}>{line}</p>
              ))}
            </div>
          )}
        </section>

        <section aria-labelledby="faq-title">
          <h2 id="faq-title" className="mb-3 text-lg font-bold">أسئلة شائعة</h2>
          <div className="space-y-2">
            {faq.map((item) => (
              <details key={item.q} className="card group px-5 py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-semibold">
                  {item.q}
                  <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 fill-none stroke-current text-muted transition-transform group-open:rotate-180" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                    <path d="m6 9 6 6 6-6" />
                  </svg>
                </summary>
                <p className="mt-3 text-sm leading-7 text-muted">{item.a}</p>
              </details>
            ))}
          </div>
        </section>

        {next && (
          <Link
            href={`/tools/${next.slug}`}
            className={`card flex items-center justify-between gap-4 p-5 transition-colors hover:bg-raised ${ACCENT[next.accent].border}`}
          >
            <span>
              <span className="block text-xs text-muted">الخطوة التالية في مسار الصفقة</span>
              <span className="mt-1 block font-display text-lg font-bold">{next.title}</span>
            </span>
            <span className={`flex h-11 w-11 items-center justify-center rounded-xl ${ACCENT[next.accent].tile}`}>
              <ToolIcon slug={next.slug} />
            </span>
          </Link>
        )}

        <section aria-labelledby="more-title">
          <h2 id="more-title" className="mb-3 text-lg font-bold">أدوات أخرى</h2>
          <ul className="flex flex-wrap gap-2">
            {others.map((item) => (
              <li key={item.slug}>
                <Link href={`/tools/${item.slug}`} className="btn-quiet !gap-2 text-sm">
                  <span className={ACCENT[item.accent].text}><ToolIcon slug={item.slug} className="h-4 w-4" /></span>
                  {item.title}
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <p className="border-t border-line pt-5 text-center text-xs leading-6 text-muted">
          هذه الأداة تعليمية وتعتمد على الأرقام التي تدخلها فقط، وليست نصيحة استثمارية أو ضريبية أو شرعية. اتخذ قرارك بعد مراجعة وضعك الخاص.
        </p>
      </div>
    </main>
  );
}
