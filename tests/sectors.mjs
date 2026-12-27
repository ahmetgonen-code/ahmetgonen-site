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
  });
  const page = await browser.newPage();
  page.setDefaultTimeout(4000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(server.resolvedUrls.local[0]);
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
  await page.addInitScript(() => {
    const proto = WebGL2RenderingContext.prototype,
      clear = proto.clear;
    window.framesDrawn = 0;
    proto.clear = function (mask) {
      if (
        mask & this.COLOR_BUFFER_BIT &&
        !this.getParameter(this.FRAMEBUFFER_BINDING)
      )
        window.framesDrawn++;
      return clear.call(this, mask);
    };
  });
  await page.reload();
  await check.check();
  await click("Kabul Et");
  for (const i of [0, 1, 3, 4]) {
    await page.setViewportSize({ width: 1366, height: 900 });
    await click("Yeni Simülasyon");
    await click("Türkiye");
    const start = Date.now();
    await page.locator(".choices button").nth(i).click();
    await page.locator("canvas").waitFor();
    const ready = Date.now() - start;
    await page.waitForTimeout(900);
    const shot = page.locator(".viewport");
    await shot.screenshot({ path: ".cache/site" + i + ".png" });
    const amount = await page.locator(".budget").innerText();
    await page.fill("[name=lines]", "2");
    assert.notEqual(await page.locator(".budget").innerText(), amount);
    await page.selectOption("[name=machine]", "1");
    await click("Hareket");
    const a = await shot.screenshot();
    const fps = await page.evaluate(async () => {
      let start = performance.now(),
        n = window.framesDrawn;
      return await new Promise((resolve) => {
        const tick = (now) => {
          if (now - start < 1300) requestAnimationFrame(tick);
          else
            resolve(
              Math.round(((window.framesDrawn - n) * 1000) / (now - start)),
            );
        };
        requestAnimationFrame(tick);
      });
    });
    assert.ok(!a.equals(await shot.screenshot()));
    console.log({ i, ready, fps });
    assert.ok(fps > 0);
    await click("Hareket");
    await click("Çatı");
    await click("Gece");
    await click("İç görünüm");
    await click("Tesis planı");
    await page.locator(".map").waitFor();
    await page.setViewportSize({ width: 360, height: 800 });
    for (const lang of ["de", "en", "ja", "ar", "fr", "es", "zh", "tr"]) {
      await page.locator("header select").selectOption(lang);
      await fit();
      assert.ok(
        !(await page.locator(".studio").innerText()).includes("undefined"),
      );
    }
    await page.selectOption("[name=report]", "EUR");
    await click("Finansal");
    await click("Simülasyonu kaydet");
    await page.reload();
    await click("Simülasyona Devam");
    await page.locator(".row button").first().click();
    assert.equal(await page.inputValue("[name=report]"), "EUR");
    await click("Geri");
    assert.equal(await page.inputValue("[name=lines]"), "2");
    await page.reload();
  }
  assert.deepEqual(errors, []);
} finally {
  await browser?.close();
  server.httpServer.close();
}
