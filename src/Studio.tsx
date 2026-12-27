import { AmountInput, DisplayCurrency } from "./AmountInput";
import { useContext } from "react";
import { useMemo, useState } from "react";
import Viewer from "./Viewer";
import type { Item } from "./layout";
import { messages, type Language } from "./messages";
import { words } from "./words";
import { bounds, params, fits, sane, glassResult, type Glass } from "./glass";
import { layout } from "./layout";
import { valid, type Plan } from "./model";
export default function Studio({
  p,
  g,
  set,
  lang,
  money,
}: {
  p: Plan;
  g: Glass;
  set?: (g: Glass) => void;
  lang: Language;
  money: { format: (n: number) => string };
}) {
  const t = messages[lang],
    w = words(lang);
  const [phase, step] = useState(12);
  const ok = valid(p) && sane(g) && fits(p, g);
  const items = useMemo(
    () => (ok ? layout(p, g, phase) : []),
    [p, g, phase, ok],
  );

  const res = useMemo(() => (ok ? glassResult(p, g) : null), [ok, p, g]);
  const currency = useContext(DisplayCurrency).code;
  const unit: Partial<Record<keyof Glass, string>> = {
    land: "m²",
    warehouse: "m²",
    tons: "t/d",
    power: "kWh/t",
    raw: currency + "/t",
  };
  const names = { ...t, ...w, staff: t.staff };
  const fmt = (n: number) =>
    n.toLocaleString(lang, { maximumFractionDigits: 2 });
  return (
    <section className="studio">
      <h3>
        {t.glass} · {w.plan}
      </h3>
      <p>{w.concept}</p>
      {res ? (
        <>
          <Viewer
            {...{
              lang,
              phase,
              step,
              p,
              items,
              res,
              money,
              land: g.land,
              shared: g.shared,
              electric: g.electric,
            }}
            describe={(o, detail) => {
              const item = o as Item;
              return detail
                ? String(
                    {
                      furnace:
                        g.tons + " t/d · " + (g.electric ? w.electric : w.gas),
                      stack: g.shared ? w.shared : w.split,
                      solar: fmt(res.solar) + " kWh/" + t.month,
                      warehouse: res.stock + " t",
                      line: "9 t/d",
                      anneal: "11 t/d",
                      forming: "10 t/d",
                      quality: g.quality + "%",
                      filter: g.filter + "%",
                      heat: g.heat + "%",
                      robots: p.robots + "%",
                      ai: p.ai + "%",
                      staff: p.staff,
                      cullet: g.cullet + "%",
                      batch: fmt(res.actual) + " t/a",
                      pack: fmt(res.units) + " / " + t.month,
                      logistics: [t.domestic, t.export, t.mixed][p.market],
                      silo: money.format(g.raw) + "/t",
                    }[item.kind],
                  )
                : names[item.kind];
            }}
          />
          <div className="metrics process">
            {Object.entries({
              nominal: "t/d",
              annual: "t/a",
              actual: "t/a",
              sale: "t/a",
              kwh: "kWh",
              solar: "kWh",
              carbon: "t CO₂",
              dust: "kg",
              stock: "t",
            }).map(([key, u]) => {
              const k = key as
                | "nominal"
                | "annual"
                | "actual"
                | "sale"
                | "kwh"
                | "solar"
                | "carbon"
                | "dust"
                | "stock";
              return (
                <div key={k}>
                  {w[k]}
                  <strong>
                    {fmt(res[k])} {u}
                    {["solar", "kwh", "dust", "carbon"].includes(k)
                      ? "/" + t.month
                      : ""}
                  </strong>
                </div>
              );
            })}
            <div>
              {w.bottleneck}
              <strong>{w[res.bottleneck]}</strong>
            </div>
            <div>
              {w.unit}
              <strong>
                {res.unit === null ? t.missing : money.format(res.unit)}
              </strong>
            </div>
          </div>
        </>
      ) : (
        <div className="viewer">
          <p className="budget" role="alert">
            {valid(p) && sane(g) ? w.space : t.invalid}
          </p>
        </div>
      )}
      {set && (
        <>
          <small>
            {w.source} · {t.sample} · {t.missing}
          </small>
          <div className="inputs">
            {params.map((k) => (
              <label key={k}>
                {k === "shared" ? w.stack : k === "electric" ? w.furnace : w[k]}{" "}
                {unit[k] ??
                  (bounds[k][1] >= 99 && bounds[k][1] <= 100 ? "%" : "")}
                {k === "electric" || k === "shared" ? (
                  <select
                    name={k}
                    value={g[k]}
                    onChange={(e) => set({ ...g, [k]: +e.target.value })}
                  >
                    <option value={0}>
                      {k === "electric" ? w.gas : w.split}
                    </option>
                    <option value={1}>{w[k]}</option>
                  </select>
                ) : (
                  <AmountInput
                    monetary={k === "raw"}
                    type="number"
                    name={k}
                    min={bounds[k][0]}
                    max={bounds[k][1]}
                    step={k === "raw" ? "any" : 1}
                    title={bounds[k].join(" – ")}
                    value={g[k]}
                    onValue={(amount) => set({ ...g, [k]: amount })}
                  />
                )}
              </label>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
