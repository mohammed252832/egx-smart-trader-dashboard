/**
 * Holding period: 3 EGX sessions. The weekly window runs Sunday 09:00 to Thursday 14:30 Cairo time.
 * Pure date maths on Cairo calendar parts, so it needs no timezone library.
 */
export const HOLDING_SESSIONS = 3;

export type HoldingPhase = "before" | "open" | "closed";

export type HoldingWindow = {
  phase: HoldingPhase;
  /** ISO dates (YYYY-MM-DD) of the Sunday that starts the window and the Thursday that ends it. */
  startDate: string;
  endDate: string;
  startLabel: string;
  endLabel: string;
};

const OPEN_MINUTES = 9 * 60;
const CLOSE_MINUTES = 14 * 60 + 30;
const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

const CAIRO_PARTS = new Intl.DateTimeFormat("en-US", {
  timeZone: "Africa/Cairo",
  weekday: "short",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

const LABEL = new Intl.DateTimeFormat("ar-EG", {
  timeZone: "UTC",
  weekday: "long",
  day: "numeric",
  month: "long",
});

function addDays(isoDate: string, days: number): string {
  const [year, month, day] = isoDate.split("-").map(Number);
  const moved = new Date(Date.UTC(year, month - 1, day + days));
  return moved.toISOString().slice(0, 10);
}

function label(isoDate: string): string {
  const [year, month, day] = isoDate.split("-").map(Number);
  return LABEL.format(new Date(Date.UTC(year, month - 1, day)));
}

export function currentHoldingWindow(now: Date = new Date()): HoldingWindow {
  const parts = CAIRO_PARTS.formatToParts(now);
  const get = (type: string) => parts.find((part) => part.type === type)?.value ?? "";
  const dayIndex = WEEKDAYS.indexOf(get("weekday"));
  const today = `${get("year")}-${get("month")}-${get("day")}`;
  const minutes = Number(get("hour")) * 60 + Number(get("minute"));

  let phase: HoldingPhase;
  if (dayIndex === 5 || dayIndex === 6) phase = "closed";
  else if (dayIndex === 0 && minutes < OPEN_MINUTES) phase = "before";
  else if (dayIndex === 4 && minutes >= CLOSE_MINUTES) phase = "closed";
  else phase = "open";

  // Sunday that starts the window being described.
  const daysToStart = phase === "open" ? -dayIndex : phase === "before" ? 0 : (7 - dayIndex) % 7;
  const startDate = addDays(today, daysToStart);
  const endDate = addDays(startDate, 4);

  return { phase, startDate, endDate, startLabel: label(startDate), endLabel: label(endDate) };
}

export const PHASE_LABEL: Record<HoldingPhase, string> = {
  before: "تبدأ عند الافتتاح",
  open: "جارية الآن",
  closed: "انتهت، والتالية أدناه",
};
