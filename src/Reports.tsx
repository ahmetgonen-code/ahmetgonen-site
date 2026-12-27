import { useState, useRef, type ReactNode } from "react";
import {
  Printer,
  FileSpreadsheet,
  FileText,
  Download,
  FolderOpen,
  Camera,
} from "lucide-react";
import { messages, type Language } from "./messages";
import { reportWords } from "./reportWords";
import {
  download,
  loadFile,
  validRecord,
  blank,
  type RecordItem,
  type Info,
} from "./scenarioFile";
import type { Base } from "./timeline";

type Common = { lang: Language; open: (v: RecordItem) => void };
export function OpenFile({
  lang,
  open,
  replace = false,
  disabled = false,
}: Common & { replace?: boolean; disabled?: boolean }) {
  const file = useRef<HTMLInputElement>(null);
  const [error, fail] = useState(false);
  const r = reportWords(lang);
  return (
    <div>
      <input
        hidden
        type="file"
        ref={file}
        accept=".ind55"
        onChange={async (e) => {
          const f = e.target.files?.[0];
          e.target.value = "";
          if (!f) return;
          try {
            const v = await loadFile(f);
            fail(false);
            if (!replace || confirm(r.replace)) open(v);
          } catch {
            fail(true);
          }
        }}
      />
      <button
        type="button"
        disabled={disabled}
        onClick={() => file.current?.click()}
      >
        <FolderOpen />
        {r.open} · .ind55
      </button>
      {error && <p role="alert">{r.error} (.ind55)</p>}
    </div>
  );
}
export function Reports({
  lang,
  open,
  record,
  plant,
  base,
  change,
  studio,
}: Common & {
  record: RecordItem;
  plant: string;
  base: Base;
  change: (v: Info) => void;
  studio: ReactNode;
}) {
  const [busy, setBusy] = useState("");
  const [error, fail] = useState("");
  const [render, setRender] = useState(false);
  const t = messages[lang],
    r = reportWords(lang),
    info = record.info ?? blank;
  const ok = validRecord(record);
  async function capture() {
    if (studio) setRender(true);
    for (let i = 0; i < 80; i++) {
      const canvas = document.querySelector<HTMLCanvasElement>(
        ".viewer canvas[data-factory]",
      );
      if (canvas) {
        const detail: { url?: string } = {};
        canvas.dispatchEvent(new CustomEvent("industry-capture", { detail }));
        if (detail.url?.startsWith("data:image/png")) return detail.url;
      }
      if (!record.glass && !record.sector) break;
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
  }
  async function run(action: string) {
    setBusy(action);
    fail("");
    try {
      const file =
        info.scenario.trim().replace(/[\\/:*?"<>|]/g, "_") || "INDUSTRY-5.5";
      if (action === "save") {
        download(
          new Blob(
            [JSON.stringify({ format: "INDUSTRY5.5", version: 1, record })],
            { type: "application/octet-stream" },
          ),
          file + ".ind55",
        );
        return;
      }
      const image = action === "excel" ? undefined : await capture();
      if (!image && action !== "excel") fail(r.noImage);
      if (action === "image") {
        if (image) download(await (await fetch(image)).blob(), file + ".png");
        return;
      }
      const { buildReport } = await import("./reportData");
      const output = await import("./reportOutput");
      const report = buildReport(record, base, lang, plant);
      if (action === "excel") await output.excel(report, file);
      else {
        const pages = await output.pages(report, image);
        if (action === "pdf") await output.pdf(pages, file);
        else await output.printPages(pages);
      }
    } catch {
      fail(r.error);
    } finally {
      setBusy("");
      setRender(false);
    }
  }
  return (
    <section className="reports">
      <h3>{r.title}</h3>
      <p>{r.local}</p>
      <div className="inputs">
        {(["scenario", "person", "company"] as const).map((k) => (
          <label key={k}>
            {r[k]}
            <input
              name={k}
              value={info[k]}
              maxLength={64}
              placeholder={t.optional}
              disabled={!!busy}
              onChange={(e) => change({ ...info, [k]: e.target.value })}
            />
          </label>
        ))}
      </div>
      <div className="report-tools">
        {(
          [
            ["print", r.print, Printer],
            ["pdf", "PDF", FileText],
            ["excel", "Excel · .xlsx", FileSpreadsheet],
            ["save", r.save + " · .ind55", Download],
            ["image", r.image, Camera],
          ] as const
        ).map(([k, label, Icon]) => (
          <button
            key={k}
            type="button"
            data-file={k}
            disabled={!!busy || (!ok && k !== "image")}
            onClick={() => run(k)}
          >
            <Icon />
            {label}
            {busy === k ? " …" : ""}
          </button>
        ))}
        <OpenFile lang={lang} open={open} disabled={!!busy} replace />
      </div>
      {!ok && <p role="alert">{t.invalid}</p>}
      {error && <p role="alert">{error}</p>}
      {render && studio && (
        <div className="report-scene" aria-hidden="true" inert>
          {studio}
        </div>
      )}
    </section>
  );
}
