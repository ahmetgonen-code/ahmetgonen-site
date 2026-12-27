import { calculate, type Plan } from "./model.ts";
import { glassResult, type Glass } from "./glass.ts";
import { simulate, type Setup } from "./sector.ts";
export type Facility = { plan: Plan; glass?: Glass; sector?: Setup };
export function evaluate({ plan, sector, glass }: Facility) {
  return sector
    ? simulate(plan, sector)
    : glass
      ? glassResult(plan, glass)
      : calculate(plan);
}
export function impacts(site: Facility) {
  const now = evaluate(site);
  return (["ai", "robots", "both"] as const).map((key) => {
    const plan = {
      ...site.plan,
      ai: key === "robots" ? site.plan.ai : 0,
      robots: key === "ai" ? site.plan.robots : 0,
    };
    const off = evaluate({ ...site, plan });
    const investment = now.capex - off.capex;
    const delta = now.cash - off.cash;
    return {
      key,
      investment,
      delta,
      units: now.units - off.units,
      energy: now.energy - off.energy,
      labor: now.labor - off.labor,
      maintenance: now.maintenance - off.maintenance,
      software: now.software - off.software,
      months:
        delta > 0 && investment > 0 && now.profit > 0
          ? investment / delta
          : null,
    };
  });
}
