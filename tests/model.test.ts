import { test } from "node:test";
import assert from "node:assert/strict";
import {
  calculate,
  defaults,
  valid,
  countries,
  plants,
  score,
} from "../src/model.ts";
test("40 combinations", () => {
  countries.forEach((_, i) =>
    plants.forEach((_, j) => {
      const m = calculate(defaults(i, j));
      assert.equal(m.net, null);
      assert.equal(m.profit, m.revenue - m.opex - m.depreciation);
      assert.ok(
        Math.abs(
          m.opex -
            (m.labor +
              m.energy +
              m.materials +
              m.logistics +
              m.maintenance +
              m.software),
        ) < 1e-5,
      );
      assert.ok(
        Object.values(m).every((n) => n === null || Number.isFinite(n)),
      );
      for (const n of [m.synergy, m.sustainability])
        assert.ok(n >= 0 && n <= 100);
    }),
  );
});
test("reference calculation", () => {
  const m = calculate({
    ...defaults(),
    ai: 0,
    robots: 0,
    renewable: 0,
    automation: 0,
    tax: 20,
  });
  assert.equal(m.capex, 1730000 * 40);
  assert.equal(m.revenue, 12000 * 42 * 40);
  assert.equal(m.opex, (44800 + 25920 + 288000 + 25200 + 2550) * 40);
  assert.equal(m.net, m.profit * 0.8);
  assert.equal(m.payback, m.outlay / m.cash);
});
test("loss and zero production", () => {
  const m = calculate({ ...defaults(), capital: 0, equipment: 0, tax: 30 });
  assert.equal(m.units, 0);
  assert.ok(m.profit < 0 && m.roi < 0 && m.balance < 0);
  assert.equal(m.net, m.profit);
  assert.equal(m.payback, null);
});
test("invalid inputs", () => {
  for (const change of [
    { country: -1 },
    { plant: 5 },
    { shifts: 4 },
    { ai: 101 },
    { staff: 1.1 },
    { tax: -1 },
    { capital: Infinity },
    { equipment: NaN },
    { area: 0 },
  ]) {
    const p = { ...defaults(), ...change };
    assert.equal(valid(p), false);
    assert.throws(() => calculate(p));
  }
});
test("score bounded", () => {
  assert.equal(score(-1, 2), 50);
});
test("technology costs can outweigh benefit", () => {
  const p = { ...defaults(), capacity: 1 };
  assert.ok(
    calculate({ ...p, robots: 100 }).profit <
      calculate({ ...p, robots: 0 }).profit,
  );
});
