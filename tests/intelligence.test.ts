import { test } from "node:test";
import assert from "node:assert/strict";
import { defaults } from "../src/model.ts";
import { setup, cells } from "../src/sector.ts";
import { layout } from "../src/layout.ts";
import { preset } from "../src/glass.ts";
import { impacts, evaluate } from "../src/intelligence.ts";
for (let i = 0; i < 5; i++)
  test("investment isolation and 3D cells " + i, () => {
    const plan = { ...defaults(0, i), ai: 70, robots: 80 };
    const site =
      i === 2 ? { plan, glass: preset(plan) } : { plan, sector: setup(plan) };
    const base = evaluate(site);
    const [ai, robot, both] = impacts(site);
    assert.ok(Math.abs(ai.investment - base.digital) < 1e-5);
    assert.ok(Math.abs(robot.investment - base.robot) < 1e-5);
    assert.ok(Math.abs(both.investment - base.digital - base.robot) < 1e-5);
    assert.equal(robot.software, 0);
    const off = { ...plan, ai: 0, robots: 0 };
    assert.equal(both.delta, base.cash - evaluate({ ...site, plan: off }).cash);
    for (const p of [off, plan]) {
      const items = i === 2 ? layout(p, site.glass!) : cells(p, site.sector!);
      for (const key of ["ai", "robots"])
        assert.equal(
          items.some((o) => o.kind === key),
          p === plan,
        );
    }
  });

import { alternative, fromRecord, summarize } from "../src/comparison.ts";
import { begin, project, advance, closePeriods } from "../src/timeline.ts";
import { defaultsFor } from "../src/operations.ts";
import { factor, initial } from "../src/fx.ts";
import { countries } from "../src/model.ts";
const plan = defaults(0, 2);
const base = evaluate({ plan, glass: preset(plan) });
const l = { ...begin(plan), policy: defaultsFor(base.units) };
test("scenario preserves closed months and reconciles annual flows", () => {
  const current = advance(base, l, 4);
  const prior = JSON.stringify(current);
  const change = { orders: 1000, priceIndex: 110, outage: 30 };
  const alt = alternative(base, current, change)!;
  assert.equal(JSON.stringify(current), prior);
  assert.deepEqual(alt.model.rows.slice(0, 4), current.history);
  assert.equal(alt.model.rows[4].sold, 1000);
  const a = summarize(alt.model);
  assert.equal(
    a.years[0].net,
    alt.model.rows.slice(0, 12).reduce((s, r) => s + r.net, 0),
  );
  assert.equal(a.years[0].cash, alt.model.rows[11].cash);
  assert.equal(
    a.worst,
    Math.min(alt.model.openingCash, ...alt.model.rows.map((r) => r.cash)),
  );
  assert.equal(alternative(base, current, { ...change, orders: -1 }), null);
  assert.deepEqual(
    closePeriods(current, project(base, current).rows, 3),
    advance(base, current, 3),
  );
});
test("saved scenarios share horizon and discount without mutating source", () => {
  const p = defaults(1, 4),
    sector = setup(p);
  const ledger = begin(p);
  ledger.terms.discount = 18;
  const record = { plan: p, sector, date: "2026-12-26", ledger };
  const other = fromRecord(record, { ...l, years: 10 })!;
  assert.equal(other.model.rows.length, 120);
  assert.equal(other.ledger.terms.discount, l.terms.discount);
  assert.equal(record.ledger.terms.discount, 18);
  const q = initial("USD");
  const local = countries[plan.country].currency;
  assert.ok(
    Math.abs(
      (factor(local, q)! * q.rates[local]) / q.rates[other.currency] -
        factor(other.currency, q)!,
    ) < 1e-10,
  );
  assert.equal(
    fromRecord(
      { ...record, ledger: advance(evaluate(record), ledger, 13) },
      { ...l, years: 1 },
    ),
    null,
  );
});
test("no unrequested changes after reopening old record", () => {
  const rec = { plan, date: "2026-12-26", glass: preset(plan) };
  const saved = fromRecord(rec, l)!;
  assert.equal(saved.model.npv, project(base, l).npv);
});

import { valid } from "../src/model.ts";
for (let i = 0; i < 5; i++)
  test("mixed sales and freight, plant " + i, () => {
    const p = defaults(0, i);
    const site = i === 2 ? { glass: preset(p) } : { sector: setup(p) };
    const [domestic, exported, mixed] = [0, 1, 2].map((market) =>
      evaluate({ ...site, plan: { ...p, market } }),
    );
    assert.equal(mixed.units, domestic.units);
    for (const k of ["revenue", "logistics", "cash"] as const)
      assert.ok(Math.abs(mixed[k] - (domestic[k] + exported[k]) / 2) < 1e-5);
    assert.ok(valid({ ...p, market: 2 }));
    assert.ok(!valid({ ...p, market: 3 }));
    for (const domesticShare of [0, 30, 62.25, 100]) {
      const r = evaluate({ ...site, plan: { ...p, market: 2, domesticShare } });
      for (const k of ["revenue", "logistics", "cash"] as const)
        assert.ok(
          Math.abs(
            r[k] -
              (domestic[k] * domesticShare +
                exported[k] * (100 - domesticShare)) /
                100,
          ) < 1e-5,
        );
    }
    for (const domesticShare of [-1, 100.01, NaN, 22.333])
      assert.ok(!valid({ ...p, market: 2, domesticShare }));
  });
