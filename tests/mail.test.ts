import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdir, mkdtemp, rm, readdir } from "node:fs/promises";
import nodemailer from "nodemailer";
import { message, drain, enqueue } from "../feedback-mail.mjs";
test("feedback SMTP outage, retry, recipient, minimal plain text and no duplicate", async () => {
  await mkdir(".cache", { recursive: true });
  const dir = await mkdtemp(".cache/mail-");
  try {
    await enqueue(dir, {
      rating: 4,
      comment: "Test ✓\nBcc: other@example.com",
      capital: 999,
    });
    await assert.rejects(
      drain(dir, async () => {
        throw Error("offline");
      }),
    );
    let calls = 0;
    const send = async (entry) => {
      calls++;
      const mail = message("owner@example.org", entry);
      const result = await nodemailer
        .createTransport({ jsonTransport: true })
        .sendMail(mail);
      assert.deepEqual(result.envelope.to, ["owner@example.org"]);
      const body = JSON.parse(result.message);
      assert.match(body.subject, /4\/5/);
      assert.match(body.text, /Test ✓/);
      assert.ok(!body.text.includes("999"));
      assert.equal(body.html, undefined);
    };
    await Promise.all([drain(dir, send), drain(dir, send)]);
    await drain(dir, send);
    assert.equal(calls, 1);
    assert.equal((await readdir(dir + "/pending")).length, 0);
  } finally {
    await rm(dir, { force: true, recursive: true });
  }
});
