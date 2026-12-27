import {
  profiles,
  monthlyFloor,
  checked,
  validEconomy,
  type Economy,
} from "./economy.ts";
import { accounts, validRates, type Assumption } from "./finance.ts";
// Synthetic reference costs in USD. fx = local units per reference dollar.
export const countries = [
  {
    id: "TR",
    currency: "TRY",
    fx: 40,
    wage: 1400,
    power: 0.12,
    site: 400,
    freight: 0.05,
    sun: 0.78,
  },
  {
    id: "DE",
    currency: "EUR",
    fx: 0.9,
    wage: 4000,
    power: 0.23,
    site: 850,
    freight: 0.04,
    sun: 0.46,
  },
  {
    id: "US",
    currency: "USD",
    fx: 1,
    wage: 4500,
    power: 0.14,
    site: 760,
    freight: 0.07,
    sun: 0.7,
  },
  {
    id: "CN",
    currency: "CNY",
    fx: 7,
    wage: 1500,
    power: 0.11,
    site: 450,
    freight: 0.06,
    sun: 0.6,
  },
  {
    id: "IN",
    currency: "INR",
    fx: 85,
    wage: 800,
    power: 0.13,
    site: 350,
    freight: 0.08,
    sun: 0.82,
  },
  {
    id: "AE",
    currency: "AED",
    fx: 3.7,
    wage: 2400,
    power: 0.1,
    site: 650,
    freight: 0.06,
    sun: 0.9,
  },
  {
    id: "GB",
    currency: "GBP",
    fx: 0.8,
    wage: 3800,
    power: 0.22,
    site: 820,
    freight: 0.05,
    sun: 0.42,
  },
  {
    id: "MA",
    currency: "MAD",
    fx: 10,
    wage: 900,
    power: 0.15,
    site: 380,
    freight: 0.07,
    sun: 0.85,
  },
];
export const plants = [
  {
    capacity: 12000,
    staff: 32,
    area: 2200,
    equipment: 850000,
    kwh: 18,
    price: 42,
    material: 24,
  },
  {
    capacity: 95000,
    staff: 45,
    area: 1800,
    equipment: 650000,
    kwh: 1.4,
    price: 4,
    material: 2.4,
  },
  {
    capacity: 350000,
    staff: 55,
    area: 4200,
    equipment: 2100000,
    kwh: 2.2,
    price: 1.6,
    material: 0.75,
  },
  {
    capacity: 25000,
    staff: 62,
    area: 1500,
    equipment: 1300000,
    kwh: 4,
    price: 35,
    material: 23,
  },
  {
    capacity: 18000,
    staff: 48,
    area: 3100,
    equipment: 1600000,
    kwh: 12,
    price: 40,
    material: 24,
  },
];
export type Origin = {
  kind: "sample" | "verified" | "estimated" | "user";
  source?: string;
  date?: string;
  updated?: string;
  currency?: string;
  unit?: string;
  country?: string;
  assumptions?: string;
};
export const limits = {
  capital: [0, 1e13],
  area: [1, 1e6],
  capacity: [1, 1e8],
  staff: [1, 1e5],
  shifts: [1, 3],
  equipment: [0, 1e13],
  automation: [0, 100],
  ai: [0, 100],
  robots: [0, 100],
  renewable: [0, 100],
  tax: [0, 100],
};
export type Field = keyof typeof limits;
export const fields = Object.keys(limits) as Field[];
export function defaults(country = 0, plant = 0) {
  const { capacity, staff, area, equipment } = plants[plant];
  const { fx, site } = countries[country];
  return {
    country,
    plant,
    capacity,
    staff,
    area,
    equipment: Math.round(equipment * fx),
    capital: Math.round((site * area + equipment) * fx * 1.5),
    shifts: 1,
    automation: 30,
    ai: 20,
    robots: 20,
    renewable: 25,
    market: 0,
    tax: null as number | null,
  };
}
export type Plan = ReturnType<typeof defaults> &
  Partial<Record<Assumption, number>> & {
    taxReferenceDate?: string;
    taxRegion?: string;
    openingRate?: number;
    economy?: Economy;
    domesticShare?: number;
  };
