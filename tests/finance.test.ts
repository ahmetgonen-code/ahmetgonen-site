import { test } from "node:test";
import assert from "node:assert/strict";
import { accounts } from "../src/finance.ts";
import { defaults, valid, countries, type Plan } from "../src/model.ts";
import { factor, initial, codes } from "../src/fx.ts";
import { simulate, setup, cells } from "../src/sector.ts";
import { layout } from "../src/layout.ts";
import { glassResult, preset } from "../src/glass.ts";
import { languages, messages, type Language } from "../src/messages.ts";
import { words } from "../src/words.ts";
import { legal } from "../src/legal.ts";
import { financeWords } from "../src/financeWords.ts";
const close = (x: number, y: number) =>
  assert.ok(Math.abs(x - y) < 1e-7 * Math.max(1, Math.abs(y)), x + " vs " + y);
test("independent monthly reference and excluded startup cost", () => {
  const p = { ...defaults(), tax: 20, burden: 10, license: 1 };
  const model = (sales: number) =>
    accounts(
      p,
      [0, 3000, 0, 24000, 10000, 500, 1000, 500, 300, 200, 0, 0, 0],
      1000,
      sales,
      890,
    );
  const a = model(3000);
  assert.equal(a.capex, 39000);
  assert.equal(a.outlay, 39500);
  assert.equal(a.depreciation, 200);
  assert.equal(a.opex, 2000);
  assert.equal(a.cash, 1000);
  assert.equal(a.profit, 800);
  assert.equal(a.net, 640);
  assert.equal(a.netCash, 840);
  assert.equal(a.payback, 39.5);
  assert.equal(model(2100).cash, 100);
  for (const sales of [0, 2000, 2100, 2200])
    assert.equal(model(sales).payback, null);
});
test("bad assumptions and missing fields", () => {
  for (const k of ["stoppage", "license", "burden"])
    for (const bad of [-1, 101, NaN, Infinity, null])
      assert.ok(!valid({ ...defaults(), [k]: bad }));
  assert.equal(valid({} as Plan), false);
  assert.throws(() => glassResult(defaults(), preset(defaults())));
  const q = initial("EUR");
  q.edited.EUR = "bad";
  assert.equal(factor("TRY", q), null);
});
test("eight full dictionaries and legal notices", () => {
  for (const lang of Object.keys(languages) as Language[]) {
    assert.deepEqual(
      Object.keys(messages[lang]).sort(),
      Object.keys(messages.tr).sort(),
    );
    for (const d of [messages[lang], words(lang), financeWords(lang)])
      assert.ok(
        Object.values(d).every((x) => typeof x === "string" && x.trim()),
      );
    assert.ok(legal[lang].includes("INDUSTRY 5.5"));
  }
});
const run = (p: Plan) =>
  p.plant === 2 ? glassResult(p, preset(p)) : simulate(p, setup(p));
for (let i = 0; i < 5; i++) {
  test(
    "sector " +
      i +
      ": 8 countries × 8 reports; independent cost and mass checks",
    () => {
      for (const [j, c] of countries.entries()) {
        const p = { ...defaults(j, i), tax: 25, burden: 12 };
        const m = run(p);
        close(
          m.capex,
          m.land +
            m.building +
            m.machines +
            m.digital +
            m.robot +
            m.panels +
            m.environment,
        );
        close(
          m.outlay,
          m.investments.reduce((x, y) => x + y),
        );
        close(m.balance, p.capital - m.outlay);
        close(
          m.land,
          (i === 2 ? preset(p).land : setup(p).values.land!) *
            c.site *
            c.fx *
            0.1,
        );
        close(
          m.opex,
          m.labor +
            m.materials +
            m.energy +
            m.maintenance +
            m.logistics +
            m.software +
            ("utilities" in m ? m.utilities : 0),
        );
        close(m.profit, m.revenue - m.opex - m.depreciation);
        close(m.netCash!, m.net! + m.depreciation);
        close(m.roi, (1200 * m.profit) / m.outlay);
        if (m.profit <= 0) assert.equal(m.payback, null);
        else close(m.payback!, m.outlay / m.cash);
        assert.ok(m.units <= p.capacity);
        if ("gross" in m)
          assert.ok(
            m.units <= m.gross && m.gross <= m.limit && m.limit <= m.nominal,
          );
        else assert.ok(m.sale <= m.actual && m.actual <= m.annual);
        for (const code of codes) {
          const rate = factor(c.currency, initial(code))!;
          close(m.outlay * rate * factor(code, initial(c.currency))!, m.outlay);
          close((m.profit * rate * 1200) / (m.outlay * rate), m.roi);
        }
      }
    },
  );
  test(
    "sector " + i + ": downtime, AI cost, staffing, panels and robot",
    () => {
      const p = defaults(0, i);
      const stopped = run({ ...p, stoppage: 100 });
      assert.equal(stopped.units, 0);
      assert.equal(stopped.unit, null);
      assert.equal(stopped.payback, null);
      const off = { ...p, robots: 0, renewable: 0, ai: 0 };
      const a = run(off),
        b = run(p);
      assert.equal(a.solar + a.panels + a.software + a.digital + a.robot, 0);
      assert.ok(
        b.solar > 0 &&
          b.robot > 0 &&
          b.digital > 0 &&
          b.software > 0 &&
          b.stopped < a.stopped,
      );
      assert.ok(run({ ...p, staff: p.staff + 1 }).labor > b.labor);
      assert.ok(
        run({ ...p, capacity: 1, ai: 100, license: 100 }).profit <
          run({ ...p, capacity: 1, ai: 0 }).profit,
      );
      for (const z of [off, p]) {
        const items = i === 2 ? layout(z, preset(z)) : cells(z, setup(z));
        for (const k of ["robots", "ai", "solar"])
          assert.equal(
            items.some((o) => o.kind === k),
            z === p,
          );
      }
    },
  );
}
test("glass: optional assets agree with model and no duplicate CAPEX", () => {
  const p = defaults(0, 2),
    g = preset(p);
  const base = glassResult(p, g);
  for (const k of ["filter", "heat", "stack"] as const) {
    const h = { ...g, [k]: 0 };
    assert.ok(glassResult(p, h).capex < base.capex);
    assert.ok(!layout(p, h).some((o) => o.kind === k));
  }
  const h = { ...g, warehouse: 900, land: 11000, stack: 3, furnace: 2 };
  const out = glassResult(p, h);
  assert.ok(
    out.stock > base.stock &&
      out.building > base.building &&
      out.land > base.land,
  );
  for (const k of ["stack", "furnace", "line", "forming", "anneal"] as const)
    assert.equal(layout(p, h).filter((o) => o.kind === k).length, h[k]);
});
