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
  const heap = async () =>
    page.evaluate(() =>
      Math.round(performance.memory.usedJSHeapSize / 1048576),
    );
  const initial = await heap();
  const readings = [];
  for (const i of [2, 0, 1, 3, 4, 2, 0, 1, 3, 4]) {
    await choose(i);
    await page.waitForTimeout(450);
    readings.push(await heap());
    await home();
    assert.equal(await page.locator("canvas").count(), 0);
  }
  console.log("JS MiB", initial, readings, await heap(), "URLs", requests.size);
  await choose(2);
  await page.locator("form details summary").click();
  await page.fill("[name=burden]", "-1");
  assert.ok(await page.locator(".primary").isDisabled());
  await page.fill("[name=burden]", "20");
  await page.fill("[name=license]", "1");
  await page.fill("[name=stoppage]", "100");
  await page.fill("[name=tax]", "20");
  await click("Finansal");
  assert.ok(
    (await page.locator(".metrics:not(.process)").innerText()).includes(
      "Geri ödeme yok",
    ),
  );
  await page.locator("details.audit summary").click();
  await page.setViewportSize({ width: 360, height: 780 });
  for (const lang of ["zh", "en", "de", "es", "fr", "ja", "ar", "tr"]) {
    await page.locator("header select").selectOption(lang);
    await fit();
    assert.ok(
      !/NaN|Infinity|undefined/.test(await page.locator("main").innerText()),
    );
  }
  await click("Simülasyonu kaydet");
  const saved = await page.evaluate(() =>
    localStorage.getItem("industry55.records"),
  );
  assert.equal(JSON.parse(saved)[0].plan.burden, 20);
  await page.reload();
  await click("Simülasyona Devam");
  await page.locator(".row button").first().click();
  await page.evaluate(() => localStorage.setItem("industry55.records", "[]"));
  await click("Simülasyonu kaydet");
  await page.locator("[role=alert]").first().waitFor();
  assert.equal(
    await page.evaluate(() => localStorage.getItem("industry55.records")),
    "[]",
  );
  for (const broken of [
    "{",
    "null",
    JSON.stringify([
      {
        ...JSON.parse(saved)[0],
        quotes: { ...JSON.parse(saved)[0].quotes, edited: { EUR: "invalid" } },
      },
    ]),
  ]) {
    await page.evaluate(
      (v) => localStorage.setItem("industry55.records", v),
      broken,
    );
    await page.reload();
    await page.locator("[role=alert]").first().waitFor();
    assert.equal(
      await page.evaluate(() => localStorage.getItem("industry55.records")),
      broken,
    );
  }
  await page.evaluate(
    (v) => localStorage.setItem("industry55.records", v),
    saved,
  );
  await page.reload();
  await click("Simülasyona Devam");
  await page.locator(".row button").first().click();
  await page.evaluate(() => {
    Storage.prototype.setItem = () => {
      throw new DOMException("full", "QuotaExceededError");
    };
  });
  await click("Simülasyonu kaydet");
  await page.locator("[role=alert]").first().waitFor();
  assert.equal(
    await page.evaluate(() => localStorage.getItem("industry55.records")),
    saved,
  );
  assert.deepEqual(errors, []);
  console.log("QA OK", requests.size);
} finally {
  await browser?.close();
  server.httpServer.close();
}
