import { test } from "node:test";
import assert from "node:assert/strict";
import { layout } from "../src/layout.ts";
import { defaults } from "../src/model.ts";
import { preset } from "../src/glass.ts";
test("full equipment footprints never overlap", () => {
  const p = defaults(0, 2),
    g = {
      ...preset(p),
      stack: 4,
      forming: 4,
      line: 4,
      anneal: 4,
      furnace: 4,
      warehouse: 5000,
    };
  const items = layout(p, g);
  for (const [i, a] of items.entries())
    for (const b of items.slice(i + 1))
      assert.ok(
        Math.abs(a.x - b.x) * 2 >= a.w + b.w ||
          Math.abs(a.z - b.z) * 2 >= a.d + b.d,
        a.kind + b.kind,
      );
  assert.equal(layout(p, g, 1).length, 0);
  assert.equal(layout(p, g, 3).length, 1);
});
