import { evaluate, type Facility } from "./intelligence.ts";
import { countries } from "./model.ts";
import { defaultsFor, type Policy } from "./operations.ts";
import {
  begin,
  project,
  validLedger,
  type Base,
  type Ledger,
} from "./timeline.ts";
export type Snapshot = Facility & { date: string; ledger?: Ledger };
export type Projection = ReturnType<typeof project>;
export type Changes = Pick<Policy, "orders" | "priceIndex" | "outage">;
export function alternative(base: Base, current: Ledger, change: Changes) {
  const ledger = {
    ...current,
    policy: { ...(current.policy ?? defaultsFor(base.units)), ...change },
  };
  return validLedger(ledger) ? { ledger, model: project(base, ledger) } : null;
}
export function fromRecord(record: Snapshot, current: Ledger) {
  const base = evaluate(record);
  const stored = record.ledger ?? begin(record.plan);
  const ledger = {
    ...stored,
    years: current.years,
    terms: { ...stored.terms, discount: current.terms.discount },
    policy: stored.policy ?? defaultsFor(base.units),
  };
  if (!validLedger(ledger)) return null;
  return {
    ledger,
    model: project(base, ledger),
    currency: countries[record.plan.country].currency,
  };
}
export function summarize(m: Projection) {
  const years = Array.from({ length: m.rows.length / 12 }, (_, i) => {
    const rows = m.rows.slice(i * 12, i * 12 + 12);
    const sum = (
      k: "net" | "fcf" | "revenue" | "sold" | "produced" | "opex" | "cashFlow",
    ) => rows.reduce((a, r) => a + r[k], 0);
    return {
      revenue: sum("revenue"),
      net: sum("net"),
      fcf: sum("fcf"),
      opex: sum("opex"),
      produced: sum("produced"),
      sold: sum("sold"),
      cashFlow: sum("cashFlow"),
      cash: rows[11].cash,
      debt: rows[11].debt,
    };
  });
  return {
    years,
    need: m.need,
    npv: m.npv,
    worst: Math.min(m.openingCash, ...m.rows.map((r) => r.cash)),
    net: years.reduce((s, r) => s + r.net, 0),
    fcf: years.reduce((s, r) => s + r.fcf, 0),
    debt: years.at(-1)!.debt,
    cash: years.at(-1)!.cash,
    roi: m.roi,
  };
}
