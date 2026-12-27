import { service } from "./server.mjs";
import { mkdirSync, writeFileSync } from "node:fs";
import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { once } from "node:events";
mkdirSync(".cache", { recursive: true });
mkdirSync("media/images", { recursive: true });
process.env.TEMP = process.env.TMP = process.cwd() + "/.cache";
const sent = [];
const server = service({
  deliver: async (data) => sent.push(data),
  loadRates: async () =>
    ["TRY", "EUR", "CNY", "INR", "AED", "GBP", "MAD"].map((quote, i) => ({
      date: new Date().toISOString().slice(0, 10),
      base: "USD",
      quote,
      rate: [40, 0.93, 7, 80, 3.67, 0.78, 10][i],
    })),
});
server.listen(0, "127.0.0.1");
await once(server, "listening");
const url = "http://127.0.0.1:" + server.address().port;
let browser;
try {
  const post = (origin) =>
    fetch(url + "/api/feedback", {
      method: "POST",
      headers: { Origin: origin, "Content-Type": "application/json" },
      body: JSON.stringify({ rating: 4, comment: "TEST" }),
    });
  assert.equal((await post("https://example.org")).status, 403);
  assert.equal((await post("https://ahmetgonen.com")).status, 200);
  assert.equal(sent.length, 1);
  assert.equal((await fetch(url + "/industry-5-5/package.json")).status, 404);
  assert.equal(
    (await fetch(url + "/api/industry-rates").then((x) => x.json())).length,
    7,
  );
  console.log("Local API contracts OK (mock mail and rates)");
  browser = await chromium.launch({
    channel: "msedge",
    headless: true,
    chromiumSandbox: true,
  });
  const page = await browser.newPage({
    viewport: { width: 1440, height: 960 },
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("response", (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });
  await page.goto(url + "/industry-5-5");
  await page.getByRole("checkbox").check();
  await page.locator(".primary").click();
  const svg = await page
    .locator(".plant")
    .evaluate((el) => new XMLSerializer().serializeToString(el));
  writeFileSync("media/images/factory.svg", svg);
  await page.screenshot({ path: "media/images/home.png", fullPage: true });
  for (const [i, name] of [
    "metal",
    "food",
    "glass",
    "electronics",
    "automotive",
  ].entries()) {
    await page.locator("nav .primary").click();
    await page.locator(".choices button").first().click();
    await page.locator(".choices button").nth(i).click();
    await page.locator(".viewer canvas[data-factory]").waitFor();
    await page.waitForTimeout(700);
    await page
      .locator(".viewport")
      .screenshot({ path: "media/images/" + name + ".png" });
    console.log(name + " OK");
    await page.locator("header button[aria-label='INDUSTRY 5.5']").click();
  }
  assert.deepEqual(errors, []);
  console.log("Local /industry-5-5/ and 5 factory views OK");
} finally {
  await browser?.close();
  server.close();
}
