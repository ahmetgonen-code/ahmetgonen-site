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
    const Native = window.AudioContext;
    window.starts = 0;
    window.instances = 0;
    window.loops = new Set();
    window.AudioContext = class extends Native {
      constructor(...args) {
        super(...args);
        window.context = this;
        window.instances++;
      }
      createDynamicsCompressor() {
        const out = super.createDynamicsCompressor();
        window.meter = this.createAnalyser();
        window.meter.fftSize = 4096;
        out.connect(window.meter);
        return out;
      }
      createBufferSource() {
        const source = super.createBufferSource();
        const start = source.start.bind(source);
        const link = source.connect.bind(source);
        source.connect = (node) => {
          source.level = node.gain;
          return link(node);
        };
        source.start = (...args) => {
          window.starts++;
          if (source.loop) window.loops.add(source);
          source.addEventListener("ended", () => window.loops.delete(source));
          return start(...args);
        };
        return source;
      }
    };
    window.peak = () => {
      const a = new Float32Array(4096);
      window.meter.getFloatTimeDomainData(a);
      return Math.max(...a.map(Math.abs));
    };
  });
  await page.reload();
  assert.equal(await page.evaluate(() => window.instances), 0);
  await check.check();
  await click("Kabul Et");
  await page.waitForFunction(() => window.context?.state === "running");
  await click("Ayarlar");
  const speaker = page.locator("header .speaker");
  const set = async (name, n) =>
    page.locator("[name=audio-" + name + "]").fill(String(n));
  const peak = () => page.evaluate(() => window.peak());
  const totalGain = () =>
    page.evaluate(() =>
      Array.from(window.loops).reduce((sum, node) => sum + node.level.value, 0),
    );
  const loops = () => page.evaluate(() => window.loops.size);
  await page.waitForTimeout(650);
  const starts = await page.evaluate(() => window.starts);
  for (const channel of [
    "machine",
    "ambient",
    "construction",
    "ui",
    "alerts",
    "master",
  ])
    await set(channel, 65);
  assert.equal(await page.evaluate(() => window.starts), starts);
  await click("Ses testi");
  await page.waitForTimeout(350);
  const loud = await peak();
  assert.ok(loud > 0.001);
  await page.waitForTimeout(800);
  await set("master", 10);
  await click("Ses testi");
  await page.waitForTimeout(350);
  const quiet = await peak();
  assert.ok(quiet > 0 && quiet < loud * 0.45);
  console.log("Test peaks", loud, quiet);
  await speaker.click();
  await page.waitForFunction(() => window.context.state === "suspended");
  await page.reload();
  await click("Ayarlar");
  assert.equal(await page.inputValue("[name=audio-master]"), "10");
  assert.equal(await speaker.getAttribute("aria-pressed"), "false");
  assert.equal(await page.evaluate(() => window.instances), 0);
  await speaker.click();
  await click("Varsayılanlara dön");
  assert.equal(await page.inputValue("[name=audio-master]"), "35");
  await page.setViewportSize({ width: 360, height: 740 });
  for (const l of ["en", "de", "ar", "fr", "es", "zh", "ja", "tr"]) {
    await page.locator("header select").selectOption(l);
    await fit();
  }
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.locator(".preview select").selectOption("weld");
  await page.locator(".preview button").click();
  await page.waitForTimeout(410);
  assert.ok((await peak()) > 0);
  await click("Geri");
  const home = () =>
    page.getByRole("button", { name: "INDUSTRY 5.5", exact: true }).click();
  for (const i of [0, 1, 2, 3, 4]) {
    await click("Yeni Simülasyon");
    await click("Türkiye");
    await page.locator(".choices button").nth(i).click();
    await page.locator("canvas").waitFor();
    const toggle = () => click(i === 2 ? "Üretim sesi" : "Hareket");
    if (i !== 2) await toggle();
    await page.waitForTimeout(1550);
    const n = await loops(),
      far = await peak();
    assert.ok(n > 2 && far > 0);
    const distant = await totalGain();
    await click("İç görünüm");
    await page.waitForTimeout(850);
    const near = await peak();
    console.log({ i, n, far, near });
    assert.ok(near > 0 && (await totalGain()) > distant);
    await toggle();
    await page.waitForTimeout(500);
    assert.ok((await loops()) < n);
    await page.selectOption(".viewer select:first-child", "1");
    await page.waitForTimeout(1500);
    assert.equal(await loops(), 0);
    assert.equal(await peak(), 0);
    await page.selectOption(".viewer select:first-child", "12");
    await toggle();
    await page.waitForTimeout(400);
    assert.equal(await loops(), n);
    await speaker.click();
    await page.waitForFunction(() => window.context.state === "suspended");
    await speaker.click();
    await page.waitForTimeout(400);
    assert.equal(await loops(), n);
    if (i === 2) {
      await page.evaluate(() => {
        Object.defineProperty(document, "hidden", {
          configurable: true,
          value: true,
        });
        document.dispatchEvent(new Event("visibilitychange"));
      });
      await page.waitForFunction(() => window.context.state === "suspended");
      await page.evaluate(() => {
        delete document.hidden;
        document.dispatchEvent(new Event("visibilitychange"));
      });
      await page.waitForFunction(() => window.context.state === "running");
      await page.waitForTimeout(350);
      assert.equal(await loops(), n);
    }
    await home();
    await page.waitForTimeout(600);
    assert.equal(await loops(), 0);
    assert.equal(await page.evaluate(() => window.instances), 1);
  }
  const unsupported = await browser.newPage();
  unsupported.on("pageerror", (e) => errors.push(e.message));
  await unsupported.addInitScript(() => {
    window.AudioContext = undefined;
  });
  await unsupported.goto(server.resolvedUrls.local[0]);
  await unsupported.getByRole("checkbox").check();
  await unsupported.getByRole("button", { name: "Kabul Et" }).click();
  await unsupported.getByRole("button", { name: "Yeni Simülasyon" }).click();
  assert.equal(await unsupported.locator(".choices button").count(), 8);
  assert.deepEqual(errors, []);
  console.log("Audio Edge OK");
} finally {
  await browser?.close();
  server.httpServer.close();
}
