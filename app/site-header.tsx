"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import type { DataNotice } from "@/lib/types";
import { Wordmark } from "./brand-mark";

const nav = [
  { href: "/", label: "الرئيسية" },
  { href: "/market", label: "آخر تحديث للسوق" },
  { href: "/charts", label: "الرسوم الشهرية" },
  { href: "/tools", label: "الأدوات" },
  { href: "/account", label: "حسابي" },
] as const;

const isActive = (pathname: string, href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

export function SiteHeader({ displayName, notices }: { displayName: string; notices: DataNotice[] }) {
  const pathname = usePathname();
  // A panel belongs to the page it was opened on, so navigating closes it.
  const [panel, setPanel] = useState<{ path: string; kind: "menu" | "bell" } | null>(null);
  const current = panel?.path === pathname ? panel.kind : null;
  const menuOpen = current === "menu";
  const bellOpen = current === "bell";
  const toggle = (kind: "menu" | "bell") => setPanel(current === kind ? null : { path: pathname, kind });
  const initial = displayName.trim().charAt(0).toUpperCase() || "؟";

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setPanel(null);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  return (
    <header dir="rtl" className="sticky top-0 z-50 bg-page/90 backdrop-blur print:hidden">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-8">
        <Link href="/" aria-label="EGX Smart Trader، الصفحة الرئيسية">
          <Wordmark />
        </Link>

        <nav aria-label="القائمة الرئيسية" className="hidden items-center gap-1 lg:flex">
          {nav.map((item) => {
            const active = isActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`relative rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors ${active ? "text-ink" : "text-muted hover:text-ink"}`}
              >
                {item.label}
                {active && <span className="absolute inset-x-3 -bottom-0.5 h-0.5 rounded-full bg-gradient-to-l from-brand via-up to-warn" />}
              </Link>
            );
          })}
        </nav>

        <div className="relative flex items-center gap-2">
          <button
            type="button"
            onClick={() => toggle("bell")}
            aria-expanded={bellOpen}
            aria-controls="notices-panel"
            className="btn-quiet relative !px-3"
            aria-label={notices.length ? `التنبيهات (${notices.length})` : "التنبيهات"}
            title="التنبيهات"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5 fill-none stroke-current" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
              <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
            </svg>
            {notices.length > 0 && (
              <span
                className={`absolute -top-1 -start-1 flex h-5 min-w-5 items-center justify-center rounded-full px-1 text-[11px] font-bold text-[#0a1220] ${notices.some((n) => n.level === "error") ? "bg-down" : "bg-warn"}`}
              >
                {notices.length}
              </span>
            )}
          </button>

          <Link href="/account" className="btn-quiet hidden !gap-2 !py-1.5 sm:inline-flex" title="حسابي">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-solid text-sm font-bold text-white">{initial}</span>
            <span className="max-w-28 truncate text-sm">{displayName}</span>
          </Link>

          <form action="/auth/logout" method="post" className="hidden sm:block">
            <button type="submit" className="btn-quiet !px-3" aria-label="تسجيل الخروج" title="تسجيل الخروج">
              <svg viewBox="0 0 24 24" className="h-5 w-5 fill-none stroke-current" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M10 17l5-5-5-5" />
                <path d="M15 12H3" />
                <path d="M14 3h5a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-5" />
              </svg>
            </button>
          </form>

          <button
            type="button"
            onClick={() => toggle("menu")}
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            aria-label="القائمة"
            className="btn-quiet !px-3 lg:hidden"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5 fill-none stroke-current" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              {menuOpen ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 6h16M4 12h16M4 18h16" />}
            </svg>
          </button>

          {bellOpen && (
            <section
              id="notices-panel"
              aria-label="التنبيهات"
              className="card absolute end-0 top-full mt-2 max-h-[70vh] w-[min(24rem,calc(100vw-2rem))] overflow-y-auto p-3 shadow-2xl shadow-black/50"
            >
              <h2 className="px-1 pb-2 text-sm font-bold">التنبيهات</h2>
              {notices.length === 0 ? (
                <p className="rounded-lg bg-up-soft p-3 text-sm text-up">لا توجد تنبيهات. البيانات محدّثة.</p>
              ) : (
                <ul className="space-y-2">
                  {notices.map((notice) => (
                    <li
                      key={notice.id}
                      className={`rounded-lg border p-3 text-sm leading-6 ${notice.level === "error" ? "border-down/30 bg-down-soft text-down" : "border-warn/30 bg-warn-soft text-warn"}`}
                    >
                      <p className="font-bold">{notice.title}</p>
                      <p className="mt-1">{notice.body}</p>
                      {notice.href && (
                        <Link href={notice.href} className="mt-2 inline-block text-xs font-bold underline underline-offset-2">
                          {notice.hrefLabel ?? "فتح"}
                        </Link>
                      )}
                      {notice.details && (
                        <details className="mt-2">
                          <summary className="cursor-pointer text-xs font-semibold underline-offset-2 hover:underline">التفاصيل التقنية</summary>
                          <p dir="ltr" className="mt-2 break-words text-left text-xs leading-5">{notice.details}</p>
                        </details>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}
        </div>
      </div>

      {menuOpen && (
        <nav id="mobile-navigation" aria-label="القائمة الرئيسية" className="border-t border-line bg-card px-4 pb-4 pt-2 lg:hidden">
          <ul className="mx-auto max-w-7xl space-y-1">
            {nav.map((item) => {
              const active = isActive(pathname, item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`block rounded-lg px-4 py-3 text-sm font-semibold ${active ? "bg-brand-soft text-brand" : "text-ink hover:bg-raised"}`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
            <li>
              <form action="/auth/logout" method="post">
                <button type="submit" className="block w-full rounded-lg px-4 py-3 text-start text-sm font-semibold text-down hover:bg-raised">
                  تسجيل الخروج
                </button>
              </form>
            </li>
          </ul>
        </nav>
      )}
      <div className="hairline" />
    </header>
  );
}
