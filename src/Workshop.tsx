import { AmountInput, DisplayCurrency } from "./AmountInput";
import { useContext } from "react";
import { financeWords } from "./financeWords";
import { useState, useMemo } from "react";
import Viewer from "./Viewer";
import { type Language, messages } from "./messages";
import { words } from "./words";
import { sectorWords } from "./sectorWords";
import {
  cells,
  scenarios,
  fields,
  specs,
  correct,
  type Setup,
  type Station,
  simulate,
} from "./sector";
import { valid, type Plan } from "./model";
export default function Workshop({
  p,
  s,
  set,
  lang,
  money,
  res,
}: {
  p: Plan;
  s: Setup;
  set?: (s: Setup) => void;
  lang: Language;
  money: { format: (n: number) => string };
  res: ReturnType<typeof simulate> | null;
}) {
  const [phase, step] = useState(12);
  const t = messages[lang],
    w = { ...t, ...words(lang), ...sectorWords(lang) };
  const spec = scenarios[s.sector],
    currency = useContext(DisplayCurrency).code;
  const items = useMemo(
    () => (res ? cells(p, s, phase) : []),
    [p, s, phase, !!res],
  );
  const fmt = (x: number) =>
    x.toLocaleString(lang, { maximumFractionDigits: 2 });
  const bottleneck = res?.bottleneck;
  const v = s.values;
  const labels: Partial<Record<Station, string>> = {
    staff: p.staff + " · " + w.training + " " + v.training + "%",
    robots: p.robots + "%",
    ai: p.ai + "%",
    pack: res ? fmt(res.units) + " / " + t.month : "",
    logistics: [t.domestic, t.export, t.mixed][p.market],
    solar: res ? fmt(res.solar) + " kWh/" + t.month : "",
    press: v.tonnage + " tf",
    recycle: v.recycle + "%",
    cold: money.format(v.chill ?? 0) + "/L",
    wash: money.format(v.hygiene ?? 0),
    mould: money.format(v.tool ?? 0),
    reels: v.parts + " / PCB",
    sheets: money.format(v.raw!) + "/u",
    intake: v.litres + " L/h",
    trim: v.cavities + " ×",
    lab: v.quality + "%",
    optical: v.quality + "%",
    gauge: v.quality + "%",
    printer: v.parts + " / PCB",
  };
  return (
    <section className="studio">
      <h3>
        {w[spec.name]} · {w.plan}
      </h3>
      <p>
        {spec.flow.map((k) => w[k]).join(" → ")} · {w.concept}
      </p>
      {res ? (
        <>
          <Viewer
            {...{
              lang,
              p,
              phase,
              step,
              res,
              money,
              items,
              sector: s.sector,
              land: v.land!,
            }}
            describe={(o, detail) => {
              const k = o.kind as Station;
              if (!detail) return w[k];
              const rate = res.rates[k];
              return (
                [labels[k], rate ? fmt(rate) + " u/h" : undefined]
                  .filter(Boolean)
                  .join(" · ") || w[spec.name]
              );
            }}
          />
          <div className="metrics process">
            {(
              [
                "nominal",
                "limit",
                "gross",
                "units",
                "kwh",
                "solar",
                "carbon",
                ...(s.sector === 1 ? ["water" as const] : []),
              ] as const
            ).map((k) => (
              <div key={k}>
                {k === "units" ? financeWords(lang).saleable : w[k]}
                <strong>
                  {fmt(res[k])}{" "}
                  {k === "carbon"
                    ? "t CO₂"
                    : k === "water"
                      ? "L"
                      : k === "kwh" || k === "solar"
                        ? "kWh"
                        : "u"}
                  /{t.month}
                </strong>
              </div>
            ))}
            <div>
              {w.team}
              <strong>
                {res.operators} / {res.support}
              </strong>
            </div>
            <div>
              {w.bottleneck}
              <strong>{bottleneck && w[bottleneck]}</strong>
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
          <p role="alert">
            {valid(p) && correct(p, s) ? w.space : t.invalid} · {w.area} ≥{" "}
            {spec.area * (v.lines || 1) + 300} · {w.land} ≥{" "}
            {(p.area || 0) + 600}
          </p>
        </div>
      )}
      {set && (
        <>
          <small>
            {w.source} · {t.sample} · {t.missing}
          </small>
          <div className="inputs">
            {fields(s.sector).map((k) => {
              const [min, max, unit] = specs[k];
              return (
                <label key={k}>
                  {w[k]}{" "}
                  {k === "cycle"
                    ? " · " + w[spec.flow[s.sector === 4 ? 1 : 2]]
                    : ""}{" "}
                  {unit.replace("$", currency)}
                  <AmountInput
                    monetary={unit.includes("$")}
                    name={k}
                    type="number"
                    min={min}
                    max={max}
                    step="any"
                    title={min + " – " + max}
                    value={v[k]}
                    onValue={(amount) =>
                      set({
                        ...s,
                        values: { ...v, [k]: amount },
                        edits: { ...s.edits, [k]: new Date().toISOString() },
                      })
                    }
                  />
                  {s.edits[k] && (
                    <small>
                      {w.user} ·{" "}
                      {new Date(s.edits[k]!).toLocaleDateString(lang)}
                    </small>
                  )}
                </label>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}
