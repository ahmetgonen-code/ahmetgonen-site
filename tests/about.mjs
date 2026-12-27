import { mkdirSync } from "node:fs";
mkdirSync(".cache", { recursive: true });
process.env.TEMP = process.env.TMP = process.cwd() + "/.cache";
import { chromium } from "playwright-core";
import { preview } from "vite";
import assert from "node:assert/strict";
const server = await preview({ preview: { host: "127.0.0.1", port: 4232 } });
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

  const toggle = page.locator('[aria-controls="about-vision"]');
  const height = () =>
    page
      .locator("#about-vision")
      .evaluate((el) => el.getBoundingClientRect().height);
  for (const width of [360, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    await click("INDUSTRY 5.5 Hakkında");
    for (const lang of ["tr", "en", "zh"]) {
      await page.selectOption("header select", lang);
      assert.equal(await height(), 0);
      const label = await toggle.innerText();
      await toggle.click();
      await page.waitForFunction(
        () =>
          getComputedStyle(document.querySelector("#about-vision")).opacity ===
          "1",
      );
      await page
        .locator("#about-vision")
        .evaluate((el) =>
          Promise.all(el.getAnimations().map((a) => a.finished)),
        );
      assert.ok((await height()) > 30);
      assert.notEqual(await toggle.innerText(), label);
      assert.equal(await toggle.getAttribute("aria-expanded"), "true");
      await fit();
      await toggle.click();
      await page.waitForFunction(
        () =>
          document.querySelector("#about-vision").getBoundingClientRect()
            .height === 0,
      );
      assert.equal(await toggle.innerText(), label);
    }
    await page.selectOption("header select", "tr");
    await click("Geri");
    await page.emulateMedia({ reducedMotion: "reduce" });
  }
  assert.deepEqual(errors, []);
  console.log("About OK");
} finally {
  await browser?.close();
  server.httpServer.close();
}
