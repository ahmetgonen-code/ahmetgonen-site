import { test } from "node:test";
import assert from "node:assert/strict";
import { setup, simulate, cells, fields, type Key } from "../src/sector.ts";
import { defaults } from "../src/model.ts";
import { sectorWords } from "../src/sectorWords.ts";
import { languages, type Language } from "../src/messages.ts";
for (const lang of Object.keys(languages))
  test(lang + " labels", () =>
    assert.ok(Object.values(sectorWords(lang as Language)).every(Boolean)),
  );
for (const i of [0, 1, 3, 4]) {
  const p = defaults(0, i),
    s = setup(p);
  const change = (values: Partial<Record<Key, number>>) => ({
    ...s,
    values: { ...s.values, ...values },
  });
  test(i + " capacity and costs", () => {
    const m = simulate(p, s);
    const people = Math.round(p.staff * 0.75);
    const coverage = Math.min(
      1,
      people / (p.staff * 0.738),
      0.75 + (0.25 * (p.staff - people)) / (p.staff * 0.27),
    );
    assert.equal(m.operators, people);
    assert.ok(simulate(p, change({ wage: 1 })).labor < m.labor);
    const rate = (
      { 0: 90, 1: 900, 3: 15000 / 80, 4: 300 } as Record<number, number>
    )[i];
    assert.equal(
      m.limit,
      Math.floor(
        (rate *
          176 *
          coverage *
          (0.68 + 0.09 * 0.6 + 0.08 * 0.3 + 0.07 * 0.2 * 0.6) *
          (1 - 0.06 * (1 - 0.2 * 0.2 * 0.6 * coverage))) /
          0.94,
      ),
    );
    assert.ok(m.units > 0 && m.units <= p.capacity);
    assert.ok(simulate(p, change({ cycle: 500 })).limit < m.limit);
    assert.ok(simulate(p, change({ lines: 2 })).capex > m.capex);
    assert.ok(
      Math.abs(
        m.opex -
          (m.materials +
            m.energy +
            m.labor +
            m.maintenance +
            m.logistics +
            m.utilities +
            m.software),
      ) < 1e-5,
    );
    assert.equal(m.profit, m.revenue - m.opex - m.depreciation);
    assert.ok(simulate(p, change({ price: 0 })).profit < 0);
    assert.ok(simulate({ ...p, renewable: 0 }, s).energy > m.energy);
    assert.ok(simulate({ ...p, staff: 1 }, s).limit < m.limit);
    assert.ok(simulate({ ...p, robots: 100 }, s).maintenance > m.maintenance);
    assert.throws(() => simulate(p, change({ land: 400 })));
    for (const k of fields(s.sector))
      assert.throws(() => simulate(p, change({ [k]: NaN })));
  });
  test(i + " all countries and max layout", () => {
    for (let j = 0; j < 8; j++) {
      const plan = defaults(j, i),
        out = simulate(plan, setup(plan));
      assert.ok(
        out.sustainability >= 0 &&
          out.sustainability <= 100 &&
          out.synergy <= 100,
      );
      assert.ok(
        Object.values(out)
          .filter((x) => typeof x === "number")
          .every(Number.isFinite),
      );
    }
    const l = cells(p, change({ lines: 3 }));
    for (const [index, a] of l.entries())
      for (const b of l.slice(index + 1))
        assert.ok(
          Math.abs(a.x - b.x) * 2 >= a.w + b.w ||
            Math.abs(a.z - b.z) * 2 >= a.d + b.d,
          a.kind + b.kind,
        );
  });
}
