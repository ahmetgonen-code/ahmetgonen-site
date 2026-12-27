import { accounts, downtime } from "./finance.ts";
import {
  marketSales,
  countries,
  plants,
  valid,
  score,
  type Plan,
} from "./model.ts";
export const scenarios = {
  0: {
    name: "bracket",
    flow: ["sheets", "laser", "press", "gauge"],
    extra: ["tonnage", "cut", "recycle"],
    area: 580,
  },
  1: {
    name: "milk",
    flow: ["intake", "pasteur", "filler", "cold"],
    extra: ["litres", "chill", "water", "hygiene"],
    area: 440,
  },
  3: {
    name: "board",
    flow: ["printer", "placer", "reflow", "optical"],
    extra: ["parts", "speed", "test"],
    area: 380,
  },
  4: {
    name: "clip",
    flow: ["dryer", "injection", "trim", "gauge"],
    extra: ["cavities", "tool", "resin"],
    area: 650,
  },
} as const;
export type Sector = keyof typeof scenarios;
export type Station =
  | (typeof scenarios)[Sector]["flow"][number]
  | "recycle"
  | "wash"
  | "lab"
  | "test"
  | "crane"
  | "mould"
  | "reels"
  | "robots"
  | "staff"
  | "solar"
  | "logistics"
  | "ai"
  | "pack";
