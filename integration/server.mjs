// Optional loopback service behind an HTTPS reverse proxy. Run with Node 26.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";
import { message, transport } from "../feedback-mail.mjs";
import { randomUUID } from "node:crypto";

const root = new URL("../web/", import.meta.url);
const types = {
  html: "text/html; charset=utf-8",
  js: "text/javascript; charset=utf-8",
  css: "text/css; charset=utf-8",
  svg: "image/svg+xml",
  png: "image/png",
  xml: "application/xml",
  txt: "text/plain",
  mp3: "audio/mpeg",
  webp: "image/webp",
  jpeg: "image/jpeg",
  woff2: "font/woff2",
};
const prefix = "/industry-5-5/";
const ratesURL =
  "https://api.frankfurter.dev/v2/rates?base=USD&quotes=TRY,EUR,CNY,INR,AED,GBP,MAD";
export function service({
  origin = "https://ahmetgonen.com",
  deliver,
  loadRates = async () => {
    const response = await fetch(ratesURL, {
      signal: AbortSignal.timeout(7500),
    });
    if (!response.ok) throw Error();
    return response.json();
  },
} = {}) {
  let cache = null,
    expires = 0,
    quota = 30,
    resetAt = 0;
  return createServer(async (req, res) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Cache-Control", "no-store");
    const json = (code, body) => {
      res.writeHead(code, { "Content-Type": "application/json" });
      res.end(JSON.stringify(body));
    };
    const fail = (code) => json(code, { saved: false });
    try {
      const path = req.url.split("?")[0];
      if (path === "/api/feedback") {
        if (req.method !== "POST") return fail(405);
        if (
          req.headers.origin !== origin ||
          req.headers["content-type"] !== "application/json"
        )
          return fail(403);
        if (!deliver) return fail(503);
        if (Date.now() > resetAt) {
          resetAt = Date.now() + 60000;
          quota = 30;
        }
        if (--quota < 0) return fail(429);
        let text = "";
        req.setEncoding("utf8");
        for await (const chunk of req) {
          text += chunk;
          if (text.length > 8192) return fail(413);
        }
        let data;
        try {
          data = JSON.parse(text);
        } catch {
          return fail(400);
        }
        if (
          !Number.isInteger(data?.rating) ||
          data.rating < 1 ||
          data.rating > 5 ||
          typeof data.comment !== "string" ||
          data.comment.length > 1000 ||
          Object.keys(data).length !== 2
        )
          return fail(400);
        await deliver({
          id: randomUUID(),
          time: Date.now(),
          rating: data.rating,
          comment: data.comment.trim(),
        });
        return json(200, { saved: true });
      }
      if (!["HEAD", "GET"].includes(req.method)) return fail(405);
      if (path === "/api/industry-rates") {
        try {
          if (Date.now() > expires) {
            const values = await loadRates();
            if (!Array.isArray(values)) throw Error();
            cache = values;
            expires = Date.now() + 300000;
          }
          return json(200, cache);
        } catch {
          return json(200, null);
        }
      }
      if (path === prefix.slice(0, -1)) {
        res.writeHead(308, { Location: prefix });
        return res.end();
      }

      if (path === "/en" || path === "/zh") {
        res.writeHead(308, { Location: path + "/" });
        return res.end();
      }
      const file = path.slice(1) + (path.endsWith("/") ? "index.html" : "");
      if (
        !/^(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_.-]+\.(?:html|js|css|woff2|png|svg|xml|txt|mp3|webp|jpeg)$/.test(
          file,
        )
      )
        return fail(404);
      let body = await readFile(new URL(file, root));
      const headers = {
        "Content-Type": types[file.split(".").pop()],
        "Cache-Control": file.startsWith("industry-5-5/assets/")
          ? "public, max-age=31536000, immutable"
          : "no-cache",
      };
      let status = 200;
      if (file.endsWith(".mp3")) {
        headers["Accept-Ranges"] = "bytes";
        const match = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range || "");
        if (match) {
          const start = Number(match[1]),
            end = Math.min(
              body.length - 1,
              match[2] ? Number(match[2]) : body.length - 1,
            );
          if (start > end) return fail(416);
          headers["Content-Range"] =
            "bytes " + start + "-" + end + "/" + body.length;
          body = body.subarray(start, end + 1);
          status = 206;
        }
      }
      headers["Content-Length"] = body.length;
      res.writeHead(status, headers);
      res.end(body);
    } catch (e) {
      fail(e.code === "ENOENT" ? 404 : 502);
    }
  });
}

if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  const {
    IND55_MAIL_USER: user,
    IND55_MAIL_PASSWORD: pass,
    IND55_ORIGIN: origin,
    PORT,
  } = process.env;
  const smtp = user && pass ? transport(user, pass) : null;
  const deliver = smtp
    ? async (entry) => {
        const result = await smtp.sendMail(message(user, entry));
        if (!result.accepted.length) throw Error();
      }
    : undefined;
  if (!deliver) console.warn("Mail disabled. Feedback returns HTTP 503.");
  service({ origin, deliver }).listen(Number(PORT || 4176), "127.0.0.1", () =>
    console.log("Local integration service ready"),
  );
}
