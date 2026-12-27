import { AmountInput } from "./AmountInput";
import { lazy, Suspense } from "react";
import type { Changes, Snapshot } from "./comparison";
const Compare = lazy(() => import("./Compare"));
import { defaultsFor, fields, maximum, validPolicy } from "./operations";
import { useState, useEffect, useMemo } from "react";
import { Pause, Play, FastForward } from "lucide-react";
import { messages, type Language } from "./messages";
import { timeWords } from "./timeWords";
import { financeWords } from "./financeWords";
import { sectorWords } from "./sectorWords";
import { words } from "./words";
import { Trend } from "./Trend";
import {
  keys,
  limits,
  horizons,
  validLedger,
  closePeriods,
  project,
  type Base,
  type Ledger,
  type Month,
} from "./timeline";
export default function Timeline({
  records,
  relative,
  shifts,
  saved,
  base,
  ledger: original,
  update,
  lang,
  money,
  currency,
  report,
  enabled,
  taxMissing,
}: {
  records: Snapshot[];
  relative: (code: string) => number;
  shifts: number;
  saved: boolean;
  base: Base;
  ledger: Ledger;
  update: (l: Ledger) => void;
  lang: Language;
  money: (x: number) => string;
  currency: string;
  report: string;
  enabled: boolean;
  taxMissing: boolean;
}) {
  const l = useMemo(
    () =>
      original.policy
        ? original
        : { ...original, policy: defaultsFor(base.units) },
    [original, base.units],
  );
  const policy = l.policy!;
  const t = messages[lang],
    w = timeWords(lang),
    fw = financeWords(lang);
  const labels = {
    ...t,
    ...w,
    ...fw,
    water: sectorWords(lang).water,
    produced: t.units,
    ebitda: "EBITDA",
    ebit: "EBIT",
    month: t.month,
    taxCost: t.tax,
  };
  const stock = l.history.at(-1)?.ops?.finished ?? 0;
  const f = l.terms,
    n = l.history.length,
    total = l.years * 12;
  const [source, choose] = useState("");
  const [edit, setEdit] = useState<Changes>();
  const [compare, show] = useState(false);
  const [auto, play] = useState(false);
  useEffect(() => {
    if (saved) play(false);
  }, [saved]);
  const [offset, move] = useState(0);
  const [loanOffset, scroll] = useState(0);
  const model = useMemo(
    () => (enabled && validLedger(l) ? project(base, l) : null),
    [base, l, enabled],
  );
  useEffect(() => {
    if (!auto) return;
    if (!model || n === total) {
      play(false);
      return;
    }
    const id = window.setTimeout(
      () => update(closePeriods(l, model.rows, 1)),
      1200,
    );
    const stop = () => {
      if (document.hidden) play(false);
    };
    document.addEventListener("visibilitychange", stop);
    return () => {
      window.clearTimeout(id);
      document.removeEventListener("visibilitychange", stop);
    };
  }, [auto, l, model]);
  const fmt = (x: number) =>
    x.toLocaleString(lang, { maximumFractionDigits: 2 });
  const period = n || 1;
  const m = model?.rows[period - 1];
  const year = Math.floor((period - 1) / 12);
  const annual =
    model?.rows
      .slice(year * 12, year * 12 + 12)
      .reduce((a, r) => a + r.net, 0) ?? 0;
  const term = (x: number | null) =>
    x === null ? t.none : fmt(x) + " " + t.month;
  const columns = [
    "revenue",
    "labor",
    "energy",
    "materials",
    "maintenance",
    "software",
    "logistics",
    "water",
    "opex",
    "grossProfit",
    "ebitda",
    "depreciation",
    "ebit",
    "interest",
    "beforeTax",
    "taxCost",
    "net",
    "principal",
    "fcf",
    "cumulative",
    "cashFlow",
    "cash",
    "debt",
  ] as const;
  const schedule = ["principal", "interest", "payment", "debt"] as const;
  const extra = [
    "raw",
    "finished",
    "missed",
    "inventory",
    "purchase",
    "storage",
    "costSold",
    "unitCost",
    "utilization",
    "oee",
    "scrap",
  ] as const;
  const table = (isLoan: boolean) => {
    if (!model) return null;
    const title = isLoan ? w.schedule : w.history;
    const list = isLoan ? model.schedule : model.rows;
    const cols = isLoan ? schedule : columns;
    const pos = Math.min(
      isLoan ? loanOffset : offset,
      Math.floor((list.length - 1) / 12) * 12,
    );
    const page = isLoan ? scroll : move;
    return (
      <details className="ledger">
        <summary>{title}</summary>
        <div className="paging">
          <button
            disabled={!pos}
            onClick={() => page(pos - 12)}
            aria-label={t.back}
          >
            −12
          </button>
          <span>
            {pos + 1} – {Math.min(pos + 12, list.length)} / {list.length} ·{" "}
            {report}
          </span>
          <button
            disabled={pos + 12 >= list.length}
            onClick={() => page(pos + 12)}
            aria-label={t.next}
          >
            +12
          </button>
        </div>
        <div className="scroll" tabIndex={0}>
          <table aria-label={title}>
            <thead>
              <tr>
                <th>{t.month}</th>
                {!isLoan && (
                  <>
                    <th>{t.units}</th>
                    <th>{w.sold}</th>
                  </>
                )}
                {!isLoan &&
                  extra.map((k) => (
                    <th key={k}>
                      {k === "oee"
                        ? "OEE ≈ %"
                        : w[k] + (k === "utilization" ? " %" : "")}
                    </th>
                  ))}
                {cols.map((k) => (
                  <th key={k}>{labels[k]}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {list.slice(pos, pos + 12).map((row) => (
                <tr key={row.month} className={row.month <= n ? "done" : ""}>
                  <td>
                    {fmt(row.month)}
                    {row.month <= n ? " ✓" : ""}
                  </td>
                  {!isLoan && (
                    <>
                      <td>{fmt((row as Month).produced)}</td>
                      <td>{fmt((row as Month).sold)}</td>
                    </>
                  )}
                  {!isLoan &&
                    extra.map((k) => {
                      const v = (row as Month).ops?.[k];
                      return (
                        <td key={k}>
                          {v == null
                            ? "—"
                            : [
                                  "purchase",
                                  "inventory",
                                  "storage",
                                  "costSold",
                                  "unitCost",
                                ].includes(k)
                              ? money(v)
                              : fmt(v)}
                        </td>
                      );
                    })}
                  {cols.map((k) => {
                    const v = (row as Month)[k];
                    return (
                      <td key={k} className={v < 0 ? "loss" : ""}>
                        {money(v)}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    );
  };
  return (
    <section className="timeline">
      <div className="timehead">
        <h3>{w.title}</h3>
        <label>
          {w.horizon}{" "}
          <select
            name="horizon"
            disabled={auto}
            value={l.years}
            onChange={(e) => {
              move(0);
              update({ ...l, years: +e.target.value });
            }}
          >
            {horizons.map((y) => (
              <option disabled={y * 12 < n} key={y} value={y}>
                {y} · {w.years}
              </option>
            ))}
          </select>
        </label>
      </div>
      <details className="funding" open={n === 0 || !model}>
        <summary>
          {fw.assume} · {currency}
        </summary>
        <div className="inputs">
          {keys.map((k) => {
            const local = ["loan", "equity", "working"].includes(k),
              months = k === "term" || k === "grace";
            return (
              <label key={k}>
                {k === "tax" ? t.tax : w[k]} ·{" "}
                {local ? currency : months ? t.month : "%"}
                <AmountInput
                  monetary={local}
                  name={"fund-" + k}
                  type="number"
                  required
                  min={limits[k][0]}
                  max={limits[k][1]}
                  step={months ? 1 : "any"}
                  value={f[k]}
                  disabled={
                    auto ||
                    (n > 0 && !["tax", "inflation", "discount"].includes(k))
                  }
                  onValue={(amount) => {
                    scroll(0);
                    update({
                      ...l,
                      terms: {
                        ...f,
                        ...(k === "tax" ? { taxRegion: undefined } : {}),
                        [k]: amount,
                      },
                    });
                  }}
                />
              </label>
            );
          })}
        </div>
        <p>
          {t.sample} · {w.note} {n > 0 && w.future}
        </p>
      </details>
      <details className="ops" open>
        <summary>
          {w.operations} · {t.shifts} {shifts} ·{" "}
          {n === total ? w.past : w.project} · {t.month}{" "}
          {Math.min(n + 1, total)}
        </summary>
        <p>
          {w.instruction} · {t.sample}
          {n > 0 && (
            <>
              <br />
              {w.past} · {t.month} {n} · {w.finished} {fmt(stock)} · {w.raw}{" "}
              {fmt(l.history.at(-1)?.ops?.raw ?? 0)}
            </>
          )}
        </p>
        <div className="inputs">
          {fields.map((k) => {
            const whole = maximum(k) === 1e9;
            return (
              <label key={k}>
                {k === "target" ? t.capacity : w[k]}
                {whole ? "" : " · %"}
                <input
                  type="number"
                  name={"op-" + k}
                  min={k === "capacity" ? stock : 0}
                  max={maximum(k)}
                  required
                  step={whole ? 1 : "any"}
                  disabled={auto || n === total}
                  value={Number.isFinite(policy[k]) ? policy[k] : ""}
                  onChange={(e) =>
                    update({
                      ...l,
                      policy: { ...policy, [k]: e.target.valueAsNumber },
                    })
                  }
                />
              </label>
            );
          })}
        </div>
        {policy.capacity < stock && (
          <p role="alert">
            {w.minStock} {fmt(stock)}
          </p>
        )}
        {(() => {
          const next = model?.rows[Math.min(n, total - 1)]?.ops;
          return (
            next && (
              <>
                <div className="tiles">
                  {[
                    [
                      sectorWords(lang).price,
                      base.units
                        ? money(
                            ((base.revenue / base.units) *
                              model!.rows[Math.min(n, total - 1)].index *
                              policy.priceIndex) /
                              100,
                          )
                        : "—",
                    ],
                    [w.purchase, money(next.purchase)],
                    [w.storage, money(next.storage)],
                    [t.units, fmt(next.produced)],
                    [w.sold, fmt(next.sold)],
                    [w.finished, fmt(next.finished)],
                    [w.raw, fmt(next.raw)],
                    [w.inventory, money(next.inventory)],
                    [
                      w.unitCost,
                      next.unitCost === null ? "—" : money(next.unitCost),
                    ],
                    [w.utilization, fmt(next.utilization) + "%"],
                    ["OEE ≈", fmt(next.oee) + "%"],
                    [w.scrap, fmt(next.scrap)],
                  ].map(([label, value]) => (
                    <div key={label}>
                      {label}
                      <strong>{value}</strong>
                    </div>
                  ))}
                </div>
                <div className="stock">
                  <span>
                    {w.finished} · {fmt(next.finished)} / {fmt(policy.capacity)}
                  </span>
                  <progress value={next.finished} max={policy.capacity || 1} />
                </div>
                {next.missed > 0 && (
                  <p role="alert">
                    {w.missed} · {fmt(next.missed)}
                  </p>
                )}
                {next.short > 0 && (
                  <p role="alert">
                    {w.short} · {fmt(next.short)}
                  </p>
                )}
                {next.raw < policy.reserve && (
                  <p role="alert">
                    {w.reserve} · {fmt(next.raw)} / {fmt(policy.reserve)}
                  </p>
                )}
              </>
            )
          );
        })()}
      </details>
      {taxMissing && f.tax === 0 && <p>{w.zero}</p>}
      {!model || !m ? (
        <p role="alert">
          {!enabled
            ? words(lang).rate
            : !validPolicy(policy) || policy.capacity < stock
              ? w.operations + " · " + t.invalid
              : w.invalid}
        </p>
      ) : (
        <>
          <div className="timebar">
            <div className="timehead">
              <strong>
                {w.past} · {n} / {total} {t.month}
              </strong>
              <span>{w.advance}</span>
            </div>
            <progress value={n} max={total} />
            <div className="steps">
              {[1, 3, 6, 12].map((step) => (
                <button
                  key={step}
                  data-step={step}
                  disabled={auto || n + step > total}
                  onClick={() => {
                    move(Math.floor((n + step - 1) / 12) * 12);
                    update(closePeriods(l, model.rows, step));
                  }}
                >
                  <FastForward /> +
                  {step === 12 ? "1 " + w.years : step + " " + t.month}
                </button>
              ))}
              <button
                className="auto"
                disabled={n === total && !auto}
                onClick={() => play(!auto)}
              >
                {auto ? (
                  <>
                    <Pause />
                    {w.pause}
                  </>
                ) : (
                  <>
                    <Play />
                    {w.play}
                  </>
                )}
              </button>
            </div>
          </div>
          {model.openingCash < 0 && (
            <p role="alert">
              {w.shortage} · 0 · {money(model.openingCash)}
            </p>
          )}
          {model.shortage && (
            <p role="alert">
              {w.shortage} · {t.month} {model.shortage} ·{" "}
              {money(model.rows[model.shortage - 1].cash)}
            </p>
          )}
          {model.stress && (
            <p role="alert">
              {w.stress} · {t.month} {model.stress}
            </p>
          )}
          <div className="timehead">
            <h3>
              {n ? w.past : w.project} · {t.month} {period}
            </h3>
            <span>{report}</span>
          </div>
          <div className="tiles">
            {(
              [
                [w.need, model.need],
                [w.cash + (n ? "" : " · 0"), n ? m.cash : model.openingCash],
                [w.debt + (n ? "" : " · 0"), n ? m.debt : f.loan],
                [t.revenue, m.revenue],
                [t.opex, m.opex],
                [w.netYear + " · " + (year + 1), annual],
                [w.grossProfit, m.grossProfit],
                ["EBITDA", m.ebitda],
                ["EBIT", m.ebit],
                [t.net, m.net],
                [w.fcf, m.fcf],
                [w.cashFlow, m.cashFlow],
              ] as const
            ).map(([title, v]) => (
              <div key={title}>
                {title}
                <strong className={v < 0 ? "loss" : ""}>{money(v)}</strong>
              </div>
            ))}
          </div>
          <h3>
            {w.project} · {l.years} {w.years}
          </h3>
          <div className="tiles">
            {[
              ["NPV", money(model.npv)],
              [
                "IRR · " + w.years,
                model.irr.length === 0
                  ? w.undefined
                  : model.irr.length > 1
                    ? w.multiple
                    : fmt(model.irr[0]) + "%",
              ],
              ["ROI", fmt(model.roi) + "%"],
              [w.simple, term(model.simple)],
              [w.discounted, term(model.discounted)],
              [
                w.breakEven + " · " + t.month + " " + period,
                m.breakEven === null ? w.undefined : fmt(m.breakEven),
              ],
            ].map(([title, v]) => (
              <div key={title}>
                {title}
                <strong>{v}</strong>
              </div>
            ))}
          </div>
          <div className="plots">
            <Trend
              key={"sales" + total}
              month={t.month}
              count={n}
              money={money}
              series={[
                {
                  name: t.revenue,
                  values: model.rows.map((r) => r.revenue),
                  color: "#59e8cf",
                },
                {
                  name: t.opex,
                  values: model.rows.map((r) => r.opex),
                  color: "#f7ae63",
                },
              ]}
            />
            <Trend
              key={"cash" + total}
              month={t.month}
              count={n}
              money={money}
              series={[
                {
                  name: w.cumulative,
                  values: model.rows.map((r) => r.cumulative),
                  color: "#59e8cf",
                },
              ]}
            />
            <Trend
              key={"debt" + total}
              month={t.month}
              count={n}
              money={money}
              series={[
                {
                  name: w.debt,
                  values: model.rows.map((r) => r.debt),
                  color: "#69b6ff",
                },
              ]}
            />
            <figure className="trend">
              <figcaption>{w.need}</figcaption>
              {(
                [
                  [words(lang).land, base.land],
                  [words(lang).build, base.building],
                  [t.equipment, base.machines],
                  [t.ai, base.digital],
                  [t.robots, base.robot],
                  [t.renewable, base.panels],
                  [fw.environment, base.environment],
                  [fw.startup, base.startup],
                  [w.working, f.working],
                ] as const
              )
                .filter(([, v]) => v > 0)
                .map(([label, v]) => (
                  <div className="slice" key={label}>
                    <span>{label}</span>
                    <b style={{ width: (100 * v) / model.need + "%" }} />
                    {fmt((v * 100) / model.need)}%
                  </div>
                ))}
            </figure>
          </div>
          <details
            className="decision comparison"
            open={compare}
            onToggle={(e) => show(e.currentTarget.open)}
          >
            <summary>{w.compare}</summary>
            {compare && (
              <Suspense fallback={<progress />}>
                <Compare
                  source={source}
                  choose={choose}
                  edit={edit}
                  set={setEdit}
                  records={records}
                  ledger={l}
                  base={base}
                  model={model}
                  lang={lang}
                  money={money}
                  relative={relative}
                  report={report}
                  apply={update}
                  auto={auto}
                />
              </Suspense>
            )}
          </details>
          {table(false)}
          {f.loan > 0 && table(true)}
        </>
      )}
    </section>
  );
}
