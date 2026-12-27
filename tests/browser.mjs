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
  assert.ok(await page.locator(".primary").isDisabled());
  await page.setViewportSize({ width: 360, height: 740 });
  for (const lang of ["en", "zh", "de", "fr", "es", "ja", "ar", "tr"]) {
    await page.locator("select").first().selectOption(lang);
    await page.waitForSelector('html[lang="' + lang + '"]');
    await fit();
    assert.equal(
      await page.locator("html").getAttribute("dir"),
      lang === "ar" ? "rtl" : "ltr",
    );
  }
  await click("Reddet");
  await click("Geri");
  await check.check();
  await click("Kabul Et");
  await fit();
  await page.setViewportSize({ width: 1366, height: 800 });
  await page.screenshot({ path: ".cache/home.png" });
  await click("Yeni Simülasyon");
  assert.equal(await page.locator(".choices button").count(), 8);
  await click("Türkiye");
  assert.equal(await page.locator(".choices button").count(), 5);
  await click("Metal");
  await page.fill("[name=capital]", "-1");
  assert.ok(await page.locator(".primary").isDisabled());
  await page.fill("[name=capital]", "123456");
  await click("Finansal");
  for (const width of [768, 360, 1366]) {
    await page.setViewportSize({ width, height: 800 });
    await fit();
  }
  await click("Simülasyonu kaydet");
  await page.evaluate(() => {
    const list = JSON.parse(localStorage.getItem("industry55.records"));
    delete list[0].quotes;
    delete list[0].sector;
    localStorage.setItem("industry55.records", JSON.stringify(list));
  });
  await page.reload();
  await click("Simülasyona Devam");
  await page.locator(".row button").first().click();
  await click("Geri");
  assert.equal(await page.inputValue("[name=capital]"), "123456");
  await page.getByRole("button", { name: "INDUSTRY 5.5", exact: true }).click();
  await click("Simülasyona Devam");
  page.on("dialog", (dialog) => dialog.accept());
  await click("Sil");
  await page.getByText("Veri yok").waitFor();
  await page.reload();
  await click("Yeni Simülasyon");
  await click("Hindistan");
  await click("Cam ambalaj");
  page.on("console", (m) => {
    if (m.type() === "error")
      console.log(m.location().url, m.text().slice(0, 250));
  });
  await page.selectOption("[name=report]", "USD");
  await page.locator(".exchange summary").click();
  await page.fill("[name=fxINR]", "0");
  assert.ok(await page.locator(".primary").isDisabled());
  await page.fill("[name=fxINR]", "80");
  await page.locator(".exchange summary").click();
  await page.fill("[name=furnace]", "2");
  await page.selectOption(".viewer select:first-child", "1");
  assert.equal(await page.locator("[name=machine]").count(), 0);
  await page.selectOption(".viewer select:first-child", "12");
  assert.equal(
    await page
      .locator("[name=machine] option")
      .filter({ hasText: "Ergitme fırını" })
      .count(),
    2,
  );
  assert.ok((await page.locator(".process").innerText()).includes("24 t/d"));
  await page.locator("canvas").waitFor({ timeout: 15000 });
  await page.waitForTimeout(1300);
  await page
    .locator(".viewer")
    .screenshot({ path: ".cache/glass.png", timeout: 12000 });
  await page.locator("canvas").press("ArrowRight");
  await page.locator("canvas").press("+");
  await click("Gece");
  await click("Çatı");
  await click("İç görünüm");
  await page.selectOption("[name=machine]", "1");
  await click("Tesis planı");
  await page.locator("svg.map").waitFor();
  await page.setViewportSize({ width: 360, height: 800 });
  await fit();
  await click("Finansal");
  await click("Simülasyonu kaydet");
  await page.reload();
  await click("Simülasyona Devam");
  await page.locator(".row button").first().click();
  assert.equal(await page.inputValue("[name=report]"), "USD");
  assert.equal(await page.inputValue("[name=fxINR]"), "80");
  await page.selectOption(".viewer select:first-child", "1");
  assert.equal(await page.locator("[name=machine]").count(), 0);
  await page.selectOption(".viewer select:first-child", "12");
  assert.equal(
    await page
      .locator("[name=machine] option")
      .filter({ hasText: "Ergitme fırını" })
      .count(),
    2,
  );
  assert.ok((await page.locator(".process").innerText()).includes("24 t/d"));
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null;
  });
  await page.reload();
  await click("Simülasyona Devam");
  await page.locator(".row button").first().click();
  await page.locator("svg.map").waitFor();
  for (const code of ["ar", "de", "en", "fr", "ja", "zh", "es", "tr"]) {
    await page.locator("header select").selectOption(code);
    await fit();
  }
  await page.evaluate(() =>
    localStorage.setItem("industry55.consent", '{"version":"0"}'),
  );
  await page.reload();
  assert.ok(await page.locator(".primary").isDisabled());
  assert.deepEqual(errors, []);
  console.log("Edge OK");
} finally {
  await browser?.close();
  server.httpServer.close();
}
