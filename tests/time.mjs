import { mkdirSync } from "node:fs";
mkdirSync(".cache", { recursive: true });
process.env.TEMP = process.env.TMP = process.cwd() + "/.cache";
import { chromium } from "playwright-core";
import { preview } from "vite";
import assert from "node:assert/strict";
const server = await preview({ preview: { host: "127.0.0.1", port: 4199 } });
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
  await click("Finansal");
  const step = page.locator("[data-step]");
  await page.fill("[name=op-orders]", "-1");
  assert.equal(await step.count(), 0);
  await page.fill("[name=op-orders]", "75000");
  await page.fill("[name=op-target]", "100000");
  await page.selectOption("[name=horizon]", "20");
  await page.fill("[name=fund-loan]", "-1");
  assert.equal(await step.count(), 0);
  await page.fill("[name=fund-loan]", "50000");
  await page.fill("[name=fund-interest]", "12");
  for (const n of [1, 3, 6, 12]) await page.click("[data-step='" + n + "']");
  const status = page.locator(".timebar strong");
  assert.match(await status.innerText(), /22 \/ 240/);
  await page.click(".steps .auto");
  await page
    .getByText(/23 \/ 240/)
    .first()
    .waitFor();
  await page.click(".steps .auto");
  const stopped = await status.innerText();
  await page.waitForTimeout(1500);
  assert.equal(await status.innerText(), stopped);
  await page.locator(".funding summary").click();
  assert.ok(await page.isDisabled("[name=fund-loan]"));
  await page.fill("[name=fund-tax]", "30");
  await page.locator(".timeline").screenshot({ path: ".cache/projection.png" });
  await click("Simülasyonu kaydet");
  await page.reload();
  await click("Simülasyona Devam");
  await page.locator(".row button").first().click();
  assert.equal(await status.innerText(), stopped);
  assert.equal(await page.inputValue("[name=fund-tax]"), "30");
  assert.equal(await page.inputValue("[name=op-orders]"), "75000");
  const rows = await page.evaluate(
    () =>
      JSON.parse(localStorage.getItem("industry55.records"))[0].ledger.history,
  );
  assert.equal(rows[0].ops.finished, 25000);
  assert.equal(rows[0].sold, 75000);
  await page.setViewportSize({ width: 360, height: 780 });
  for (const item of await page.locator("details.ledger summary").all())
    await item.click();
  const firstRow = page
    .locator("details.ledger")
    .first()
    .locator("tbody tr")
    .first();
  assert.match(await firstRow.locator("td").first().innerText(), /^1 ✓/);
  assert.equal(await firstRow.locator("td").nth(1).innerText(), "100.000");
  assert.equal(await firstRow.locator("td").nth(2).innerText(), "75.000");
  for (const lang of ["zh", "en", "de", "es", "fr", "ja", "ar", "tr"]) {
    await page.selectOption("header select", lang);
    await fit();
    assert.doesNotMatch(
      await page.locator(".timeline").innerText(),
      /NaN|Infinity|undefined/,
    );
  }
  assert.deepEqual(errors, []);
  console.log("Timeline OK", stopped);
} finally {
  await browser?.close();
  server.httpServer.close();
}
