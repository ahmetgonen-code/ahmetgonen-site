import { mkdirSync } from "node:fs";
mkdirSync(".cache", { recursive: true });
process.env.TEMP = process.env.TMP = process.cwd() + "/.cache";
import { chromium } from "playwright-core";
import { preview } from "vite";
import assert from "node:assert/strict";
const server = await preview({ preview: { host: "127.0.0.1", port: 4231 } });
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
  const url = process.env.LOCAL_V2
    ? "http://127.0.0.1:5173/"
    : server.resolvedUrls.local[0];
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

  const mode = (m) =>
    page
      .locator(".v2-modes")
      .getByRole("button", { name: m, exact: true })
      .click();
  for (const width of [360, 850, 1280]) {
    await page.setViewportSize({ width, height: 850 });
    await fit();
    assert.equal(
      await page.locator(".hero .v2-modes button:visible").count(),
      3,
    );
    assert.ok(
      await page
        .locator(".hero .v2-modes button")
        .evaluateAll((nodes) =>
          nodes.every((n) => n.scrollWidth <= n.clientWidth),
        ),
    );
  }
  await mode("EXPRESS");
  await page.screenshot({ path: ".cache/v2home.png" });
  await click("Nasıl Yapılır");
  for (const lang of ["en", "de", "ja", "zh", "fr", "es", "ar", "tr"]) {
    await page.selectOption("header select", lang);
    assert.ok((await page.innerText(".mode-instructions")).length > 30);
    assert.equal(await page.locator(".v2-guide dt:visible").count(), 6);
    await fit();
  }
  await page.screenshot({ path: ".cache/v2help.png" });
  await click("Geri");
  assert.equal(
    await page.innerText(".v2-modes [aria-pressed=true]"),
    "EXPRESS",
  );
  await mode("PROFESSIONAL");
  await click("Yeni Simülasyon");
  assert.equal(
    await page.innerText(".v2-modes [aria-pressed=true]"),
    "PROFESSIONAL",
  );
  await mode("EXPERT");
  await click("Türkiye");
  await page.locator(".choices button").nth(2).click();
  await page.locator("canvas").first().waitFor();
  await page.fill("[name=staff]", "59");
  await page.click(".economy summary");
  await page.fill("[name=econ-plot]", "1720");
  await page.fill("[name=capacity]", "350000");
  await page.selectOption("[name=market]", "2");
  await page.fill("[name=domesticShare]", "60");
  await page.setViewportSize({ width: 360, height: 800 });
  await mode("EXPRESS");
  assert.equal(await page.locator("[name=staff]").count(), 0);
  await page.fill("[name=capital]", "288000000");
  await page.click(".v2-modes summary");
  const translations = new Set();
  for (const lang of ["en", "de", "ja", "zh", "fr", "es", "ar", "tr"]) {
    await page.selectOption("header select", lang);
    translations.add(await page.innerText(".v2-guide"));
    assert.equal(await page.locator(".v2-guide dt").count(), 6);
    await fit();
  }
  assert.equal(translations.size, 8);
  await page.click(".v2-modes summary");
  await mode("PROFESSIONAL");
  await fit();
  assert.equal(await page.inputValue("[name=staff]"), "59");
  assert.equal(await page.inputValue("[name=econ-plot]"), "1720");
  await mode("EXPERT");
  await page.locator("canvas").first().waitFor();
  await fit();
  assert.equal(await page.inputValue("[name=capital]"), "288000000");
  assert.equal(await page.inputValue("[name=exportShare]"), "40");
  await mode("EXPRESS");
  await page.click("form .primary");
  const metrics = () => page.locator(".metrics").last().innerText();
  const base = await metrics();
  assert.ok(base.length > 60);
  for (const m of ["PROFESSIONAL", "EXPERT", "EXPRESS"]) {
    await mode(m);
    assert.equal(await metrics(), base);
    await fit();
  }
  assert.deepEqual(errors, []);
  console.log("V2 modes OK");
} finally {
  await browser?.close();
  server.httpServer.close();
}
