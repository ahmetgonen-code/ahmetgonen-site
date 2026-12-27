import { enqueue, flush } from "./feedback-mail.mjs";
import { mkdir, appendFile } from "node:fs/promises";
import { homedir } from "node:os";
import { join } from "node:path";
import type { Connect } from "vite";

const dir = join(homedir(), "Industry55-Feedback");
const recent = new Map<string, number>();
export const feedback: Connect.NextHandleFunction = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Content-Type", "application/json");
  const reject = (code: number) => {
    res.statusCode = code;
    res.end('{"saved":false}');
  };
  if (req.method !== "POST") return reject(405);
  if (
    req.headers.origin !== "http://" + req.headers.host ||
    req.headers["content-type"] !== "application/json"
  )
    return reject(403);
  const ip = req.socket.remoteAddress ?? "";
  const now = Date.now();
  for (const [key, time] of recent) if (now - time >= 3000) recent.delete(key);
  if (recent.has(ip)) return reject(429);
  let data;
  try {
    let body = "";
    req.setEncoding("utf8");
    for await (const part of req) {
      body += part;
      if (body.length > 8192) return reject(413);
    }
    data = JSON.parse(body);
    if (
      !Number.isInteger(data?.rating) ||
      data.rating < 1 ||
      data.rating > 5 ||
      typeof data.comment !== "string" ||
      data.comment.length > 1000 ||
      Object.keys(data).length !== 2
    )
      return reject(400);
  } catch {
    return reject(400);
  }
  recent.set(ip, Date.now());
  try {
    await mkdir(dir, { recursive: true });
    await appendFile(
      join(
        dir,
        process.env.IND55_TEST === "1" ? "test.jsonl" : "feedback.jsonl",
      ),
      JSON.stringify({ rating: data.rating, comment: data.comment.trim() }) +
        "\n",
      { mode: 0o600 },
    );
    if (process.env.IND55_TEST !== "1") {
      await enqueue(dir, { rating: data.rating, comment: data.comment.trim() });
      void flush();
    }
    res.end('{"saved":true}');
  } catch {
    reject(500);
  }
};
