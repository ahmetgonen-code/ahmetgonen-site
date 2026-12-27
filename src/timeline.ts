import { monthlyTax, profiles } from "./economy.ts";
import {
  operate,
  validOps,
  validPolicy,
  type Policy,
  type Operations,
} from "./operations.ts";
import { present, irr, recovery } from "./returns.ts";
import type { Plan } from "./model.ts";
import type { accounts } from "./finance.ts";

export type Base = ReturnType<typeof accounts> & {
  units: number;
  revenue: number;
  energy: number;
  materials: number;
  maintenance: number;
  logistics: number;
  utilities?: number;
  coldFreight?: number;
  nominal?: number;
  gross?: number;
  actual?: number;
  sale?: number;
};
export const limits = {
  equity: [0, 1e13],
  loan: [0, 1e13],
  interest: [0, 100],
  term: [1, 240],
  grace: [0, 239],
  working: [0, 1e13],
  inflation: [-50, 100],
  discount: [0, 100],
  tax: [0, 100],
};
export type Key = keyof typeof limits;
export const keys = Object.keys(limits) as Key[];
export type Terms = Record<Key, number> & { taxRegion?: string };
export const horizons = [1, 5, 10, 20];
export const opening = (plan: Plan): Terms => ({
  equity: plan.capital,
  loan: 0,
  interest: 0,
  term: 36,
  grace: 0,
  working: 0,
  inflation: plan.economy?.inflation?.value ?? 0,
  discount: 10,
  tax: plan.tax ?? 0,
  taxRegion: plan.taxRegion,
});
export function validTerms(f: Terms) {
  return (
    !!f &&
    (f.taxRegion === undefined || Object.hasOwn(profiles, f.taxRegion)) &&
    keys.every(
      (k) =>
        Number.isFinite(f[k]) && f[k] >= limits[k][0] && f[k] <= limits[k][1],
    ) &&
    Number.isInteger(f.term) &&
    Number.isInteger(f.grace) &&
    f.grace < f.term
  );
}

