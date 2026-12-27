import { useMemo } from "react";
import { messages, type Language } from "./messages";
import { timeWords } from "./timeWords";
import { countries } from "./model";
import { maximum } from "./operations";
import type { Base, Ledger } from "./timeline";
import {
  alternative,
  fromRecord,
  summarize,
  type Changes,
  type Projection,
  type Snapshot,
} from "./comparison";
import { Trend } from "./Trend";
type Props = {
  base: Base;
  ledger: Ledger;
  model: Projection;
  records: Snapshot[];
  lang: Language;
  money: (x: number) => string;
  relative: (code: string) => number;
  apply: (l: Ledger) => void;
  report: string;
  auto: boolean;
  source: string;
  choose: (v: string) => void;
  edit?: Changes;
  set: (v: Changes) => void;
};
export default function Compare({
  base,
  ledger: l,
  model,
  records,
  lang,
  money,
  relative,
  apply,
  report,
  auto,
  source,
  choose,
  edit,
  set,
}: Props) {
  const t = messages[lang],
    w = timeWords(lang);

  const policy = l.policy!;
  const draft = edit ?? {
    orders: Math.round(policy.orders * 0.8),
    priceIndex: policy.priceIndex,
    outage: policy.outage,
  };
  const record = records.find((r) => r.date === source);
  const alt = useMemo(
    () => (record ? fromRecord(record, l) : alternative(base, l, draft)),
    [base, l, record, draft.orders, draft.priceIndex, draft.outage],
  );
  const ratio = record ? relative(countries[record.plan.country].currency) : 1;
  const fmt = (n: number) =>
    n.toLocaleString(lang, { maximumFractionDigits: 2 });
  const a = useMemo(() => summarize(model), [model]),
    b = useMemo(() => alt && summarize(alt.model), [alt]);
  const end = l.history.length >= l.years * 12;
  const plant = ["metal", "food", "glass", "electronics", "parts"] as const;
  const name = record ? t[plant[record.plan.plant]] : w.alternate;
  const preset = (x: number) =>
    set({
      orders: Math.min(1e9, Math.round(policy.orders * x)),
      priceIndex: policy.priceIndex,
      outage: policy.outage,
    });
  const results = (v: Projection) =>
    v.irr.length === 1
      ? fmt(v.irr[0]) + "%"
      : v.irr.length
        ? w.multiple
        : w.undefined;
  const pay = (v: number | null) => (v === null ? t.none : fmt(v));
  return (
    <>
      <p>
        {w.common} · {l.years} {w.years} · {fmt(l.terms.discount)}% · {report} ·{" "}
        {t.sample}
      </p>
      <label>
        {w.alternate}
        <select
          name="compare-source"
          value={source}
          onChange={(e) => choose(e.target.value)}
        >
          <option value="">{w.current} · Δ</option>
          {records.map((r, i) => (
            <option
              key={r.date}
              value={r.date}
              disabled={(r.ledger?.history.length ?? 0) > l.years * 12}
            >
              #{i + 1} · {countries[r.plan.country].id} ·{" "}
              {t[plant[r.plan.plant]]} · {new Date(r.date).toLocaleString(lang)}{" "}
              · {t.month} {r.ledger?.history.length ?? 0}
            </option>
          ))}
        </select>
      </label>
      {!record && (
        <>
          <p>{w.draft}</p>
          <div className="steps">
            {[0.8, 1, 1.2].map((x) => (
              <button
                key={x}
                data-demand={x}
                disabled={end || auto}
                onClick={() => preset(x)}
              >
                {x === 1
                  ? w.current
                  : x < 1
                    ? w.stressCase + " −20%"
                    : w.growth + " +20%"}
              </button>
            ))}
          </div>
          <div className="inputs">
            {(["orders", "priceIndex", "outage"] as const).map((k) => (
              <label key={k}>
                {w[k]} {k !== "orders" && "%"}
                <input
                  type="number"
                  required
                  min={0}
                  max={maximum(k)}
                  step={k === "orders" ? 1 : "any"}
                  name={"alt-" + k}
                  disabled={end || auto}
                  value={Number.isFinite(draft[k]) ? draft[k] : ""}
                  onChange={(e) =>
                    set({ ...draft, [k]: e.target.valueAsNumber })
                  }
                />
              </label>
            ))}
          </div>
          {!end && (
            <button
              data-apply="1"
              disabled={!alt || auto}
              onClick={() => {
                if (alt) {
                  apply(alt.ledger);
                  set({ ...draft });
                }
              }}
            >
              {w.apply}
            </button>
          )}
          {end && (
            <p>
              {w.past} · {l.history.length} / {l.years * 12}
            </p>
          )}
        </>
      )}
      {alt && b ? (
        <>
          <div className="scroll" tabIndex={0}>
            <table data-comparison="1">
              <thead>
                <tr>
                  <th>{report}</th>
                  <th>{w.current}</th>
                  <th>{name}</th>
                  <th>Δ</th>
                </tr>
              </thead>
              <tbody>
                {(
                  [
                    "need",
                    "npv",
                    "net",
                    "fcf",
                    "worst",
                    "cash",
                    "debt",
                  ] as const
                ).map((k) => (
                  <tr key={k} data-kpi={k}>
                    <th>{k === "net" ? t.net : k === "npv" ? "NPV" : w[k]}</th>
                    <td>{money(a[k])}</td>
                    <td>{money(b[k] * ratio)}</td>
                    <td>{money(b[k] * ratio - a[k])}</td>
                  </tr>
                ))}
                <tr>
                  <th>ROI %</th>
                  <td>{fmt(a.roi)}</td>
                  <td>{fmt(b.roi)}</td>
                  <td>{fmt(b.roi - a.roi)}</td>
                </tr>
                <tr>
                  <th>IRR</th>
                  <td>{results(model)}</td>
                  <td>{results(alt.model)}</td>
                  <td>—</td>
                </tr>
                <tr>
                  <th>
                    {w.discounted} · {t.month}
                  </th>
                  <td>{pay(model.discounted)}</td>
                  <td>{pay(alt.model.discounted)}</td>
                  <td>—</td>
                </tr>
              </tbody>
            </table>
          </div>
          <div className="plots">
            {(["cash", "cumulative"] as const).map((k) => (
              <Trend
                key={k + l.years}
                month={t.month}
                count={l.history.length || model.rows.length}
                money={money}
                series={[
                  {
                    name: w[k] + " · " + w.current,
                    values: model.rows.map((r) => r[k]),
                    color: "#59e8cf",
                  },
                  {
                    name: w[k] + " · " + name,
                    values: alt.model.rows.map((r) => r[k] * ratio),
                    color: "#ffb854",
                  },
                ]}
              />
            ))}
          </div>
          <h3>{w.annual}</h3>
          <div className="scroll" tabIndex={0}>
            <table data-annual="1">
              <thead>
                <tr>
                  <th>{w.years}</th>
                  <th>{report}</th>
                  <th>{w.annualOutput}</th>
                  <th>{w.sold}</th>
                  <th>{t.revenue}</th>
                  <th>OPEX</th>
                  <th>{t.net}</th>
                  <th>{w.fcf}</th>
                  <th>{w.cash}</th>
                  <th>{w.debt}</th>
                </tr>
              </thead>
              <tbody>
                {a.years.map((v, i) =>
                  [v, b.years[i]].map((r, j) => (
                    <tr key={2 * i + j}>
                      <th>{i + 1}</th>
                      <td>{j ? name : w.current}</td>
                      <td>{fmt(r.produced)}</td>
                      <td>{fmt(r.sold)}</td>
                      {(
                        [
                          "revenue",
                          "opex",
                          "net",
                          "fcf",
                          "cash",
                          "debt",
                        ] as const
                      ).map((k) => (
                        <td key={k}>{money(r[k] * (j ? ratio : 1))}</td>
                      ))}
                    </tr>
                  )),
                )}
              </tbody>
            </table>
          </div>
        </>
      ) : (
        <p role="alert">{t.invalid}</p>
      )}
    </>
  );
}
