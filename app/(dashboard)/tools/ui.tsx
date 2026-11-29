"use client";

import type { ChangeEvent, ReactNode } from "react";

export function NumberField({
  id,
  label,
  value,
  onChange,
  suffix,
  hint,
  placeholder,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (next: string) => void;
  suffix?: string;
  hint?: string;
  placeholder?: string;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm font-semibold">{label}</label>
      <div className="relative">
        <input
          id={id}
          type="text"
          inputMode="decimal"
          autoComplete="off"
          dir="ltr"
          value={value}
          placeholder={placeholder}
          onChange={(event: ChangeEvent<HTMLInputElement>) => onChange(event.target.value)}
          aria-describedby={hint ? `${id}-hint` : undefined}
          className={`field text-left ${suffix ? "pe-14" : ""}`}
        />
        {suffix && <span className="pointer-events-none absolute inset-y-0 end-4 flex items-center text-xs text-muted">{suffix}</span>}
      </div>
      {hint && <p id={`${id}-hint`} className="mt-1.5 text-xs leading-5 text-muted">{hint}</p>}
    </div>
  );
}

export function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
  hint,
}: {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (next: T) => void;
  hint?: string;
}) {
  return (
    <div role="group" aria-label={label}>
      <p className="mb-2 text-sm font-semibold">{label}</p>
      <div className="seg">
        {options.map((option) => (
          <button key={option.value} type="button" aria-pressed={value === option.value} onClick={() => onChange(option.value)}>
            {option.label}
          </button>
        ))}
      </div>
      {hint && <p className="mt-1.5 text-xs leading-5 text-muted">{hint}</p>}
    </div>
  );
}

export function Panel({ title, aside, children }: { title: string; aside?: ReactNode; children: ReactNode }) {
  return (
    <section className="card overflow-hidden">
      <div className="hairline" />
      <div className="p-5 sm:p-6">
        <div className="mb-5 flex items-center justify-between gap-3">
          <h2 className="text-base font-bold">{title}</h2>
          {aside}
        </div>
        <div className="space-y-5">{children}</div>
      </div>
    </section>
  );
}

export function Stat({ label, value, tone }: { label: string; value: string; tone?: "up" | "down" | "warn" | "brand" }) {
  const color = tone === "up" ? "text-up" : tone === "down" ? "text-down" : tone === "warn" ? "text-warn" : tone === "brand" ? "text-brand" : "text-ink";
  return (
    <div className="rounded-xl border border-line bg-page/60 p-4">
      <p className="text-xs text-muted">{label}</p>
      <p dir="ltr" className={`mt-1.5 text-start text-lg font-bold ${color}`}>{value}</p>
    </div>
  );
}

export function Hero({
  label,
  value,
  sub,
  tone = "brand",
}: {
  label: string;
  value: string;
  sub?: string;
  tone?: "up" | "down" | "warn" | "brand";
}) {
  const color = tone === "up" ? "text-up" : tone === "down" ? "text-down" : tone === "warn" ? "text-warn" : "text-brand";
  return (
    <div className="card-raised p-5 sm:p-6">
      <p className="text-sm text-muted">{label}</p>
      <p dir="ltr" className={`mt-2 text-start font-display text-4xl font-bold tracking-tight sm:text-5xl ${color}`} aria-live="polite">{value}</p>
      {sub && <p className="mt-2 text-sm leading-6 text-muted">{sub}</p>}
    </div>
  );
}

export function Empty({ message }: { message: string }) {
  return (
    <div className="card flex min-h-48 items-center justify-center p-8 text-center text-sm leading-7 text-muted" role="status">
      {message}
    </div>
  );
}

export function Alert({ tone, children }: { tone: "error" | "warn" | "info"; children: ReactNode }) {
  const style =
    tone === "error"
      ? "border-down/30 bg-down-soft text-down"
      : tone === "warn"
        ? "border-warn/30 bg-warn-soft text-warn"
        : "border-brand/30 bg-brand-soft text-brand";
  return (
    <p className={`rounded-xl border p-3.5 text-sm leading-6 ${style}`} role={tone === "error" ? "alert" : "status"}>
      {children}
    </p>
  );
}

/** Two-column layout: inputs first (right in RTL), results second. */
export function ToolGrid({ inputs, results }: { inputs: ReactNode; results: ReactNode }) {
  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <div>{inputs}</div>
      <div className="space-y-4 lg:sticky lg:top-24">{results}</div>
    </div>
  );
}

export const blank = (value: string) => value.trim() === "";
