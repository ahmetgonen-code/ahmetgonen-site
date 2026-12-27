import { chromium } from "playwright-core";
import { preview } from "vite";
import { readFileSync, mkdirSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import assert from "node:assert/strict";
mkdirSync(".cache", { recursive: true });
process.env.TEMP = process.env.TMP = process.cwd() + "/.cache";
process.env.IND55_TEST = "1";
const server = await preview({ preview: { host: "127.0.0.1", port: 4238 } });
const url = server.resolvedUrls.local[0];
let browser;
try {
  browser = await chromium.launch({
    channel: "msedge",
    headless: true,
    chromiumSandbox: true,
  });
  const page = await browser.newPage({
    viewport: { width: 360, height: 800 },
    isMobile: true,
    hasTouch: true,
  });
  page.setDefaultTimeout(12000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const fit = async () =>
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      await page.evaluate(() =>
        [
          innerWidth,
          document.documentElement.scrollWidth,
          document.documentElement.lang,
        ].join(" "),
      ),
    );
  await page.goto(url);
  await page.getByRole("checkbox").check();
  await page.locator(".primary").tap();
  const absent = async () =>
    assert.equal(await page.locator(".rate-toggle").count(), 0);
  await absent();
  await page.locator("nav button").nth(4).tap();
  await absent();
  await page.locator("header button[aria-label='INDUSTRY 5.5']").tap();
  await page.locator("nav button").nth(1).tap();
  await page.getByRole("button", { name: /Dosyadan aç/ }).waitFor();
  await absent();
  await page.locator("header button[aria-label='INDUSTRY 5.5']").tap();
  await page.locator(".hero .v2-modes button").nth(1).tap();
  await page.locator("nav .primary").tap();
  await page.locator(".choices button").first().tap();
  await page.locator(".choices button").nth(2).tap();
  await absent();
  await fit();
  await page.locator("form .primary").tap();
  const button = page.getByRole("button", { name: "Bizi değerlendir" });
  await page.locator(".reports + .actions + .rate-toggle").waitFor();
  assert.equal(await page.locator(".feedback").isVisible(), false);
  await button.tap();
  const stars = page.locator(".rating label");
  await stars.nth(2).tap();
  await stars.nth(4).tap();
  assert.equal(await page.locator(".lit").count(), 5);
  const text = "Test 55 · görüş ✓";
  await page.fill(".feedback textarea", text);
  await button.tap();
  assert.equal(await page.locator(".feedback").isVisible(), false);
  await button.tap();
  assert.equal(await page.locator(".lit").count(), 5);
  for (const width of [320, 390, 430, 768, 1280]) {
    await page.setViewportSize({ width, height: 820 });
    for (const lang of ["en", "zh", "de", "fr", "es", "ar", "ja", "tr"]) {
      await page.selectOption("header select", lang);
      await fit();
      assert.equal(await page.inputValue("textarea"), text);
    }
  }
  await page.setViewportSize({ width: 360, height: 800 });
  await page.locator(".feedback").screenshot({ path: ".cache/feedback.png" });
  await page.route(
    "**/api/feedback",
    (r) => r.fulfill({ status: 500, body: "{}" }),
    { times: 1 },
  );
  await page.locator(".feedback button").tap();
  await page.locator(".feedback [role=alert]").waitFor();
  assert.equal(await page.inputValue("textarea"), text);
  await page.locator(".feedback button").tap();
  await page.locator(".feedback [role=status]").waitFor();
  assert.deepEqual(
    JSON.parse(
      readFileSync(join(homedir(), "Industry55-Feedback", "test.jsonl"), "utf8")
        .trim()
        .split("\n")
        .at(-1),
    ),
    { rating: 5, comment: text },
  );
  assert.deepEqual(errors, []);
  console.log("Touch, feedback, languages, mobile dashboard OK");
} finally {
  await browser?.close();
  server.httpServer.close();
}
