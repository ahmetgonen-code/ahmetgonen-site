import { test } from "node:test";
import assert from "node:assert/strict";
import { codes, initial, factor } from "../src/fx.ts";
test("64 currency pairs round trip", () => {
  for (const a of codes)
    for (const b of codes)
      assert.ok(
        Math.abs(factor(a, initial(b))! * factor(b, initial(a))! - 1) < 1e-12,
      );
});
test("INR to USD and EUR", () => {
  assert.equal(850 * factor("INR", initial("USD"))!, 10);
  assert.equal(850 * factor("INR", initial("EUR"))!, 9);
});
test("missing and invalid", () => {
  for (const n of [0, -1, Infinity, NaN, undefined]) {
    const q = initial("EUR");
    q.rates.EUR = n!;
    assert.equal(factor("TRY", q), null);
  }
});
