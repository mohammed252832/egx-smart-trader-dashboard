import type { ReactNode } from "react";
import type { ToolSlug } from "@/lib/tools/registry";

const PATHS: Record<ToolSlug, ReactNode> = {
  advisor: (
    <>
      <path d="M12 3v9h9" />
      <path d="M20.5 15.5A9 9 0 1 1 8.5 3.5" />
    </>
  ),
  "position-size": (
    <>
      <path d="M4 7h16M4 12h10M4 17h6" />
      <path d="m17 14 3 3-3 3" />
    </>
  ),
  "risk-reward": (
    <>
      <path d="M12 4v16" />
      <path d="M5 8h14" />
      <path d="M5 8 3 13a2.5 2.5 0 0 0 4 0zM19 8l-2 5a2.5 2.5 0 0 0 4 0z" />
    </>
  ),
  "net-profit": (
    <>
      <rect x="4" y="3" width="16" height="18" rx="2" />
      <path d="M8 8h8M8 12h3M13 12h3M8 16h3M13 16h3" />
    </>
  ),
  "compound-growth": (
    <>
      <path d="M3 20h18" />
      <path d="m4 16 5-5 4 3 7-8" />
      <path d="M15 6h5v5" />
    </>
  ),
  zakat: (
    <>
      <path d="M12 3c3 3 6 5 6 9a6 6 0 0 1-12 0c0-4 3-6 6-9z" />
      <path d="M12 12v5M9.5 14.5h5" />
    </>
  ),
};

export function ToolIcon({ slug, className = "h-6 w-6" }: { slug: ToolSlug; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={`${className} fill-none stroke-current`} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {PATHS[slug]}
    </svg>
  );
}
