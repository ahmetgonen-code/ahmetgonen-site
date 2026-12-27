import { monthlyTax } from "./economy.ts";
import type { Plan } from "./model.ts";

// Scenario inputs, not jurisdictional rates. Missing keys keep existing records readable.
export const assumptions = { burden: 0, license: 0.5, stoppage: 6 };
export type Assumption = keyof typeof assumptions;
export const rates = Object.keys(assumptions) as Assumption[];
export function validRates(p: Plan) {
  return rates.every(
    (k) =>
      p[k] === undefined ||
      (Number.isFinite(p[k]) && p[k]! >= 0 && p[k]! <= 100),
  );
}
export function downtime(p: Plan, supervision: number) {
  const scheduled = (p.stoppage ?? assumptions.stoppage) / 100;
  // Predictive maintenance can prevent a share of unplanned interruptions only.
  return scheduled === 1
    ? 1
    : scheduled * (1 - 0.2 * (p.ai / 100) * supervision);
}
export function accounts(
  p: Plan,
  investments: number[],
  wages: number,
  revenue: number,
  operatingCosts: number,
) {
  const land = investments[1],
    building = investments[3],
    startup = investments[5];
  const equipment =
    investments[4] +
    investments[6] +
    investments[7] +
    investments[8] +
    investments[9];
  const capex = land + building + equipment,
    outlay = capex + startup;
  const depreciation = building / 240 + equipment / 120;
  const employer = (wages * (p.burden ?? assumptions.burden)) / 100;
  const software = (investments[6] * (p.license ?? assumptions.license)) / 100;
  const labor = wages + employer,
    opex = operatingCosts + labor + software;
  const cash = revenue - opex,
    profit = cash - depreciation;
  const taxCost =
    p.tax === null ? null : monthlyTax(profit, p.tax, p.taxRegion);
  const net = taxCost === null ? null : profit - taxCost;
  const netCash = taxCost === null ? null : cash - taxCost;
  const roi = (profit * 1200) / outlay;
  const payback = profit > 0 && cash > 0 ? outlay / cash : null;
  return {
    machines: investments[4],
    digital: investments[6],
    robot: investments[7],
    panels: investments[8],
    environment: investments[9],
    land,
    building,
    capex,
    startup,
    outlay,
    balance: p.capital - outlay,
    depreciation,
    employer,
    software,
    labor,
    opex,
    cash,
    profit,
    taxCost,
    net,
    netCash,
    roi,
    payback,
  };
}
