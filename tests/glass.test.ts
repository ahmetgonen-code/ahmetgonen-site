import { test } from "node:test";
import assert from "node:assert/strict";
import { defaults } from "../src/model.ts";
import { glassResult, preset } from "../src/glass.ts";
const p = defaults(0, 2),
  g = preset(p),
  base = glassResult(p, g);
test("continuous melting independent of shifts and stacks", () => {
  for (const stack of [0, 1, 4])
    assert.equal(
      glassResult({ ...p, shifts: 3 }, { ...g, stack }).annual,
      365 * g.tons,
    );
});
test("equipment cost, energy and bottleneck", () => {
  const b = glassResult(p, { ...g, furnace: 2 });
  assert.equal(b.nominal, 24);
  assert.ok(b.capex > base.capex && b.kwh > base.kwh);
  assert.equal(b.bottleneck, "line");
  assert.equal(glassResult(p, { ...g, forming: 1 }).bottleneck, "forming");
});
test("land and area limits", () => {
  assert.throws(() => glassResult(p, { ...g, land: 2000 }));
  assert.throws(() => glassResult({ ...p, area: 1000 }, g));
  assert.throws(() => glassResult(p, { ...g, line: 5 }));
});
test("filter, solar, warehouse and mass balance", () => {
  assert.ok(glassResult(p, { ...g, filter: 100 }).dust < base.dust);
  assert.ok(glassResult({ ...p, renewable: 100 }, g).energy < base.energy);
  assert.ok(glassResult(p, { ...g, warehouse: 600 }).stock > base.stock);
  assert.ok(base.sale <= base.actual && base.actual <= base.annual);
});
