import { mkdirSync } from "node:fs";
mkdirSync(".cache", { recursive: true });
process.env.TEMP = process.env.TMP = process.cwd() + "/.cache";
import { chromium } from "playwright-core";
import { preview } from "vite";
import assert from "node:assert/strict";
const server = await preview({ preview: { host: "127.0.0.1", port: 4201 } });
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

  for (const i of [0, 1, 3, 4, 2]) {
    await choose(i);
    const market = page.locator("[name=market]");
    assert.equal(await market.locator("option").count(), 3);
    await market.selectOption({ label: "İhracat + İç pazar" });
    assert.equal(await market.inputValue(), "2");
    const local = page.locator("[name=domesticShare]");
    const exp = page.locator("[name=exportShare]");
    assert.equal(await exp.inputValue(), "50");
    assert.ok(await exp.evaluate((e) => e.readOnly));
    for (const [a, b] of [
      ["0", "100"],
      ["100", "0"],
      ["101", ""],
      ["", ""],
      ["62.25", "37.75"],
      ["30", "70"],
    ]) {
      await local.fill(a);
      assert.equal(await exp.inputValue(), b);
    }
    if (i !== 2) await home();
  }
  for (const key of ["ai", "robots"]) {
    const input = page.locator("[data-tech=" + key + "]");
    await input.press("Home");
    assert.equal(await page.inputValue("[name=" + key + "]"), "0");
    await input.press("End");
    assert.equal(await page.inputValue("[name=" + key + "]"), "100");
  }
  await click("Finansal");
  await page.click('[data-step="1"]');
  await click("Simülasyonu kaydet");
  await page.click(".comparison summary");
  const diff = page.locator("[data-kpi=npv] td").last();
  await diff.waitFor();
  await page.click('[data-demand="1"]');
  assert.doesNotMatch(await diff.innerText(), /[1-9]/);
  await page.click('[data-demand="0.8"]');
  await page.fill("[name=alt-orders]", "-1");
  assert.ok(await page.isDisabled("[data-apply]"));
  await page.fill("[name=alt-orders]", "1300");
  assert.match(await diff.innerText(), /[1-9]/);
  assert.notEqual(await page.inputValue("[name=op-orders]"), "1300");
  await page.click(".comparison summary");
  await page.click(".comparison summary");
  assert.equal(await page.inputValue("[name=alt-orders]"), "1300");
  await page.click("[data-apply]");
  assert.equal(await page.inputValue("[name=op-orders]"), "1300");
  await page.click('[data-step="1"]');
  await page.selectOption("[name=compare-source]", { index: 1 });
  assert.match(await diff.innerText(), /[1-9]/);
  assert.equal(await page.locator("[data-annual] tbody tr").count(), 10);
  await page.selectOption("[name=horizon]", "1");
  assert.equal(await page.locator("[data-annual] tbody tr").count(), 2);
  await page.setViewportSize({ width: 360, height: 780 });
  for (const lang of ["tr", "en", "de", "fr", "es", "zh", "ja", "ar"]) {
    await page.selectOption("header select", lang);
    await fit();
    assert.doesNotMatch(
      await page.locator(".comparison").innerText(),
      /undefined|NaN|Infinity/,
    );
  }
  await page.selectOption("header select", "tr");
  await page.setViewportSize({ width: 1250, height: 860 });
  await page.locator(".comparison").screenshot({ path: ".cache/compare.png" });
  await click("Simülasyonu kaydet");
  const data = await page.evaluate(() =>
    JSON.parse(localStorage.getItem("industry55.records")),
  );
  assert.deepEqual(data[0].ledger.history[0], data[1].ledger.history[0]);
  assert.equal(data[0].ledger.history[1].sold, 1300);
  assert.deepEqual(errors, []);
  assert.equal(data[0].plan.market, 2);
  assert.equal(data[0].plan.domesticShare, 30);
  await page.reload();
  await click("Simülasyona Devam");
  await page.locator(".row button").first().click();
  await page.locator(".timebar").waitFor();
  assert.deepEqual(errors, []);
  console.log("Investments, comparisons, history, languages OK");
} finally {
  await browser?.close();
  server.httpServer.close();
}
