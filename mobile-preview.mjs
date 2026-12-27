// Serve the compiled app on one explicitly chosen LAN interface for a short test.
import { networkInterfaces } from "node:os";
import { randomUUID } from "node:crypto";
import { preview } from "vite";
const check = process.argv[2] === "--check";
const host = check ? "127.0.0.1" : process.argv[2];
const nic = Object.values(networkInterfaces())
  .flat()
  .find(
    (n) => n.family === "IPv4" && (check || !n.internal) && n.address === host,
  );
if (
  !nic ||
  (!check && !/^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(host))
)
  throw Error("Yerel ağdaki bilgisayarın IPv4 adresini girin.");
const address = "http://" + host + ":4175";
const token = randomUUID();
const cookie = "industry55_preview=" + token;
const network = (ip) =>
  ip
    .split(".")
    .map((value, i) => Number(value) & Number(nic.netmask.split(".")[i]))
    .join(".");
const server = await preview({
  preview: { host, port: 4175, strictPort: true, cors: false, open: false },
  plugins: [
    {
      name: "local-phone",
      enforce: "pre",
      configurePreviewServer(s) {
        s.middlewares.use((req, res, next) => {
          res.setHeader("Referrer-Policy", "no-referrer");
          res.setHeader("Cache-Control", "no-store");
          if (
            req.headers.host === host + ":4175" &&
            network(req.socket.remoteAddress || "") === network(host)
          ) {
            if (req.url === "/pair/" + token) {
              res.setHeader(
                "Set-Cookie",
                cookie + "; Max-Age=7200; Path=/; HttpOnly; SameSite=Strict",
              );
              res.writeHead(303, { Location: "/" });
              return res.end();
            }
            if (req.headers.cookie?.split("; ").includes(cookie)) return next();
          }
          res.writeHead(403);
          res.end();
        });
      },
    },
  ],
});
if (check) {
  try {
    const assert = (await import("node:assert/strict")).default;
    for (const path of ["/", "/api/feedback", "/api/industry-rates"])
      assert.equal((await fetch(address + path)).status, 403);
    const gate = await fetch(address + "/pair/" + token, {
      redirect: "manual",
    });
    assert.equal(gate.status, 303);
    const response = await fetch(address, {
      headers: { cookie: gate.headers.get("set-cookie").split(";")[0] },
    });
    assert.equal(response.status, 200);
    console.log("Local preview gate OK");
  } finally {
    server.httpServer.close();
  }
} else console.log(address + "/pair/" + token);
setTimeout(() => server.httpServer.close(), 7200000).unref();
