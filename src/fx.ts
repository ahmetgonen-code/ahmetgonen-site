import { countries } from "./model.ts";
export const codes = countries.map((c) => c.currency);
export type Quotes = {
  report: string;
  dates?: Record<string, string>;
  rates: Record<string, number>;
  edited: Record<string, string>;
};
export function initial(report: string): Quotes {
  return {
    report,
    rates: Object.fromEntries(countries.map((c) => [c.currency, c.fx])),
    edited: {},
  };
}
export function factor(local: string, q: Quotes) {
  if (
    !q ||
    !codes.includes(local) ||
    !codes.includes(q.report) ||
    !q.rates ||
    !q.edited ||
    typeof q.edited !== "object" ||
    Array.isArray(q.edited) ||
    Object.values(q.edited).some(
      (d) => typeof d !== "string" || !Number.isFinite(Date.parse(d)),
    ) ||
    (q.dates !== undefined && !validDates(q.dates)) ||
    q.rates.USD !== 1
  )
    return null;
  for (const key of codes) {
    const n = q.rates[key];
    if (!Number.isFinite(n) || n < 1e-8 || n > 1e8) return null;
  }
  return q.rates[q.report] / q.rates[local];
}

function validDates(d: Record<string, string>) {
  return (
    !!d &&
    codes.every(
      (code) =>
        code === "USD" ||
        (typeof d[code] === "string" &&
          /^\d{4}-\d{2}-\d{2}$/.test(d[code]) &&
          Number.isFinite(Date.parse(d[code]))),
    )
  );
}
export const snapshot: Quotes = {
  report: "USD",
  edited: {},
  rates: {
    USD: 1,
    TRY: 51.571,
    EUR: 0.93534,
    GBP: 0.78216,
    CNY: 6.6872,
    INR: 92.78,
    MAD: 10.317,
    AED: 3.6725,
  },
  dates: Object.fromEntries(codes.map((c) => [c, "2026-12-26"])),
};
export function parseRates(rows: unknown, now = Date.now()): Quotes {
  const q: Quotes = { report: "USD", rates: { USD: 1 }, edited: {}, dates: {} };
  if (!Array.isArray(rows)) throw Error("Missing FX");
  for (const row of rows) {
    if (
      !row ||
      row.base !== "USD" ||
      !codes.includes(row.quote) ||
      Object.hasOwn(q.rates, row.quote) ||
      Date.parse(row.date) > now + 86400000 ||
      now - Date.parse(row.date) > 7 * 86400000
    )
      throw Error("Invalid FX");
    q.rates[row.quote] = row.rate;
    q.dates![row.quote] = row.date;
  }
  if (!factor("USD", q)) throw Error("Incomplete FX");
  return q;
}
export async function fetchRates() {
  const response = await fetch("/api/industry-rates", {
    cache: "no-store",
    signal: AbortSignal.timeout(9500),
  });
  return parseRates(await response.json());
}
