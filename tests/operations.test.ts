import { test } from "node:test";
import assert from "node:assert/strict";
import { defaults } from "../src/model.ts";
import { simulate, setup } from "../src/sector.ts";
import { glassResult, preset } from "../src/glass.ts";
import { advance, begin, project, validLedger } from "../src/timeline.ts";

const near = (a: number, b: number) =>
  assert.ok(Math.abs(a - b) < 1e-7 * Math.max(1, Math.abs(b)), a + " vs " + b);
const p = { ...defaults(0, 0), tax: 20 },
  b = simulate(p, setup(p)),
  l = begin(p);

import { defaultsFor, validPolicy } from "../src/operations.ts";
for (let i = 0; i < 5; i++)
  test("factory " + i + " preserves base and balances cash", () => {
    const plan = { ...defaults(i, i), tax: 20 };
    const base =
      i === 2 ? glassResult(plan, preset(plan)) : simulate(plan, setup(plan));
    const policy = defaultsFor(base.units);
    const ledger = begin(plan);
    const first = project(base, { ...ledger, policy }).rows[0];
    near(first.net, base.net!);
    near(first.ops!.change, 0);
    const rows = project(base, {
      ...ledger,
      terms: { ...ledger.terms, inflation: 12 },
      policy: {
        ...policy,
        orders: Math.floor(base.units * 0.6),
        reserve: 30,
        holding: 1,
      },
    }).rows;
    let previous = 0;
    for (const r of rows) {
      const o = r.ops!;
      near(o.change, o.inventory - previous);
      near(
        r.cashFlow,
        r.revenue -
          o.purchase -
          r.labor -
          r.energy -
          r.maintenance -
          r.water -
          r.software -
          r.logistics -
          o.storage -
          r.taxCost,
      );
      assert.ok(o.finished <= policy.capacity && o.finished >= 0);
      previous = o.inventory;
    }
  });
test("100000 produced, 75000 sold, remaining 25000 sold during shutdown", () => {
  const base = { ...b, units: 100000, gross: 102000 };
  const policy = { ...defaultsFor(100000), orders: 75000 };
  const first = advance(base, { ...l, policy }, 1);
  const snapshot = JSON.stringify(first);
  const next = advance(
    base,
    { ...first, policy: { ...policy, planned: 100 } },
    1,
  );
  const [a, c] = next.history;
  assert.deepEqual(
    [
      a.produced,
      a.sold,
      a.ops!.finished,
      c.produced,
      c.sold,
      c.ops!.finished,
      c.ops!.missed,
    ],
    [100000, 75000, 25000, 0, 25000, 0, 50000],
  );
  near(a.ops!.inventory, c.ops!.costSold);
  near(a.ops!.change, -c.ops!.change);
  near(c.ops!.purchase, 0);
  assert.equal(JSON.stringify(first), snapshot);
  assert.ok(validLedger(JSON.parse(JSON.stringify(next))));
  assert.ok(!validLedger({ ...first, policy: { ...policy, capacity: 24999 } }));
});
test("raw safety stock, outage, full warehouse and price", () => {
  const policy = {
    ...defaultsFor(b.units),
    target: 100,
    reserve: 50,
    supply: 150,
    orders: 0,
    capacity: 60,
  };
  const first = advance(b, { ...l, policy }, 1);
  const a = first.history[0].ops!;
  assert.deepEqual([a.raw, a.finished, a.bought], [50, 60, 110]);
  const c = advance(
    b,
    {
      ...first,
      policy: { ...policy, supply: 0, orders: 100, priceIndex: 120 },
    },
    1,
  ).history[1];
  assert.deepEqual(
    [c.produced, c.sold, c.ops!.raw, c.ops!.finished],
    [50, 100, 0, 10],
  );
  near(c.revenue, (b.revenue * 120) / b.units);
  assert.equal(
    project(b, { ...l, policy: { ...policy, outage: 100 } }).rows[0].produced,
    0,
  );
});
test("A history, rejected inputs and corrupt stock", () => {
  const old = advance(b, l, 1);
  const policy = defaultsFor(b.units);
  for (const orders of [-1, NaN, Infinity, 0.5])
    assert.ok(!validPolicy({ ...policy, orders }));
  const state = advance(b, { ...old, policy }, 1);
  assert.deepEqual(state.history[0], old.history[0]);
  state.history[1].ops!.raw = -1;
  assert.equal(validLedger(state), false);
});
