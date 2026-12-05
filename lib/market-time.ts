const CAIRO_DATE = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Africa/Cairo",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

const CAIRO_WEEKDAY = new Intl.DateTimeFormat("en-US", {
  timeZone: "Africa/Cairo",
  weekday: "short",
});

const CAIRO_TIME = new Intl.DateTimeFormat("en-US", {
  timeZone: "Africa/Cairo",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

/** EGX regular session closes at 14:30 Cairo time. */
const CLOSE_MINUTES = 14 * 60 + 30;

type CairoDay = { date: string; weekday: string };

function cairoDay(value: Date): CairoDay {
  const parts = CAIRO_DATE.formatToParts(value);
  const get = (type: string) => parts.find((part) => part.type === type)?.value ?? "";
  return {
    date: `${get("year")}-${get("month")}-${get("day")}`,
    weekday: CAIRO_WEEKDAY.format(value),
  };
}

function cairoMinutes(value: Date): number {
  const parts = CAIRO_TIME.formatToParts(value);
  const get = (type: string) => parts.find((part) => part.type === type)?.value ?? "0";
  return Number(get("hour")) * 60 + Number(get("minute"));
}

/**
 * Most recent Cairo weekday whose EGX session has already closed.
 * Before the 14:30 close, the previous trading day is returned, so the
 * dashboard does not flag fresh data as stale on the morning of a session.
 */
export function lastCompletedTradingSession(now: Date = new Date()): string {
  const cursor = new Date(now.getTime());
  const today = cairoDay(cursor);
  if (
    today.weekday !== "Fri" &&
    today.weekday !== "Sat" &&
    cairoMinutes(cursor) >= CLOSE_MINUTES
  ) {
    return today.date;
  }

  cursor.setUTCDate(cursor.getUTCDate() - 1);
  for (let attempt = 0; attempt < 10; attempt += 1) {
    const day = cairoDay(cursor);
    if (day.weekday !== "Fri" && day.weekday !== "Sat") return day.date;
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }
  return cairoDay(cursor).date;
}

export function formatCairoDateTime(value: string | null): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Africa/Cairo",
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}
