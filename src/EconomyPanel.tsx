import { AmountInput, DisplayCurrency } from "./AmountInput";
import { useContext } from "react";
import {
  checked,
  monthlyFloor,
  bounds,
  cpiReference,
  profiles,
  stress,
  type Metric,
} from "./economy";
import { countries, type Plan } from "./model";
import { type Setup } from "./sector";
import { messages, type Language } from "./messages";
import { words } from "./words";
import { timeWords } from "./timeWords";
import { sectorWords } from "./sectorWords";
import type { Base } from "./timeline";
export function EconomyPanel({
  p,
  s,
  lang,
  result,
  change,
  money,
}: {
  p: Plan;
  s?: Setup;
  lang: Language;
  result: Base | null;
  change?: (p: Plan, s?: Setup) => void;
  money: (n: number) => string;
}) {
  const c = countries[p.country],
    t = messages[lang],
    w = timeWords(lang),
    labels = words(lang),
    ref = profiles[c.id],
    cpi = cpiReference(c.id);
  const { code: currency } = useContext(DisplayCurrency);
  const fmt = (x: number) =>
    x.toLocaleString(lang, { maximumFractionDigits: 5 });
  const economy = p.economy ?? {};
  const base = {
    electricity: c.power * (p.openingRate ?? c.fx),
    construction: c.site * (p.openingRate ?? c.fx),
    plot: c.site * (p.openingRate ?? c.fx) * 0.1,
    salary: s?.values.wage ?? c.wage * (p.openingRate ?? c.fx),
    inflation: 0,
    minimum: undefined,
  };
  const salary = s ? s.values.wage! : (economy.salary?.value ?? base.salary);
  const minimum = economy.minimum?.value;
  function update(k: Metric | "tax", value: number, reference = false) {
    const date = new Date().toISOString();
    if (k === "tax")
      change?.({
        ...p,
        tax: value,
        taxRegion: reference ? c.id : undefined,
        taxReferenceDate: reference ? date : undefined,
      });
    else if (k === "salary" && s)
      change?.(p, {
        ...s,
        values: { ...s.values, wage: value },
        edits: { ...s.edits, wage: date },
      });
    else
      change?.({
        ...p,
        economy: {
          ...economy,
          [k]: { value, date, source: reference ? "reference" : undefined },
        },
      });
  }
  const risk = result && stress(result);
  return (
    <details className="decision economy">
      <summary>
        {w.economy} · {c.id} · {currency}
      </summary>
      <p>
        {w.stamp} · {checked} · {w.scope}
      </p>
      <div className="techgrid">
        {(
          [
            ["inflation", w.inflation + " · CPI 2025", cpi, " %"],
            ["minimum", w.floor, ref.floor, ""],
            ["tax", w.corp, ref.tax, " %"],
            ["electricity", t.energy + " · 2025", ref.energy, ""],
          ] as const
        ).map(([k, label, r, suffix]) => (
          <div key={k}>
            {label}
            <strong>
              {r
                ? suffix
                  ? fmt(r.amount) + suffix
                  : money(r.amount)
                : t.missing}
            </strong>
            {r && (
              <>
                <a href={r.url} target="_blank" rel="noreferrer">
                  {r.label.replace(c.currency + "/", "/")} ↗
                </a>
                {k === "minimum" && ref.floor.hours && (
                  <small>
                    ≈ {fmt(ref.floor.hours)} h/{t.month} ·{" "}
                    {money(monthlyFloor(c.id))}
                  </small>
                )}
                {change && (
                  <button
                    type="button"
                    data-reference={k}
                    onClick={() =>
                      update(
                        k,
                        k === "minimum" ? monthlyFloor(c.id) : r.amount,
                        true,
                      )
                    }
                  >
                    {w.useRef}
                  </button>
                )}
              </>
            )}
          </div>
        ))}
      </div>
      <p>
        {w.sampleHint} · {w.base.split(" · ").at(-1)}
      </p>
      <div className="inputs">
        {(
          [
            ["electricity", t.energy, currency + "/kWh"],
            ["plot", labels.land, currency + "/m²"],
            ["construction", labels.build, currency + "/m²"],
            ["salary", sectorWords(lang).wage, currency],
            ["minimum", w.benchmark, currency],
            ["inflation", w.inflation, "%"],
            ["tax", w.corp, "%"],
          ] as const
        ).map(([k, label, unit]) => {
          const item = k === "tax" ? undefined : economy[k];
          const value =
            k === "tax"
              ? p.tax
              : k === "salary"
                ? salary
                : (item?.value ?? base[k]);
          const date =
            k === "tax"
              ? p.taxReferenceDate
              : k === "salary" && s
                ? s.edits.wage
                : item?.date;
          const [min, max] = k === "tax" ? [0, 100] : bounds[k];
          return (
            <label key={k}>
              {label} · {unit}
              <AmountInput
                monetary={unit !== "%"}
                type="number"
                name={"econ-" + k}
                min={min}
                max={max}
                step="any"
                readOnly={!change}
                placeholder={t.optional}
                value={value}
                onValue={(amount, blank) => {
                  if (blank && (k === "tax" || k === "minimum")) {
                    if (k === "tax")
                      change?.({
                        ...p,
                        tax: null,
                        taxRegion: undefined,
                        taxReferenceDate: undefined,
                      });
                    else {
                      const next = { ...economy };
                      delete next.minimum;
                      change?.({ ...p, economy: next });
                    }
                  } else update(k, amount);
                }}
              />
              <small>
                {date
                  ? (k === "tax" || item?.source === "reference"
                      ? k === "inflation" || k === "electricity"
                        ? "2025"
                        : w.stamp
                      : labels.user) +
                    " · " +
                    new Date(date).toLocaleDateString(lang)
                  : value == null
                    ? t.missing
                    : k === "tax"
                      ? labels.user
                      : t.sample}
              </small>
            </label>
          );
        })}
      </div>
      {minimum !== undefined && salary < minimum && (
        <p role="alert">
          {sectorWords(lang).wage} &lt; {w.benchmark} ·{" "}
          {money(minimum - salary)}
        </p>
      )}
      {risk && (
        <div className="techgrid">
          <div>
            {w.exposure}
            <strong>{risk.share === null ? "—" : fmt(risk.share) + "%"}</strong>
          </div>
          <div>
            {w.riskTest}
            <strong className={risk.after < 0 ? "loss" : ""}>
              {money(risk.after)}
            </strong>
            {w.operating}
          </div>
        </div>
      )}
    </details>
  );
}
