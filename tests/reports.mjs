import { PDFDocument } from "pdf-lib";
import readExcel from "read-excel-file/node";
import { readFileSync } from "node:fs";
import { mkdirSync } from "node:fs";
mkdirSync(".cache", { recursive: true });
process.env.TEMP = process.env.TMP = process.cwd() + "/.cache";
import { chromium } from "playwright-core";
import { preview } from "vite";
import assert from "node:assert/strict";
const server = await preview({ preview: { host: "127.0.0.1", port: 4236 } });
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
  page.on("console", (m) => {
    if (m.type() === "error" || m.text().includes("reload"))
      console.log(m.text().slice(0, 160));
  });
  page.on("pageerror", (e) => console.log(e.message));
  page.on("pageerror", (e) => errors.push(e.message));
  const url = process.env.LOCAL_V2
    ? "http://127.0.0.1:5173/"
    : server.resolvedUrls.local[0];
  const requests = new Set();
  page.on("request", (r) => {
    requests.add(r.url());
    if (
      !r.url().startsWith(url) &&
      !r.url().startsWith("data:") &&
      !r.url().startsWith("blob:")
    )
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

  await mode("EXPRESS");
  await click("Yeni Simülasyon");
  await click("Türkiye");
  await page.locator(".choices button").nth(2).click();
  await page.click("form .primary");
  const checkPosition = async () => {
    await page.locator(".reports + .actions").waitFor();
    assert.ok(
      await page
        .locator(".reports")
        .evaluate(
          (el) =>
            el.getBoundingClientRect().top >=
            document.querySelector(".panel > .metrics").getBoundingClientRect()
              .bottom,
        ),
    );
  };
  await checkPosition();
  await page.fill("[name=scenario]", "Demo");
  await page.fill("[name=company]", "Test 55");
  const save = async (k) => {
    const [d] = await Promise.all([
      page.waitForEvent("download", { timeout: 25000 }),
      page.click("[data-file=" + k + "]"),
    ]);
    const path = ".cache/" + d.suggestedFilename();
    await d.saveAs(path);
    console.log(k, path, readFileSync(path).length);
    return path;
  };
  const saved = await save("save");
  const json = JSON.parse(readFileSync(saved));
  assert.equal(json.record.info.company, "Test 55");
  const sheets = await readExcel(await save("excel"));
  assert.equal(sheets.length, 6);
  assert.equal(sheets[5].data.length, 61);
  assert.ok(
    Math.abs(
      sheets[5].data.slice(1, 13).reduce((v, x) => v + x[2], 0) -
        sheets[3].data[9][1],
    ) < 0.01,
  );
  const pdf = await PDFDocument.load(readFileSync(await save("pdf")));
  assert.ok(pdf.getPageCount() >= 5);
  assert.equal(await page.locator(".reports [role=alert]").count(), 0);
  await mode("EXPERT");
  assert.ok(readFileSync(await save("image")).length > 2000);

  await page.evaluate(() => {
    const append = document.body.append.bind(document.body);
    document.body.append = (...nodes) => {
      append(...nodes);
      for (const node of nodes)
        if (node.tagName === "IFRAME")
          node.contentWindow.print = () =>
            (window.printed = node.contentDocument.images.length);
    };
  });
  await page.click("[data-file=print]");
  await page.waitForFunction(() => window.printed >= 5);
  await mode("PROFESSIONAL");
  await page.setViewportSize({ width: 360, height: 800 });
  for (const lang of ["en", "zh", "de", "fr", "es", "ar", "ja", "tr"]) {
    await page.selectOption("header select", lang);
    await fit();
    await checkPosition();
    assert.equal(await page.locator(".reports button:visible").count(), 6);
  }
  await page.fill("[name=company]", "Other");
  const input = page.locator(".reports input[type=file]");
  await input.setInputFiles({
    name: "broken.ind55",
    mimeType: "application/octet-stream",
    buffer: Buffer.from("{}"),
  });
  await page.locator(".reports [role=alert]").waitFor();
  assert.equal(await page.inputValue("[name=company]"), "Other");
  page.once("dialog", (d) => d.accept());
  await input.setInputFiles(saved);
  await page.waitForFunction(
    () => document.querySelector("[name=company]").value === "Test 55",
  );
  const round = JSON.parse(readFileSync(await save("save")));
  delete round.record.date;
  delete json.record.date;
  assert.deepEqual(round, json);
  await page.selectOption("[name=report]", "USD");
  await page.click("[data-step='1']");
  const next = JSON.parse(readFileSync(await save("save")));
  assert.equal(next.record.ledger.history.length, 1);
  assert.equal(next.record.quotes.report, "USD");
  await page.selectOption("header select", "zh");
  await save("pdf");
  await page.selectOption("header select", "ar");
  await save("excel");
  assert.deepEqual(errors, []);
  console.log("Reports OK");
} finally {
  await browser?.close();
  server.httpServer.close();
}
