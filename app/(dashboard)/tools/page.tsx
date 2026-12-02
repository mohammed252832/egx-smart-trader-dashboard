import type { Metadata } from "next";
import Link from "next/link";
import { ACCENT, TOOLS } from "@/lib/tools/registry";
import { ToolIcon } from "./tool-icon";

export const metadata: Metadata = { title: "أدوات المستثمر | MW Smart Trader" };

const journey = TOOLS.filter((tool) => tool.step !== null).sort((a, b) => (a.step ?? 0) - (b.step ?? 0));
const longTerm = TOOLS.filter((tool) => tool.step === null);

export default function ToolsPage() {
  return (
    <main dir="rtl" className="min-h-screen">
      <section className="brand-backdrop border-b border-line">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-8 sm:py-16">
          <p className="text-sm font-bold text-brand">أدوات المستثمر</p>
          <h1 className="mt-3 max-w-3xl text-3xl font-bold leading-tight sm:text-5xl">
            احسب قبل أن تدخل. <span className="text-brand">اعرف قبل أن تخسر.</span>
          </h1>
          <p className="mt-5 max-w-2xl text-sm leading-8 text-muted sm:text-base">
            أدوات بسيطة ترتّب قرارك: كيف توزّع مالك، وكم تشتري، وهل الصفقة تستحق، وكم سيبقى لك منها. كلها تعمل بالأرقام التي تدخلها أنت، دون حفظ أي بيانات.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-14 px-4 py-12 sm:px-8">
        <section aria-labelledby="journey-title">
          <h2 id="journey-title" className="text-xl font-bold">مسار الصفقة</h2>
          <p className="mt-2 text-sm text-muted">اتبع الخطوات بالترتيب قبل أي صفقة، أو افتح الأداة التي تحتاجها مباشرة.</p>
          <ol className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {journey.map((tool) => {
              const accent = ACCENT[tool.accent];
              return (
                <li key={tool.slug} className="relative">
                  <Link href={`/tools/${tool.slug}`} className="card group flex h-full flex-col p-5 transition-colors hover:border-[#2c4766] hover:bg-raised">
                    <span className="flex items-center justify-between">
                      <span className={`flex h-12 w-12 items-center justify-center rounded-xl ${accent.tile}`}>
                        <ToolIcon slug={tool.slug} />
                      </span>
                      <span dir="ltr" className="font-display text-4xl font-bold text-line">0{tool.step}</span>
                    </span>
                    <span className="mt-5 block font-display text-lg font-bold">{tool.title}</span>
                    <span className="mt-2 block flex-1 text-sm leading-7 text-muted">{tool.short}</span>
                    <span className={`mt-5 flex items-center gap-1 text-sm font-semibold ${accent.text}`}>
                      افتح الأداة
                      <svg viewBox="0 0 24 24" className="h-4 w-4 fill-none stroke-current transition-transform group-hover:-translate-x-1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M19 12H5M11 6l-6 6 6 6" />
                      </svg>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ol>
        </section>

        <section aria-labelledby="portfolio-title">
          <h2 id="portfolio-title" className="text-xl font-bold">المحفظة</h2>
          <Link href="/tools/portfolio" className="card mt-4 block p-5 transition-colors hover:bg-raised">
            <span className="block text-lg font-bold">حاسبة المحفظة</span>
            <span className="mt-1 block text-sm text-muted">احسب إجمالي المخاطرة ونقطة التعادل لمراكزك المفتوحة.</span>
          </Link>
        </section>

        <section aria-labelledby="long-title">
          <h2 id="long-title" className="text-xl font-bold">للأجل الطويل</h2>
          <p className="mt-2 text-sm text-muted">أدوات لخطتك المالية الممتدة، وليست مرتبطة بصفقة بعينها.</p>
          <ul className="mt-6 grid gap-4 md:grid-cols-2">
            {longTerm.map((tool) => {
              const accent = ACCENT[tool.accent];
              return (
                <li key={tool.slug}>
                  <Link href={`/tools/${tool.slug}`} className="card flex h-full items-start gap-4 p-5 transition-colors hover:border-[#2c4766] hover:bg-raised">
                    <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${accent.tile}`}>
                      <ToolIcon slug={tool.slug} />
                    </span>
                    <span>
                      <span className="block font-display text-lg font-bold">{tool.title}</span>
                      <span className="mt-1 block text-sm leading-7 text-muted">{tool.short}</span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>

        <p className="border-t border-line pt-6 text-center text-xs leading-6 text-muted">
          الأدوات تعليمية وليست نصيحة استثمارية أو ضريبية أو شرعية. النتائج تعتمد على أرقامك وافتراضاتك.
        </p>
      </div>
    </main>
  );
}
