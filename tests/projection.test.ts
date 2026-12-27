import { test } from "node:test";
import assert from "node:assert/strict";
import { defaults } from "../src/model.ts";
import { simulate, setup } from "../src/sector.ts";
import { glassResult, preset } from "../src/glass.ts";
import {
  advance,
  amortize,
  begin,
  project,
  validLedger,
  validTerms,
  keys,
} from "../src/timeline.ts";
import { present, irr, recovery } from "../src/returns.ts";
import { codes, factor, initial } from "../src/fx.ts";
import { timeWords } from "../src/timeWords.ts";
import { languages, type Language } from "../src/messages.ts";
const near = (a: number, b: number) =>
  assert.ok(Math.abs(a - b) < 1e-7 * Math.max(1, Math.abs(b)), a + " vs " + b);
const p = { ...defaults(0, 0), tax: 20 },
  b = simulate(p, setup(p)),
  l = begin(p);
test("loan, principal holiday, monthly interest and final close", () => {
  const schedule = amortize({
    ...l.terms,
    loan: 1200,
    term: 14,
    grace: 2,
    interest: 12,
  });
  assert.deepEqual(schedule[0], {
    month: 1,
    principal: 0,
    interest: 12,
    payment: 12,
    debt: 1200,
  });
  assert.equal(schedule[2].payment, 112);
  assert.equal(schedule[3].interest, 11);
  assert.equal(schedule.at(-1)?.debt, 0);
  near(
    schedule.reduce((s, r) => s + r.principal, 0),
    1200,
  );
  assert.equal(amortize({ ...l.terms, loan: 100, term: 1 })[0].payment, 100);
});
test("IRR including multiple, repeated and missing roots", () => {
  near(irr([-100, ...Array(11).fill(0), 110])[0], 10);
  assert.equal(irr([-100, 230, -132]).length, 2);
  near(irr([-100, 230, -132])[0], 100 * (1.1 ** 12 - 1));
  assert.deepEqual(irr([-100, -50]), []);
  assert.deepEqual(irr([0, 0]), []);
  assert.equal(irr([-1, 2, -1]).length, 1);
  near(irr([-100, ...Array(11).fill(0), 80])[0], -20);
  near(present([-100, ...Array(11).fill(0), 110], 10), 0);
  assert.equal(recovery([-100, 40, 80]), 1.75);
  assert.equal(recovery([-100, 110, -100]), null);
});
test("invalid terms, periods and storage", () => {
  for (const k of keys)
    for (const n of [NaN, undefined, Infinity])
      assert.equal(validTerms({ ...l.terms, [k]: n }), false);
  for (const changes of [
    { grace: 36 },
    { loan: -1 },
    { term: 0 },
    { term: 3.2 },
    { discount: -5 },
    { tax: 101 },
    { working: -1 },
  ])
    assert.throws(() => amortize({ ...l.terms, ...changes }));
  for (const n of [0, -1, 1.2, 61]) assert.throws(() => advance(b, l, n));
  assert.equal(validLedger({ ...l, history: [{} as never] }), false);
  assert.equal(validLedger({ ...l, years: 3 }), false);
});
test("financing independent project FCF, interest deductible and principal cash only", () => {
  const f = {
    ...l.terms,
    equity: 0,
    working: 5000,
    loan: 1200,
    term: 12,
    interest: 12,
  };
  const funded = project(b, { ...l, terms: f }),
    unfunded = project(b, { ...l, terms: { ...f, loan: 0 } });
  assert.equal(funded.openingCash, 1200 - b.outlay - 5000);
  assert.equal(funded.npv, unfunded.npv);
  const r = funded.rows[0];
  near(r.ebit, b.profit);
  near(r.ebitda, b.cash);
  near(r.beforeTax, r.ebit - 12);
  near(r.net, r.beforeTax - Math.max(0, r.beforeTax) * 0.2);
  near(r.cashFlow, r.net + r.depreciation - 100);
  near(r.cash, funded.openingCash + r.cashFlow);
  near(r.cumulative, r.fcf - funded.need);
  near(funded.npv, project(b, l).npv - 5000);
  assert.ok(funded.shortage);
});
test("advancement, changing rates forward and serializing a paused timeline", () => {
  let state = l;
  for (const n of [1, 3, 6, 12]) state = advance(b, state, n);
  assert.equal(state.history.length, 22);
  const prev = JSON.stringify(state.history);
  const next = advance(
    b,
    { ...state, terms: { ...state.terms, tax: 100, inflation: 12 } },
    1,
  );
  assert.equal(JSON.stringify(next.history.slice(0, 22)), prev);
  near(next.history[22].revenue, b.revenue * 1.12 ** (1 / 12));
  assert.equal(next.history[22].net, 0);
  assert.ok(validLedger(JSON.parse(JSON.stringify(next))));
  assert.deepEqual(
    project(b, next),
    project(b, JSON.parse(JSON.stringify(next))),
  );
  assert.equal(l.history.length, 0);
});
test("loss, zero output and no misleading payback", () => {
  const m = simulate({ ...p, stoppage: 100 }, setup(p));
  const r = project(m, l);
  assert.equal(r.rows[0].breakEven, null);
  assert.equal(r.simple, null);
  assert.equal(r.discounted, null);
  assert.equal(r.rows[0].taxCost, 0);
  assert.ok(r.rows[0].net < 0);
});
for (let i = 0; i < 5; i++)
  test("sector " + i + ", all horizons and report currencies", () => {
    const plan = { ...defaults(i, i), tax: 20 };
    const base =
      i === 2 ? glassResult(plan, preset(plan)) : simulate(plan, setup(plan));
    for (const years of [1, 5, 10, 20]) {
      const m = project(base, { ...begin(plan), years });
      assert.equal(m.rows.length, 12 * years);
      const first = m.rows[0];
      near(first.ebit, base.profit);
      assert.equal(first.produced, first.sold);
      near(first.net, base.net!);
      if (years === 20) near(m.rows[120].depreciation, base.building / 240);
      for (const code of codes) {
        const k = factor("USD", initial(code))!;
        near(
          present([-m.need * k, ...m.rows.map((r) => r.fcf * k)], 10),
          m.npv * k,
        );
      }
    }
  });
test("eight languages for projection", () => {
  for (const k of Object.keys(languages))
    assert.ok(Object.values(timeWords(k as Language)).every((v) => v?.trim()));
});
