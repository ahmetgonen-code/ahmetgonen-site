import { chromium, devices } from "playwright-core";
import { preview } from "vite";
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
mkdirSync(".cache", { recursive: true });
process.env.TEMP = process.env.TMP = process.cwd() + "/.cache";
const server = await preview({ preview: { host: "127.0.0.1", port: 4246 } });
let browser;
try {
  browser = await chromium.launch({
    channel: "msedge",
    headless: true,
    chromiumSandbox: true,
  });
  for (const [device, index] of [
    ["Galaxy S9+", 0],
    ["Pixel 7", 1],
    ["iPhone 13 Mini", 2],
  ]) {
    const page = await browser.newPage({ ...devices[device] });
    page.setDefaultTimeout(12000);
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    const fit = async () =>
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        device,
      );
    await page.goto(server.resolvedUrls.local[0]);
    await fit();
    await page.getByRole("checkbox").check();
    await page.locator(".primary").tap();
    await page.locator(".hero .v2-modes button").nth(index).tap();
    await fit();
    await page.locator("nav .primary").tap();
    await page.locator(".choices button").first().tap();
    await page.locator(".choices button").nth(index).tap();
    await fit();
    await page.locator("form .primary").tap();
    const rating = page.locator(".rate-toggle");
    await rating.tap();
    await page.locator(".rating").waitFor();
    if (index) {
      await rating.tap();
      await page.selectOption("[name=horizon]", "1");
      await page.locator("[data-step='12']").tap();
      await rating.tap();
    }
    await page.locator(".rating label").nth(3).tap();
    assert.equal(await page.locator(".lit").count(), 4);
    await fit();
    await page.setViewportSize(devices[device + " landscape"].viewport);
    await fit();
    assert.equal(await page.locator(".lit").count(), 4);
    assert.deepEqual(errors, []);
    console.log(device, "OK");
    await page.close();
  }
} finally {
  await browser?.close();
  server.httpServer.close();
}
