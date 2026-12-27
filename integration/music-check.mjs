import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { mkdirSync } from "node:fs";
mkdirSync(".cache", { recursive: true });
process.env.TEMP = process.env.TMP = process.cwd() + "/.cache";
const url = "http://127.0.0.1:4176/";
for (const touch of [false, true]) {
  const browser = await chromium.launch({
    channel: "msedge",
    headless: true,
    chromiumSandbox: true,
    args: [
      "--autoplay-policy=" +
        (touch
          ? "document-user-activation-required"
          : "no-user-gesture-required"),
    ],
  });
  try {
    const p = await browser.newPage({
      hasTouch: touch,
      isMobile: touch,
      viewport: touch
        ? { width: 360, height: 780 }
        : { width: 1280, height: 800 },
    });
    p.setDefaultTimeout(6500);
    await p.route("https://**", (r) => r.abort());
    if (touch)
      await p.addInitScript(() => {
        localStorage.setItem("ahmetgonen.music.volume", "77");
        sessionStorage.setItem("ahmetgonen.music.paused", "yes");
      });
    await p.goto(url);
    const audio = p.locator("#music-audio");
    if (touch) {
      assert.equal(await audio.evaluate((a) => a.paused), true);
      await p.locator(".start-sound").tap();
    }
    await p.waitForFunction(
      () => document.querySelector("#music-audio").currentTime > 0.3,
    );
    assert.equal(await audio.evaluate((a) => a.volume), 0.05);
    await p.locator("#site-music summary").click();
    await p.locator("#music-play").click();
    await p.locator("#theme-toggle").click();
    assert.equal(await audio.evaluate((a) => a.paused), true);
    await p.locator("#music-volume").evaluate((el) => {
      el.value = "65";
      el.dispatchEvent(new Event("input"));
    });
    await p.reload();
    assert.equal(await audio.evaluate((a) => a.volume), 0.05);
    if (touch && (await audio.evaluate((a) => a.paused)))
      await p.locator("#portrait-frame").tap();
    await p.waitForFunction(
      () => !document.querySelector("#music-audio").paused,
    );
    console.log(
      touch ? "Mobile first tap OK" : "Desktop autoplay OK",
      "pause, reload, resume OK",
    );
  } finally {
    await browser.close();
  }
}
