import type { Base } from "./timeline.ts";
export const defaultsFor = (units: number) => ({
  target: units,
  orders: units,
  priceIndex: 100,
  supply: units,
  capacity: units * 2,
  reserve: 0,
  holding: 0,
  planned: 0,
  outage: 0,
});
export type Policy = ReturnType<typeof defaultsFor>;
export const fields = Object.keys(defaultsFor(0)) as (keyof Policy)[];
export const maximum = (k: keyof Policy) =>
  k === "priceIndex"
    ? 1000
    : k === "planned" || k === "outage" || k === "holding"
      ? 100
      : 1e9;
export function validPolicy(p: Policy) {
  return (
    !!p &&
    fields.every(
      (k) =>
        Number.isFinite(p[k]) &&
        p[k] >= 0 &&
        p[k] <= maximum(k) &&
        (maximum(k) < 1e9 || Number.isInteger(p[k])),
    )
  );
}
export type Stock = {
  raw: number;
  finished: number;
  rawValue: number;
  finishedValue: number;
};
export const empty: Stock = {
  raw: 0,
  finished: 0,
  rawValue: 0,
  finishedValue: 0,
};
export function operate(
  b: Base,
  p: Policy,
  index: number,
  prev: Stock = empty,
) {
  const available = (1 - p.planned / 100) * (1 - p.outage / 100);
  const limit = Math.floor(b.units * available + 1e-8);
  const produced = Math.min(
    limit,
    p.target,
    prev.raw + p.supply,
    p.capacity - prev.finished + p.orders,
  );
  const sold = Math.min(p.orders, prev.finished + produced);
  const finished = prev.finished + produced - sold;
  // Replenish only to the requested safety stock, subject to supplier capacity.
  const bought = Math.min(
    p.supply,
    Math.max(0, produced + p.reserve - prev.raw),
  );
  const raw = prev.raw + bought - produced;
  const per = b.units ? index / b.units : 0;
  const purchase = bought * (b.materials * per);
  const rawPool = prev.rawValue + purchase;
  const rawValue = raw ? rawPool * (raw / (prev.raw + bought)) : 0;
  const materials = b.units ? rawPool - rawValue : b.materials * index;
  const scale = b.units ? produced / b.units : 1;
  const energy = b.energy * index * scale,
    water = (b.utilities ?? 0) * index * scale;
  const pool = prev.finishedValue + materials + energy + water;
  const finishedValue = finished
    ? pool * (finished / (prev.finished + produced))
    : 0;
  const costSold = pool - finishedValue;
  const inventory = rawValue + finishedValue;
  const change = inventory - (prev.rawValue + prev.finishedValue);
  const storage = inventory * (p.holding / 100);
  const revenue = b.units
    ? b.revenue * index * (sold / b.units) * (p.priceIndex / 100)
    : 0;
  const cold = b.coldFreight ?? 0;
  const logistics = b.units
    ? ((b.logistics - cold) * (p.priceIndex / 100) + cold) *
      index *
      (sold / b.units)
    : 0;
  const quality = b.gross
    ? Math.min(1, b.units / b.gross)
    : b.actual
      ? Math.min(1, (b.sale ?? 0) / b.actual)
      : b.units
        ? 1
        : 0;
  const nominal = b.nominal
    ? b.actual !== undefined
      ? (b.nominal * 365 * 2000) / 12
      : b.nominal
    : 0;
  return {
    policy: { ...p },
    produced,
    sold,
    raw,
    finished,
    rawValue,
    finishedValue,
    bought,
    purchase,
    materials,
    energy,
    water,
    costSold,
    inventory,
    change,
    storage,
    revenue,
    logistics,
    limit,
    missed: p.orders - sold,
    short: p.target - produced,
    utilization: b.units ? (100 * produced) / b.units : 0,
    oee: nominal ? Math.min(100, (100 * produced) / nominal) : 0,
    scrap: quality ? Math.round(produced * (1 / quality - 1)) : 0,
    unitCost: produced
      ? (materials + energy + water + (b.labor + b.maintenance) * index) /
        produced
      : null,
  };
}
export type Operations = ReturnType<typeof operate>;
export function validOps(o: Operations) {
  return (
    !!o &&
    validPolicy(o.policy) &&
    (Object.keys(operateKeys) as (keyof typeof operateKeys)[]).every(
      (k) => Number.isFinite(o[k]) && o[k] >= 0,
    ) &&
    Number.isFinite(o.change) &&
    (o.unitCost === null || Number.isFinite(o.unitCost)) &&
    [o.raw, o.finished, o.bought, o.produced, o.sold].every(
      Number.isSafeInteger,
    ) &&
    o.finished <= o.policy.capacity
  );
}
const operateKeys = {
  ...empty,
  produced: 0,
  sold: 0,
  bought: 0,
  purchase: 0,
  materials: 0,
  energy: 0,
  water: 0,
  costSold: 0,
  inventory: 0,
  storage: 0,
  revenue: 0,
  logistics: 0,
  limit: 0,
  missed: 0,
  short: 0,
  utilization: 0,
  oee: 0,
  scrap: 0,
};
