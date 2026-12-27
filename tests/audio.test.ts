import { test } from "node:test";
import assert from "node:assert/strict";
import {
  layers,
  preferences,
  defaults,
  spatial,
  fieldSound,
  steps,
} from "../src/soundPlan.ts";
import {
  effects,
  textures,
  render,
  type Effect,
  type Texture,
} from "../src/soundDesign.ts";
import { defaults as plan } from "../src/model.ts";
import { layout } from "../src/layout.ts";
import { preset } from "../src/glass.ts";
import { setup, cells } from "../src/sector.ts";
test("safe sound preferences", () => {
  assert.deepEqual(
    preferences({ master: -1, ui: Infinity, enabled: "off" }),
    defaults,
  );
  assert.equal(preferences({ enabled: false, master: 0 }).master, 0);
  assert.deepEqual(preferences(null), defaults);
});
test("spatial distance, stereo and orthographic zoom", () => {
  const c = {
    x: 0,
    y: 6,
    z: 100,
    rightX: 1,
    rightZ: 0,
    targetX: 0,
    targetZ: 0,
    zoom: 1,
  };
  const far = spatial(12, 0, c);
  assert.ok(far.gain < spatial(12, 0, { ...c, z: 18 }).gain);
  assert.ok(far.gain < spatial(12, 0, { ...c, zoom: 2 }).gain);
  assert.equal(far.pan, -spatial(12, 0, { ...c, rightX: -1 }).pan);
});
test("all generated sounds are finite, audible and ramped at boundaries", () => {
  for (const loop of [true, false])
    for (const name of Object.keys(loop ? textures : effects)) {
      const signal = render(name as Texture | Effect, loop);
      assert.ok(
        signal.every((x) => Number.isFinite(x) && Math.abs(x) <= 1),
        name,
      );
      assert.ok(
        signal.some((x) => Math.abs(x) > 0.04),
        name,
      );
      assert.ok(signal[0] === 0 && signal.at(-1) === 0, name);
    }
});
test("event mapping", () => {
  assert.equal(steps.length, 13);
  for (const name of [
    "land",
    "area",
    "staff",
    "ai",
    "robots",
    "renewable",
    "lines",
  ])
    assert.notEqual(fieldSound(name), "click");
});
for (let plant = 0; plant < 5; plant++)
  test("production and idle sounds " + plant, () => {
    const p = { ...plan(0, plant), robots: 0 };
    const items = plant === 2 ? layout(p, preset(p)) : cells(p, setup(p));
    const site = { plant, items, running: true, phase: 12 };
    const on = layers(site),
      idle = layers({ ...site, running: false });
    assert.ok(on.length > idle.length);
    assert.equal(new Set(on.map((v) => v.id)).size, on.length);
    assert.ok(idle.every((v) => v.bus === "ambient"));
    assert.ok(!on.some((v) => v.id.includes("/robots/")));
    assert.deepEqual(layers({ ...site, items: [] }), []);
    assert.deepEqual(layers({ ...site, phase: 9 }), idle);
    if (plant === 2) assert.ok(idle.some((v) => v.voice === "furnace"));
  });
