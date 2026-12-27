import { mkdirSync } from "node:fs";
mkdirSync(".cache", { recursive: true });
process.env.TEMP = process.env.TMP = process.cwd() + "/.cache";
import { chromium } from "playwright-core";
import { preview } from "vite";
import assert from "node:assert/strict";
const server = await preview({ preview: { host: "127.0.0.1", port: 4202 } });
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

  const report = (code) => page.selectOption("[name=report]", code);
  const value = async (name) =>
    Number(await page.inputValue("[name=" + name + "]"));
  for (const i of [1, 3, 4]) {
    await choose(i);
    const raw = await value("raw");
    await report("USD");
    assert.ok(
      Math.abs((await value("raw")) - raw / (await value("fxTRY"))) < 1e-7,
    );
    await home();
  }
  await choose(0);
  await page.click(".economy summary");
  await page.fill("[name=econ-salary]", "45000");
  assert.equal(await page.inputValue("[name=wage]"), "45000");
  await home();
  await choose(2);
  await report("USD");
  await page.click(".economy summary");
  const rate = await value("fxTRY");
  assert.equal(
    await value("econ-minimum"),
    Number((33030 / rate).toPrecision(14)),
  );
  assert.ok(await page.locator("main > section > .economy").count());
  assert.doesNotMatch(
    await page
      .locator("main > section > :not(.exchange)")
      .evaluateAll((nodes) => nodes.map((n) => n.innerText).join(" ")),
    /\bTRY\b/,
  );
  for (const [name, expected] of Object.entries({
    "econ-electricity": 0.12,
    "econ-plot": 40,
    "econ-construction": 400,
    "econ-salary": 1400,
    raw: 1500,
    capital: 5670000,
    equipment: 2100000,
    area: 4200,
  }))
    assert.ok(Math.abs((await value(name)) - expected) < 1e-5);
  await page.fill("[name=econ-salary]", "1550.25");
  await report("EUR");
  assert.ok(
    Math.abs((await value("econ-salary")) - 1550.25 * (await value("fxEUR"))) <
      1e-6,
  );
  await report("TRY");
  assert.ok(Math.abs((await value("econ-salary")) - 1550.25 * rate) < 1e-6);
  await page.click("[data-reference=inflation]");
  await page.click("[data-reference=tax]");
  await page.click("[data-reference=minimum]");
  assert.equal(await page.inputValue("[name=tax]"), "25");
  await page.fill("[name=econ-plot]", "-5");
  assert.ok(await page.isDisabled(".primary"));
  await page.fill("[name=econ-plot]", "100");
  await page.click(".exchange summary");
  await page.click("[data-refresh=fx]");
  await page.locator("[data-refresh=fx]:enabled").waitFor();
  assert.equal(Number(await page.inputValue("[name=fxTRY]")), rate);
  await page.setViewportSize({ width: 360, height: 780 });
  for (const lang of ["zh", "de", "ja", "ar", "fr", "es", "en", "tr"]) {
    await page.selectOption("header select", lang);
    await fit();
    assert.doesNotMatch(
      await page.locator(".economy").innerText(),
      /NaN|undefined|Infinity/,
    );
  }
  await page.setViewportSize({ width: 1280, height: 850 });
  await page.locator(".economy").screenshot({ path: ".cache/economy.png" });
  await click("Finansal");
  assert.equal(await page.inputValue("[name=fund-inflation]"), "34.9");
  assert.equal(await page.inputValue("[name=fund-tax]"), "25");
  await report("USD");
  await page.fill("[name=fund-loan]", "500");
  await report("TRY");
  assert.ok(Math.abs((await value("fund-loan")) - 500 * rate) < 1e-7);
  await report("USD");
  await click("Simülasyonu kaydet");
  await page.reload();
  await click("Simülasyona Devam");
  await page.locator(".row button").first().click();
  await page.click(".economy summary");
  assert.equal(await value("fund-loan"), 500);
  await report("TRY");
  assert.ok(Math.abs((await value("econ-salary")) - 1550.25 * rate) < 1e-6);
  assert.equal(await page.inputValue("[name=econ-plot]"), "100");
  assert.deepEqual(errors, []);
  console.log("Economy OK");
} finally {
  await browser?.close();
  server.httpServer.close();
}
