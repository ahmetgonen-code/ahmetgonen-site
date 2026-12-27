import { useMemo } from "react";
import { Cpu, Bot } from "lucide-react";
import { impacts, type Facility } from "./intelligence";
import { messages, type Language } from "./messages";
import { timeWords } from "./timeWords";
import { financeWords } from "./financeWords";
import type { Plan } from "./model";
export function Investments({
  plan,
  sector,
  glass,
  lang,
  money,
  set,
}: Facility & {
  lang: Language;
  money: (v: number) => string;
  set?: (p: Plan) => void;
}) {
  const t = messages[lang],
    w = timeWords(lang),
    fw = financeWords(lang);
  const impact = useMemo(
    () => impacts({ plan, sector, glass }),
    [plan, sector, glass],
  );
  const fmt = (v: number) =>
    v.toLocaleString(lang, { maximumFractionDigits: 2 });
  return (
    <details className="decision" open={!!set}>
      <summary>{w.centers}</summary>
      <div className="techgrid">
        {(["ai", "robots"] as const).map((key, i) => (
          <div key={key}>
            <label>
              {i ? <Bot /> : <Cpu />}
              {t[key]} · {plan[key]}%
              {set && (
                <input
                  type="range"
                  min={0}
                  max={100}
                  data-tech={key}
                  value={plan[key]}
                  onChange={(e) =>
                    set({ ...plan, [key]: e.target.valueAsNumber })
                  }
                />
              )}
            </label>
            <strong>{money(impact[i].investment)}</strong>
          </div>
        ))}
      </div>
      <p>
        {w.against} · {t.sample}
      </p>
      <div className="scroll" tabIndex={0}>
        <table>
          <thead>
            <tr>
              <th>Δ</th>
              <th>{t.ai}</th>
              <th>{t.robots}</th>
              <th>{w.both}</th>
            </tr>
          </thead>
          <tbody>
            {(
              [
                ["investment", "CAPEX"],
                ["units", t.units],
                ["energy", t.energy],
                ["labor", t.labor],
                ["software", fw.software],
                ["maintenance", t.maintenance],
                ["delta", w.operating],
                ["months", t.payback + " · " + t.month],
              ] as const
            ).map(([k, title]) => (
              <tr key={k}>
                <th>{title}</th>
                {impact.map((v) => (
                  <td key={v.key}>
                    {k === "months"
                      ? v.months === null
                        ? "—"
                        : fmt(v.months)
                      : k === "units"
                        ? fmt(v.units)
                        : money(v[k])}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}
