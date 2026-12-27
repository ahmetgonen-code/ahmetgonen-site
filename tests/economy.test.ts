import { parseRates, snapshot } from "../src/fx.ts";
import { countryPlan } from "../src/model.ts";
import { test } from "node:test";
import assert from "node:assert/strict";
import { countries, defaults, valid } from "../src/model.ts";
import { setup } from "../src/sector.ts";
import { preset } from "../src/glass.ts";
import { evaluate } from "../src/intelligence.ts";
import {
  profiles,
  stress,
  monthlyFloor,
  monthlyTax,
  cpiReference,
} from "../src/economy.ts";
import { begin, project } from "../src/timeline.ts";
const v = (value: number) => ({ value, date: "2026-12-26" });
for (const [country, c] of countries.entries())
  test(c.id + " economics across five factories", () => {
    assert.equal(cpiReference(c.id).amount, profiles[c.id].cpi);
    for (let plant = 0; plant < 5; plant++) {
      const plan = defaults(country, plant);
      const site =
        plant === 2 ? { glass: preset(plan) } : { sector: setup(plan) };
      const before = evaluate({ plan, ...site });
      const p = {
        ...plan,
        economy: {
          electricity: v(0),
          construction: v(0),
          plot: v(0),
          inflation: v(profiles[c.id].cpi),
        },
      };
      const after = evaluate({ plan: p, ...site });
      assert.equal(after.energy, 0);
      assert.equal(after.land, 0);
      assert.equal(after.building, 0);
      assert.equal(after.units, before.units);
      assert.ok(before.capex > after.capex);
      assert.equal(begin(p).terms.inflation, profiles[c.id].cpi);
      assert.equal(begin(plan).terms.inflation, 0);
      assert.ok(stress(before).after <= before.cash);
      assert.equal(project(after, begin(p)).rows[0].energy, 0);
      assert.ok(valid(JSON.parse(JSON.stringify(p))));
    }
  });
test("reference conversions and input validation", () => {
  for (const value of [NaN, -1, Infinity])
    assert.equal(valid({ ...defaults(), economy: { plot: v(value) } }), false);
  assert.equal(
    valid({ ...defaults(), economy: { plot: { value: 10, date: "bad" } } }),
    false,
  );
  assert.equal(
    stress({ cash: 30, labor: 100, energy: 300, revenue: 0 }).after,
    -10,
  );
});

test("complete dated rates or fail closed", () => {
  const rows = Object.entries(snapshot.rates)
    .filter(([code]) => code !== "USD")
    .map(([quote, rate]) => ({ quote, rate, date: "2026-12-26", base: "USD" }));
  const now = Date.parse("2026-12-26");
  assert.deepEqual(parseRates(rows, now).rates, snapshot.rates);
  assert.throws(() => parseRates(rows.slice(1), now));
  assert.throws(() => parseRates(rows, now + 9 * 86400000));
  assert.throws(() => parseRates([...rows, rows[0]], now));
});
test("country-specific scenarios and tax thresholds", () => {
  for (const [i, c] of countries.entries()) {
    const p = countryPlan(i, 2);
    assert.ok(valid(p));
    assert.equal(p.economy!.minimum!.value, monthlyFloor(c.id));
    assert.equal(begin(p).terms.tax, profiles[c.id].tax.amount);
    const b = evaluate({ plan: p, glass: preset(p) });
    assert.ok(Math.abs(project(b, begin(p)).rows[0].net - b.net!) < 1e-4);
  }
  assert.equal(monthlyFloor("TR"), 33030);
  assert.equal(monthlyTax(31250, 9, "AE"), 0);
  assert.equal(monthlyTax(41250, 9, "AE"), 900);
  assert.equal(monthlyTax(1000, 25, "GB"), 190);
  assert.equal(monthlyTax(1000, 25), 250);
  assert.equal(monthlyTax(1e7, 20, "MA"), 3500000);
});

test("new sites use market snapshot while legacy bases remain fixed", () => {
  for (const [i, c] of countries.entries())
    for (let j = 0; j < 5; j++) {
      const plan = countryPlan(i, j, snapshot.rates[c.currency]);
      const b = evaluate(
        j === 2 ? { plan, glass: preset(plan) } : { plan, sector: setup(plan) },
      );
      assert.ok(Number.isFinite(b.cash));
      assert.ok(
        Math.abs(
          b.building -
            (plan.area + (j === 2 ? 0.65 * preset(plan).warehouse : 0)) *
              c.site *
              snapshot.rates[c.currency],
        ) < 1e-5,
      );
    }
});
