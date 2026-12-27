import { accounts, downtime } from "./finance.ts";
import {
  marketSales,
  countries,
  plants,
  score,
  valid,
  type Plan,
} from "./model.ts";
export const bounds = {
  land: [1000, 1000000],
  furnace: [1, 4],
  tons: [1, 1000],
  stack: [0, 4],
  forming: [1, 4],
  line: [1, 4],
  anneal: [1, 4],
  cullet: [0, 100],
  raw: [0, 1e8],
  loss: [0, 99],
  power: [1, 20000],
  service: [0, 100],
  quality: [0, 100],
  filter: [0, 100],
  heat: [0, 100],
  warehouse: [100, 5000],
  electric: [0, 1],
  shared: [0, 1],
};
export type Glass = Record<keyof typeof bounds, number>;
export const params = Object.keys(bounds) as (keyof Glass)[];
export function preset(p: Plan): Glass {
  return {
    land: Math.max(9000, p.area + 3000),
    furnace: 1,
    tons: 12,
    stack: 1,
    forming: 2,
    line: 2,
    anneal: 2,
    cullet: 35,
    raw: plants[2].material * 2000 * (p.openingRate ?? countries[p.country].fx),
    loss: 6,
    power: 1600,
    service: 4,
    quality: 70,
    filter: 50,
    heat: 25,
    warehouse: 500,
    electric: 0,
    shared: 0,
  };
}
export function sane(g: Glass) {
  return (
    !!g &&
    params.every(
      (k) =>
        Number.isFinite(g[k]) &&
        g[k] >= bounds[k][0] &&
        g[k] <= bounds[k][1] &&
        (k === "raw" || Number.isInteger(g[k])),
    )
  );
}
export function fits(p: Plan, g: Glass) {
  const required =
    1100 + g.furnace * 280 + g.forming * 180 + g.line * 160 + g.anneal * 240;
  return (
    p.area >= required && g.land >= p.area + g.warehouse + 1000 + g.stack * 75
  );
}
export function glassResult(p: Plan, g: Glass) {
  if (!valid(p) || p.plant !== 2 || !sane(g) || !fits(p, g))
    throw Error("Invalid glass input");
  const c = countries[p.country],
    fx = p.openingRate ?? c.fx;
  const ai = p.ai / 100,
    r = p.robots / 100,
    u = p.automation / 100,
    green = p.renewable / 100;
  const nominal = g.furnace * g.tons,
    annual = nominal * 365;
  const coverage = Math.min(1, p.staff / (55 * p.shifts));
  const stages = {
    furnace: nominal,
    forming: g.forming * 10 * (1 + 0.1 * u),
    line: g.line * 9 * (1 + 0.1 * r),
    anneal: g.anneal * 11,
  };
  const bottleneck = (Object.keys(stages) as (keyof typeof stages)[]).sort(
    (a, b) => stages[a] - stages[b],
  )[0];
  const yieldRate =
    1 - (g.loss / 100) * (1 - (0.25 * g.quality) / 100 - 0.1 * ai);
  const stopped = downtime(p, coverage);
  const actual = Math.min(
    stages[bottleneck] * 365 * (1 - stopped) * coverage,
    (p.capacity * 12) / 2000 / yieldRate,
  );
  const sale = actual * yieldRate;
  const units = Math.min(p.capacity, Math.floor((sale * 2000) / 12 + 1e-8));
  const hardware =
    fx *
    (g.furnace * (320000 + g.tons * 5000) * (1 + 0.22 * g.electric) +
      g.stack * (48000 + 8000 * g.shared) +
      g.forming * 120000 +
      g.line * 45000 +
      g.anneal * 85000 +
      g.filter * 1600 +
      g.heat * 1750 +
      g.quality * 650);
  const technology =
    plants[2].equipment * fx * (0.22 * u + 0.18 * ai + 0.48 * r) +
    p.area * green * 110 * fx;
  const env = fx * (g.filter * 1600 + g.heat * 1750);
  const robot = plants[2].equipment * fx * 0.48 * r;
  const digital = plants[2].equipment * fx * 0.18 * ai;
  const panels = p.area * green * 110 * fx;
  const investments = [
    0,
    (p.economy?.plot?.value ?? fx * c.site * 0.1) * g.land,
    0,
    (p.economy?.construction?.value ?? fx * c.site) *
      (p.area + 0.65 * g.warehouse),
    p.equipment + hardware - env + technology - robot - digital - panels,
    0,
    digital,
    robot,
    panels,
    env,
    0,
    0,
    0,
  ];
  const kwh =
    ((actual * 0.8 + annual * 0.2) *
      g.power *
      (1 - 0.002 * g.cullet) *
      (1 - 0.002 * g.heat) *
      (1 - 0.08 * ai + 0.04 * r) *
      (1 - 0.1 * g.electric)) /
    12;
  const solar = p.area * green * c.sun * 15;
  const grid = Math.max(0, kwh * (g.electric ? 1 : 0.3) - solar);
  const gas = g.electric ? 0 : kwh * 0.7;
  const energy =
    (grid + 0.6 * gas) * (p.economy?.electricity?.value ?? fx * c.power);
  const carbon =
    (grid * 0.4 + gas * 0.22 + (actual / 12) * 100 * (1 - g.cullet / 100)) /
    1000;
  const dust = (actual / 12) * (1 - 0.009 * g.filter);
  const materials = (actual / 12) * g.raw * (1 - 0.003 * g.cullet);
  const maintenance =
    ((p.equipment + technology + hardware) * g.service) / 1200;
  const { revenue, shipping } = marketSales(
    units * plants[2].price * fx,
    c.freight,
    p.market,
    p.domesticShare,
  );
  const labor = p.staff * (p.economy?.salary?.value ?? c.wage * fx),
    logistics = shipping;
  const finances = accounts(
    p,
    investments,
    labor,
    revenue,
    energy + materials + logistics + maintenance,
  );
  return {
    investments,
    stopped,
    nominal,
    annual,
    actual,
    sale,
    bottleneck,
    kwh,
    solar,
    carbon,
    dust,
    stock: g.warehouse * 2,
    unit: units ? finances.opex / units : null,
    ...finances,
    units,
    revenue,
    energy,
    materials,
    logistics,
    maintenance,
    sustainability: score(
      g.cullet / 100,
      g.filter / 100,
      g.heat / 100,
      Math.min(solar, kwh - gas) / kwh,
      coverage,
    ),
    synergy: score(
      coverage,
      ai,
      1 - Math.abs(ai - r),
      g.quality / 100,
      units / p.capacity,
    ),
  };
}
