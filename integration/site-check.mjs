import { chromium } from "playwright-core";
import { service } from "./server.mjs";
import { mkdirSync, readdirSync } from "node:fs";
import { once } from "node:events";
import assert from "node:assert/strict";
mkdirSync(".cache", { recursive: true });
process.env.TEMP = process.env.TMP = process.cwd() + "/.cache";
const server = service({ loadRates: async () => [] });
server.listen(0, "127.0.0.1");
await once(server, "listening");
const origin = "http://127.0.0.1:" + server.address().port;
const browser = await chromium.launch({
  channel: "msedge",
  headless: true,
  chromiumSandbox: true,
});
try {
  const p = await browser.newPage({ viewport: { width: 1440, height: 950 } });
  p.setDefaultTimeout(7500);
  const errors = [];
  p.on("pageerror", (err) => errors.push(err.message));
  p.on("response", (res) => {
    if (res.url().startsWith(origin) && res.status() >= 400)
      errors.push(res.url());
  });
  await p.route("https://**", (r) => r.abort());
  const fit = async () =>
    assert.ok(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 1,
      ),
      p.url(),
    );
  const articles = readdirSync("web/articles").filter((f) =>
    f.endsWith(".html"),
  );
  assert.equal(articles.length, 27);
  const links = new Set();
  for (const path of [
    "/",
    "/en/",
    "/zh/",
    ...articles.map((f) => "/articles/" + f),
  ]) {
    await p.goto(origin + path);
    for (const url of await p.evaluate(() =>
      [
        ...document.querySelectorAll(
          "a[href],script[src],img[src],audio[src],link[href]",
        ),
      ]
        .map((a) => a.href || a.src)
        .filter((s) => s?.startsWith(location.origin)),
    ))
      links.add(url.split("#")[0]);
  }
  for (const u of links) assert.ok((await fetch(u, { method: "HEAD" })).ok, u);
  console.log("27 articles and " + links.size + " local destinations OK");
  for (const [lang, path, width] of [
    ["tr", "/", 1440],
    ["en", "/en/", 390],
    ["zh", "/zh/", 360],
  ]) {
    await p.setViewportSize({ width, height: 890 });
    await p.goto(origin + path);
    await fit();
    assert.equal(await p.locator("#articles-grid > *").count(), 9);
    await p.locator("#cta-article").click();
    await p.waitForURL(
      "**/articles/" +
        "yapay-zeka-caginda-issiz-mi-kalacagiz-" +
        lang +
        ".html",
    );
    await fit();
    assert.equal(await p.locator(".essay h2").count(), 6);
    assert.equal(await p.locator(".essay [id^=ref-]").count(), 3);
    assert.equal(await p.locator(".essay blockquote").count(), 3);
    await p.goto(origin + path);
    await p.fill("#article-search", "5.5");
    assert.ok((await p.locator("#articles-grid > :visible").count()) >= 1);
    await p.fill("#article-search", "");
    if (lang === "tr") {
      await p.locator("#portrait-frame").hover();
      await p.waitForFunction(
        () =>
          Number(
            getComputedStyle(document.querySelector(".portrait-tech")).opacity,
          ) > 0.5,
      );
      assert.equal(
        await p
          .locator(".portrait-photo")
          .evaluate((el) => getComputedStyle(el).transform),
        "none",
      );
      await p.locator("#theme-toggle").click();
      await p.locator("#theme-toggle").click();
    }
    await p.locator("#apps-title").click();
    await p.locator("#site-music summary").click();
    await p.waitForFunction(
      () => !document.querySelector("#music-audio").paused,
    );
    assert.equal(await p.inputValue("#music-volume"), "5");
    await p.locator("#music-volume").evaluate((el) => {
      el.value = "15";
      el.dispatchEvent(new Event("input"));
    });
    await p.locator("#music-play").click();
    assert.ok(await p.locator("#music-audio").evaluate((el) => el.paused));
    await p.locator("#music-play").click();
    await p.waitForFunction(
      () => document.querySelector("#music-audio").currentTime > 0.1,
    );
    await p.locator("#site-music summary").click();
    await p.locator(".application-card").scrollIntoViewIfNeeded();
    await p.waitForTimeout(500);
    await p
      .locator(".application-card")
      .screenshot({ path: "reports/apps-" + lang + ".png" });
    await p.locator(".launch-industry").click();
    await p.locator("html[lang=" + lang + "] header").waitFor();
    assert.equal(await p.locator("audio").count(), 0);
    if (lang === "tr") {
      await p.getByRole("checkbox").check();
      await p.locator(".primary").click();
    }
    await p.locator(".hero").waitFor();
    await fit();
    await p.locator("nav button").nth(4).click();
    await p.locator(".vision-article").click();
    await p.waitForURL("**/articles/industry-5-5-vizyonu-" + lang + ".html");
    await fit();
    await p.locator(".launch-industry").click();
    await p.locator(".site-back").click();
    await p.locator("#apps-title").click();
    await p.waitForURL(origin + path + "#apps");
    await p.locator("#site-music summary").click();
    await p.waitForFunction(
      () => !document.querySelector("#music-audio").paused,
    );
    console.log(lang + " · navigation, music, app, article, return OK");
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
  server.close();
}
