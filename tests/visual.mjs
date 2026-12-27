import { mkdirSync } from "node:fs";
mkdirSync(".cache", { recursive: true });
process.env.TEMP = process.env.TMP = process.cwd() + "/.cache";
import { chromium } from "playwright-core";
import { preview } from "vite";
import assert from "node:assert/strict";
const server = await preview({ preview: { host: "127.0.0.1", port: 4187 } });
let browser;
try {
  browser = await chromium.launch({
    channel: "msedge",
    headless: true,
    chromiumSandbox: true,
    args: ["--enable-precise-memory-info"],
  });
  const page = await browser.newPage();
  page.setDefaultTimeout(4000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const url = server.resolvedUrls.local[0];
  const requests = new Set();
  page.on("request", (r) => {
    requests.add(r.url());
    if (!r.url().startsWith(url) && !r.url().startsWith("data:"))
      errors.push(r.url());
  });
  page.on("response", (r) => {
    if (r.status() >= 400) errors.push(r.url());
  });
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text().slice(0, 120));
  });
  await page.goto(url);
  const click = (label) =>
    page.getByRole("button", { name: label }).first().click();
  const check = page.getByRole("checkbox");
  const fit = async () =>
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    );
  page.setDefaultTimeout(15000);

  await check.check();
  await click("Kabul Et");
  const home = () =>
    page.getByRole("button", { name: "INDUSTRY 5.5", exact: true }).click();
  const choose = async (i) => {
    await click("Yeni Simülasyon");
    await click("Türkiye");
    await page.locator(".choices button").nth(i).click();
    await page.locator("canvas").waitFor();
  };

  await choose(2);
  const viewport = page.locator(".viewport");
  const capture = async () => {
    await page.waitForTimeout(330);
    return viewport.screenshot();
  };
  await page.waitForTimeout(700);
  await capture();
  for (const [k, n] of Object.entries({
    land: 22000,
    area: 7100,
    furnace: 2,
    stack: 3,
    shared: 1,
    forming: 3,
    anneal: 3,
    line: 3,
    robots: 0,
    renewable: 0,
    warehouse: 1200,
    filter: 0,
    heat: 0,
    ai: 0,
  })) {
    if (k === "shared") await click("Kuş bakışı");
    const input = page.locator("[name=" + k + "]");
    const before = await capture();
    const price = await page.locator(".budget").innerText();
    if (k === "shared") await input.selectOption(String(n));
    else await input.fill(String(n));
    assert.notEqual(
      await page.locator(".budget").innerText(),
      price,
      k + " cost",
    );
    assert.ok(!(await capture()).equals(before), k + " visual");
    console.log(k, "OK");
  }
  const open = await capture();
  await click("Çatı");
  assert.ok(!(await capture()).equals(open));
  for (const i of [0, 1, 3, 4]) {
    await home();
    await choose(i);
    await page.waitForTimeout(700);
    for (const [k, n] of Object.entries({
      land: 16000,
      area: 4000,
      lines: 2,
      robots: 0,
      renewable: 0,
      ai: 0,
      ...(i === 0 ? { recycle: 0 } : i === 1 ? { hygiene: 0 } : {}),
    })) {
      const before = await capture();
      const price = await page.locator(".budget").innerText();
      await page.fill("[name=" + k + "]", String(n));
      assert.notEqual(
        await page.locator(".budget").innerText(),
        price,
        i + " " + k + " cost",
      );
      assert.ok(!(await capture()).equals(before), i + " " + k + " visual");
    }
    console.log("sector", i, "OK");
  }
  assert.deepEqual(errors, []);
} finally {
  await browser?.close();
  server.httpServer.close();
}
