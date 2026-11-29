const grouped = (digits: number) =>
  new Intl.NumberFormat("en-EG", { minimumFractionDigits: digits, maximumFractionDigits: digits });

const cache = new Map<number, Intl.NumberFormat>();
function formatter(digits: number) {
  let format = cache.get(digits);
  if (!format) {
    format = grouped(digits);
    cache.set(digits, format);
  }
  return format;
}

export const fmt = (value: number, digits = 2) => formatter(digits).format(value);
export const fmtInt = (value: number) => formatter(0).format(Math.round(value));
export const egp = (value: number, digits = 2) => `${fmt(value, digits)} ج.م`;
export const pct = (value: number, digits = 2) => `${fmt(value, digits)}%`;
export const signed = (value: number, digits = 2) => `${value > 0 ? "+" : ""}${fmt(value, digits)}`;
