import type { Plan } from "./model.ts";
import type { Glass } from "./glass.ts";
export type Kind =
  | "silo"
  | "cullet"
  | "batch"
  | "stack"
  | "filter"
  | "heat"
  | "furnace"
  | "forming"
  | "line"
  | "anneal"
  | "quality"
  | "pack"
  | "robots"
  | "warehouse"
  | "solar"
  | "staff"
  | "logistics"
  | "ai";
export type Item = {
  kind: Kind;
  x: number;
  z: number;
  w: number;
  d: number;
  count: number;
};
export function layout(p: Plan, g: Glass, phase = 12) {
  const items: Item[] = [];
  function add(kind: Kind, x: number, z: number, w: number, d: number, at = 4) {
    if (phase >= at)
      items.push({
        kind,
        x,
        z,
        w,
        d,
        count: 1 + items.filter((i) => i.kind === kind).length,
      });
  }
  add("silo", -42, -14, 11, 9);
  if (g.cullet) add("cullet", -42, 0, 11, 10);
  add("batch", -42, 14, 10, 9);
  for (let i = 0; i < 4; i++) {
    const z = -15 + i * 10;
    if (i < g.stack) add("stack", -29 + i * 7, -27, 6, 7);
    if (i < g.furnace) add("furnace", -27, z, 13, 9);
    if (i < g.forming) add("forming", -14, z, 11, 8);
    if (i < g.line) add("line", -3, z, 10, 6);
    if (i < g.anneal) add("anneal", 9, z, 13, 8);
  }
  if (g.filter) add("filter", 6, -27, 10, 7, 9);
  if (g.heat) add("heat", 18, -27, 10, 7, 9);
  if (g.quality) add("quality", 23, -13, 10, 9);
  add("pack", 23, 0, 11, 9);
  if (p.robots) add("robots", 23, 13, 11, 9, 7);
  add("warehouse", 42, -10, 14, Math.min(25, 10 + g.warehouse / 100), 3);
  add("staff", -22, 27, 20, 8, 5);
  if (p.ai) add("ai", -5, 27, 10, 8, 6);
  if (p.renewable) add("solar", 19, 28, 32, 10, 8);
  add("logistics", 42, 15, 13, 18, 11);
  return items;
}