export function validShare(n: number) {
  return (
    Number.isFinite(n) && n >= 0 && n <= 100 && Math.round(n * 100) / 100 === n
  );
}
export function marketSales(
  local: number,
  freight: number,
  market: number,
  domesticShare = 50,
) {
  const share = market === 0 ? 1 : market === 1 ? 0 : domesticShare / 100;
  const domestic = local * share;
  const exported = local * 1.09 * (1 - share);
  return {
    revenue: domestic + exported,
    shipping: domestic * freight + exported * (freight + 0.065),
  };
}
export function valid(p: Plan) {
  return (
    !!p &&
    validRates(p) &&
    (p.taxReferenceDate === undefined ||
      (typeof p.taxReferenceDate === "string" &&
        Number.isFinite(Date.parse(p.taxReferenceDate)))) &&
    (p.economy === undefined || validEconomy(p.economy)) &&
    Number.isInteger(p.country) &&
    !!countries[p.country] &&
    (p.openingRate === undefined ||
      (Number.isFinite(p.openingRate) &&
        p.openingRate > 0 &&
        p.openingRate <= 1e8)) &&
    (p.taxRegion === undefined || p.taxRegion === countries[p.country].id) &&
    Number.isInteger(p.plant) &&
    !!plants[p.plant] &&
    [0, 1, 2].includes(p.market) &&
    (p.domesticShare === undefined || validShare(p.domesticShare)) &&
    fields.every((k) => {
      const n = p[k];
      return n === null
        ? k === "tax"
        : Number.isFinite(n) &&
            (["tax", "capital", "equipment"].includes(k) ||
              Number.isInteger(n)) &&
            n >= limits[k][0] &&
            n <= limits[k][1];
    })
  );
}
export function score(...factors: number[]) {
  return Math.round(
    (100 * factors.reduce((s, v) => s + Math.max(0, Math.min(1, v)), 0)) /
      factors.length,
  );
}
export function calculate(p: Plan) {
  if (!valid(p)) throw Error("Invalid plan");
  const c = countries[p.country],
    f = plants[p.plant],
    fx = p.openingRate ?? c.fx;
  const a = p.ai / 100,
    r = p.robots / 100,
    u = p.automation / 100,
    e = p.renewable / 100;
  const base = f.equipment * fx;
  const technology = base * (0.22 * u + 0.18 * a + 0.48 * r + 0.32 * e);
  const investments = [
    0,
    0,
    0,
    p.area * (p.economy?.construction?.value ?? c.site * fx),
    p.equipment + base * 0.22 * u,
    0,
    base * 0.18 * a,
    base * 0.48 * r,
    base * 0.32 * e,
    0,
    0,
    0,
    0,
  ];
  const coverage = p.staff / (f.staff * p.shifts);
  const efficiency = 1 + 0.12 * u + 0.08 * a + 0.2 * r;
  const units = Math.floor(
    Math.min(
      p.capacity,
      f.capacity *
        p.shifts *
        Math.min(1, p.area / f.area, p.equipment / base, coverage) *
        efficiency,
    ),
  );
  const { revenue, shipping } = marketSales(
    units * f.price * fx,
    c.freight,
    p.market,
    p.domesticShare,
  );
  const labor = p.staff * (p.economy?.salary?.value ?? c.wage * fx);
  const green = e * c.sun;
  const energy =
    units *
    f.kwh *
    (1 + 0.12 * r - 0.13 * a) *
    (1 - green) *
    (p.economy?.electricity?.value ?? c.power * fx);
  const materials = units * f.material * fx * (1 - 0.04 * a - 0.03 * r);
  const logistics = shipping;
  const maintenance = p.equipment * 0.003 + technology * 0.012;
  const finances = accounts(
    p,
    investments,
    labor,
    revenue,
    energy + materials + logistics + maintenance,
  );
  const safety = Math.min(1, coverage) / (1 + 0.25 * r);
  const sustainability = score(
    green,
    1 - (1 + 0.12 * r - 0.13 * a) * (1 - green),
    0.55 + 0.25 * a + 0.2 * r,
    safety,
  );
  const synergy = score(
    Math.min(1, coverage),
    a,
    safety,
    1 - Math.abs(a - r),
    units / p.capacity,
  );
  return {
    ...finances,
    units,
    revenue,
    energy,
    materials,
    logistics,
    maintenance,
    sustainability,
    synergy,
  };
}

export function countryPlan(
  country: number,
  plant: number,
  openingRate = countries[country].fx,
): Plan {
  const id = countries[country].id;
  return {
    ...defaults(country, plant),
    openingRate,
    equipment: plants[plant].equipment * openingRate,
    capital:
      (countries[country].site * plants[plant].area + plants[plant].equipment) *
      openingRate *
      1.5,
    tax: profiles[id].tax.amount,
    taxRegion: id,
    taxReferenceDate: checked,
    economy: {
      minimum: { value: monthlyFloor(id), date: checked, source: "reference" },
    },
  };
}
