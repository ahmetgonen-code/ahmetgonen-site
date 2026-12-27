import { startQueue } from "./feedback-mail.mjs";
import { feedback } from "./feedback-server";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwind from "@tailwindcss/vite";
import type { Connect } from "vite";
let cached: { time: number; body: string } | undefined;
const rates: Connect.NextHandleFunction = async (_req, res) => {
  res.setHeader("Content-Type", "application/json");
  res.setHeader("Cache-Control", "no-store");
  try {
    if (!cached || Date.now() - cached.time > 300000) {
      const r = await fetch(
        "https://api.frankfurter.dev/v2/rates?base=USD&quotes=TRY,EUR,CNY,INR,AED,GBP,MAD",
        { signal: AbortSignal.timeout(7500) },
      );
      if (!r.ok) throw Error("Unavailable");
      const data = await r.json();
      if (!Array.isArray(data)) throw Error("Invalid data");
      cached = { time: Date.now(), body: JSON.stringify(data) };
    }
    res.end(cached.body);
  } catch {
    res.end("null");
  }
};
export default defineConfig({
  base: "./",
  optimizeDeps: {
    include: [
      "jspdf",
      "write-excel-file/browser",
      "three",
      "@react-three/fiber",
      "three/examples/jsm/controls/OrbitControls.js",
    ],
  },
  server: { watch: { ignored: ["**/.cache/**"] } },
  plugins: [
    react(),
    tailwind(),
    {
      name: "local-rates",
      configureServer(s) {
        s.middlewares.use("/api/industry-rates", rates);
        s.middlewares.use("/api/feedback", feedback);
        startQueue(s.httpServer);
      },
      configurePreviewServer(s) {
        s.middlewares.use("/api/industry-rates", rates);
        s.middlewares.use("/api/feedback", feedback);
        startQueue(s.httpServer);
      },
    },
  ],
});