export function amortize(f: Terms) {
  if (!validTerms(f)) throw Error("Invalid loan");
  const fixed = f.loan / (f.term - f.grace);
  let debt = f.loan;
  return Array.from({ length: f.term }, (_, index) => {
    const month = index + 1,
      interest = (debt * f.interest) / 1200;
    const principal =
      month <= f.grace ? 0 : month === f.term ? debt : Math.min(fixed, debt);
    debt = Math.max(0, debt - principal);
    return { month, principal, interest, payment: interest + principal, debt };
  });
}
export type Ledger = {
  terms: Terms;
  years: number;
  policy?: Policy;
  history: Month[];
};
export function begin(p: Plan): Ledger {
  return { terms: opening(p), years: 5, history: [] };
}
const totals = (b: Base, f: Terms) => {
  const need = b.outlay + f.working;
  return { need, openingCash: f.equity + f.loan - need };
};
function period(
  b: Base,
  f: Terms,
  month: number,
  loan: ReturnType<typeof amortize>[number] | undefined,
  policy?: Policy,
  prev?: { ops?: Operations; index: number; cash: number; cumulative: number },
) {
  const { openingCash, need } = totals(b, f);
  const index = (prev?.index ?? 1) * (1 + f.inflation / 100) ** (1 / 12);
  const ops = policy ? operate(b, policy, index, prev?.ops) : undefined;
  const revenue = ops?.revenue ?? b.revenue * index,
    labor = b.labor * index,
    energy = ops?.energy ?? b.energy * index,
    materials = ops?.materials ?? b.materials * index,
    maintenance = b.maintenance * index;
  const software = b.software * index,
    logistics = ops?.logistics ?? b.logistics * index,
    water = ops?.water ?? (b.utilities ?? 0) * index;
  const productionCost =
    labor + maintenance + (ops?.costSold ?? energy + materials + water);
  const grossProfit = revenue - productionCost,
    opex = productionCost + software + logistics + (ops?.storage ?? 0);
  const ebitda = revenue - opex;
  const depreciation =
    (month <= 120
      ? (b.machines + b.digital + b.robot + b.panels + b.environment) / 120
      : 0) + (month <= 240 ? b.building / 240 : 0);
  const ebit = ebitda - depreciation;
  const { principal, interest, debt, payment } = loan ?? {
    principal: 0,
    interest: 0,
    debt: 0,
    payment: 0,
  };
  const beforeTax = ebit - interest,
    taxCost = monthlyTax(beforeTax, f.tax, f.taxRegion),
    net = beforeTax - taxCost;
  const fcf =
    ebitda - (ops?.change ?? 0) - monthlyTax(ebit, f.tax, f.taxRegion);
  const cashFlow = net + depreciation - principal - (ops?.change ?? 0);
  const cash = (prev?.cash ?? openingCash) + cashFlow;
  const cumulative = (prev?.cumulative ?? -need) + fcf;
  const variable = (ops?.costSold ?? materials + energy + water) + logistics;
  const fixed =
    labor + maintenance + software + depreciation + (ops?.storage ?? 0);
  const breakEven =
    revenue > variable && (ops?.sold ?? b.units) > 0
      ? Math.ceil((fixed * (ops?.sold ?? b.units)) / (revenue - variable))
      : null;
  return {
    month,
    index,
    inflation: f.inflation,
    tax: f.tax,
    ...(ops ? { ops } : {}),
    produced: ops?.produced ?? b.units,
    sold: ops?.sold ?? b.units,
    revenue,
    labor,
    energy,
    materials,
    maintenance,
    software,
    logistics,
    water,
    opex,
    grossProfit,
    ebitda,
    depreciation,
    ebit,
    interest,
    principal,
    payment,
    debt,
    beforeTax,
    taxCost,
    net,
    fcf,
    cashFlow,
    cash,
    cumulative,
    breakEven,
  };
}
export type Month = ReturnType<typeof period>;
const values: (keyof Month)[] = [
  "month",
  "index",
  "inflation",
  "tax",
  "produced",
  "sold",
  "revenue",
  "labor",
  "energy",
  "materials",
  "maintenance",
  "software",
  "logistics",
  "water",
  "opex",
  "grossProfit",
  "ebitda",
  "depreciation",
  "ebit",
  "interest",
  "principal",
  "payment",
  "debt",
  "beforeTax",
  "taxCost",
  "net",
  "fcf",
  "cashFlow",
  "cash",
  "cumulative",
];
export function validLedger(l: Ledger) {
  return (
    !!l &&
    validTerms(l.terms) &&
    (l.policy === undefined || validPolicy(l.policy)) &&
    horizons.includes(l.years) &&
    Array.isArray(l.history) &&
    l.history.length <= l.years * 12 &&
    (!l.history.at(-1)?.ops ||
      (!!l.policy && l.policy.capacity >= l.history.at(-1)!.ops!.finished)) &&
    l.history.every(
      (r, i) =>
        r &&
        r.month === i + 1 &&
        (r.ops === undefined || validOps(r.ops)) &&
        values.every((k) => Number.isFinite(r[k])) &&
        r.debt >= 0 &&
        r.index > 0 &&
        (r.breakEven === null || Number.isFinite(r.breakEven)),
    )
  );
}
export function project(b: Base, l: Ledger) {
  if (!validLedger(l)) throw Error("Invalid ledger");
  const f = l.terms,
    schedule = amortize(f),
    rows = l.history.slice();
  const { need, openingCash } = totals(b, f);
  while (rows.length < l.years * 12)
    rows.push(
      period(
        b,
        f,
        rows.length + 1,
        schedule[rows.length],
        l.policy,
        rows.at(-1),
      ),
    );
  const flows = [-need, ...rows.map((r) => r.fcf)];
  const profit = rows.reduce((sum, r) => sum + r.net, 0);
  const positive = profit > 0;
  const npv = present(flows, f.discount);
  return {
    rows,
    schedule,
    need,
    openingCash,
    npv,
    irr: irr(flows),
    roi: (100 * profit) / need,
    simple: positive ? recovery(flows) : null,
    discounted: positive ? recovery(flows, f.discount) : null,
    shortage: rows.find((r) => r.cash < 0)?.month,
    stress: rows.find((r) => r.payment > 0 && r.cashFlow < 0)?.month,
  };
}
export function advance(b: Base, l: Ledger, months: number): Ledger {
  if (
    !Number.isInteger(months) ||
    months < 1 ||
    l.history.length + months > l.years * 12
  )
    throw Error("Invalid step");
  return closePeriods(l, project(b, l).rows, months);
}
export function closePeriods(l: Ledger, rows: Month[], months: number): Ledger {
  const end = l.history.length + months;
  if (
    !Number.isInteger(months) ||
    months < 1 ||
    end > rows.length ||
    rows.length !== l.years * 12
  )
    throw Error("Invalid step");
  return { ...l, history: rows.slice(0, end) };
}