export const specs = {
  land: [400, 1e6, "m²"],
  lines: [1, 3, ""],
  cycle: [0.1, 3600, "s"],
  loss: [0, 99, "%"],
  power: [0.001, 500, "kWh/u"],
  raw: [0, 1e7, "$/u"],
  price: [0, 1e7, "$/u"],
  service: [0, 100, "%/a"],
  quality: [0, 100, "%"],
  training: [0, 100, "%"],
  operators: [1, 100, "%"],
  wage: [1, 1e8, "$/mo"],
  tonnage: [10, 600, "tf"],
  cut: [1, 3600, "s"],
  recycle: [0, 100, "%"],
  litres: [1, 50000, "L/h"],
  chill: [0, 1000, "$/L"],
  water: [0, 500, "L/L"],
  hygiene: [0, 1e9, "$"],
  parts: [1, 2000, ""],
  speed: [1, 200000, "/h"],
  test: [0.1, 600, "s"],
  cavities: [1, 32, ""],
  tool: [0, 1e9, "$"],
  resin: [1, 1000, "kg/h"],
} as const;
export type Key = keyof typeof specs;
export type Setup = {
  sector: Sector;
  values: Partial<Record<Key, number>>;
  edits: Partial<Record<Key, string>>;
};
export function fields(s: Sector): Key[] {
  return [
    "land",
    "lines",
    "cycle",
    ...scenarios[s].extra,
    "loss",
    "power",
    "raw",
    "price",
    "service",
    "quality",
    "training",
    "operators",
    "wage",
  ];
}
export function setup(p: Plan): Setup {
  const sector = p.plant as Sector,
    f = plants[sector],
    fx = p.openingRate ?? countries[p.country].fx;
  const extra = {
    0: { cycle: 36, tonnage: 120, cut: 40, recycle: 70 },
    1: {
      cycle: 4,
      litres: 1100,
      chill: 0.1 * fx,
      water: 2,
      hygiene: 40000 * fx,
    },
    3: { cycle: 14, parts: 80, speed: 15000, test: 16 },
    4: { cycle: 48, cavities: 4, tool: 80000 * fx, resin: 40 },
  };
  return {
    sector,
    edits: {},
    values: {
      land: Math.min(1e6, p.area * 2 + 600),
      lines: 1,
      loss: 4,
      power: f.kwh,
      raw: f.material * fx,
      price: f.price * fx,
      service: 4,
      quality: 75,
      training: 60,
      operators: 75,
      wage: countries[p.country].wage * fx,
      ...extra[sector],
    },
  };
}
export function correct(p: Plan, s: Setup) {
  return (
    !!s &&
    s.sector === p.plant &&
    Object.hasOwn(scenarios, s.sector) &&
    !!s.values &&
    !!s.edits &&
    typeof s.edits === "object" &&
    !Array.isArray(s.edits) &&
    fields(s.sector).every((k) => {
      const n = s.values[k]!,
        [min, max] = specs[k];
      return (
        Number.isFinite(n) &&
        n >= min &&
        n <= max &&
        (!["land", "lines", "parts", "cavities"].includes(k) ||
          Number.isInteger(n)) &&
        (s.edits[k] === undefined ||
          (typeof s.edits[k] === "string" &&
            Number.isFinite(Date.parse(s.edits[k]!))))
      );
    })
  );
}
export function space(p: Plan, s: Setup) {
  return (
    p.area >= scenarios[s.sector].area * s.values.lines! + 300 &&
    s.values.land! >= p.area + 600
  );
}
export function simulate(p: Plan, s: Setup) {
  if (!valid(p) || !correct(p, s) || !space(p, s))
    throw Error("Invalid scenario");
  const v = s.values as Record<Key, number>,
    f = plants[p.plant],
    c = countries[p.country],
    fx = p.openingRate ?? c.fx;
  const a = p.ai / 100,
    r = p.robots / 100,
    u = p.automation / 100,
    q = v.quality / 100,
    t = v.training / 100;
  const operators = Math.round((p.staff * v.operators) / 100),
    support = p.staff - operators;
  const need = f.staff * p.shifts * (1 + 0.45 * (v.lines - 1));
  const hours = 22 * 8 * p.shifts,
    staffing = Math.min(
      1,
      operators / (need * (0.75 - 0.1 * r * t)),
      0.75 + (0.25 * support) / (need * (0.25 + 0.1 * r)),
    );

  const rates: Partial<Record<Station, number>> = {};
  let tooling = 0,
    extra = 0,
    recovery = 0;
  switch (s.sector) {
    case 0:
      rates.laser = 3600 / v.cut;
      rates.press = 3600 / v.cycle;
      extra = fx * (v.tonnage * 600 + v.recycle * 180);
      recovery = v.recycle / 100;
      break;
    case 1:
      rates.pasteur = v.litres;
      rates.filler = 3600 / v.cycle;
      extra = v.hygiene;
      break;
    case 3:
      rates.placer = v.speed / v.parts;
      rates.reflow = 3600 / v.cycle;
      rates.test = 3600 / v.test;
      break;
    case 4:
      rates.injection = (3600 * v.cavities) / v.cycle;
      rates.dryer = v.resin / 0.05;
      tooling = v.tool;
      break;
  }
  const [bottleneck, rate] = Object.entries(rates).sort(
    (x, y) => x[1] - y[1],
  )[0] as [Station, number];
  const stopped = downtime(p, t * staffing);
  const utilization = Math.min(
    0.98,
    ((0.68 + 0.09 * t + 0.08 * u + 0.07 * r * t) * staffing * (1 - stopped)) /
      0.94,
  );
  const yieldRate = 1 - (v.loss / 100) * (1 - 0.25 * q - 0.09 * a * t);
  const nominal = rate * hours * v.lines;
  const limit = Math.floor(nominal * utilization);
  const gross = Math.min(limit, Math.ceil(p.capacity / yieldRate));
  const units = Math.min(p.capacity, Math.floor(gross * yieldRate + 1e-8));
  const environment =
    s.sector === 0
      ? v.recycle * 180 * fx * v.lines
      : s.sector === 1
        ? v.hygiene * v.lines
        : 0;
  const assets = (f.equipment * fx * 0.6 + extra + tooling) * v.lines;
  const tech = assets * (0.1 * u + 0.08 * q + 0.12 * a + 0.24 * r);
  const solarCost = ((p.area * p.renewable) / 100) * 110 * fx;
  const investments = [
    0,
    v.land * (p.economy?.plot?.value ?? c.site * fx * 0.1),
    0,
    p.area * (p.economy?.construction?.value ?? c.site * fx),
    assets - environment + p.equipment + assets * (0.1 * u + 0.08 * q),
    p.staff * t * fx * 500,
    assets * 0.12 * a,
    assets * 0.24 * r,
    solarCost,
    environment,
    0,
    0,
    0,
  ];
  const kwh = gross * v.power * (1 + 0.05 * r - 0.12 * a * t) + p.area * 0.25;
  const solar = ((p.area * p.renewable) / 100) * c.sun * 15,
    grid = Math.max(0, kwh - solar);
  const water = s.sector === 1 ? gross * v.water : 0;
  const energy = grid * (p.economy?.electricity?.value ?? c.power * fx);
  const materials = (gross - (gross - units) * recovery * 0.5) * v.raw;
  const labor =
    (operators + 1.15 * support) * v.wage * (1 + 0.04 * t + 0.02 * r);
  const maintenance =
    ((assets + p.equipment + tech + solarCost) * v.service) / 1200;
  const { revenue, shipping } = marketSales(
    units * v.price,
    c.freight,
    p.market,
    p.domesticShare,
  );
  const logistics = shipping + (s.sector === 1 ? units * v.chill : 0);
  const utilities = water * 0.002 * fx;
  const finances = accounts(
    p,
    investments,
    labor,
    revenue,
    energy + materials + logistics + maintenance + utilities,
  );
  const resource =
    s.sector === 0
      ? recovery
      : s.sector === 1
        ? 1 / (1 + v.water / 3)
        : (scenarios[s.sector].area * v.lines + 300) / p.area;
  return {
    operators,
    support,
    rates,
    bottleneck,
    nominal,
    stopped,
    limit,
    gross,
    units,
    water,
    utilities,
    kwh,
    solar,
    carbon: (grid * 0.4) / 1000,
    unit: units ? finances.opex / units : null,
    investments,
    ...finances,
    materials,
    energy,
    maintenance,
    coldFreight: s.sector === 1 ? units * v.chill : 0,
    logistics,
    revenue,
    sustainability: score(
      1 - grid / kwh,
      yieldRate,
      resource,
      t,
      1 / (1 + grid / Math.max(1, units) / f.kwh),
    ),
    synergy: score(staffing, t, a * t, 1 - r * (1 - t), units / p.capacity),
  };
}
export type Cell = {
  kind: Station;
  x: number;
  z: number;
  w: number;
  d: number;
  count: number;
};
export function cells(p: Plan, s: Setup, phase = 12) {
  const list: Cell[] = [];
  function add(kind: Station, x: number, z: number, w = 16, d = 9, at = 4) {
    if (phase >= at)
      list.push({
        kind,
        x,
        z,
        w,
        d,
        count: 1 + list.filter((o) => o.kind === kind).length,
      });
  }
  const n = s.values.lines!;
  for (let i = 0; i < n; i++) {
    const z =
      (i - (n - 1) / 2) * 13 +
      (n === 1 ? { 0: -4, 1: 4, 3: -3, 4: 3 }[s.sector] : 0);
    scenarios[s.sector].flow.forEach((k, j) => add(k, -30 + j * 20, z, 18, 11));
  }
  if (s.sector === 0) {
    add("crane", -24, -26);
    if (s.values.recycle) add("recycle", 4, -26, 16, 9, 9);
  }
  if (s.sector === 1) {
    if (s.values.hygiene) add("wash", -28, -26, 16, 9, 9);
    add("lab", 24, -26);
  }
  if (s.sector === 3) {
    add("reels", -29, -26);
    add("test", 24, -26);
  }
  if (s.sector === 4) add("mould", -30, -26);
  if (p.robots) add("robots", 46, -11, 10, 12, 7);
  add("pack", 46, 4, 10, 12);
  const reverse = s.sector === 3 || s.sector === 1;
  add("staff", reverse ? 16 : -31, 26, 18, 9, 5);
  if (p.ai) add("ai", reverse ? -1 : -14, 26, 11, 9, 6);
  if (p.renewable) add("solar", reverse ? -25 : 9, 26, 30, 10, 8);
  add("logistics", 40, 28, 12, 17, 11);
  return list;
}
