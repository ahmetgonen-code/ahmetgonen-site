import { timeWords } from "./timeWords";
import { codes, type Quotes, factor } from "./fx";
import { words } from "./words";
import { messages, type Language } from "./messages";
export function Exchange({
  local,
  status,
  refresh,
  q,
  set,
  lang,
}: {
  local: string;
  status: "pending" | "ok" | "offline";
  refresh: () => Promise<Quotes | null>;
  q: Quotes;
  set: (q: Quotes) => void;
  lang: Language;
}) {
  const tw = timeWords(lang);
  const w = words(lang),
    t = messages[lang];
  return (
    <section className="exchange">
      <label>
        {w.report}{" "}
        <select
          name="report"
          value={q.report}
          onChange={(e) => set({ ...q, report: e.target.value })}
        >
          {codes.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </label>
      <div>
        {q.dates && (
          <>
            1 USD ={" "}
            {q.rates[local].toLocaleString(lang, {
              maximumSignificantDigits: 7,
            })}{" "}
            {local} ·{" "}
          </>
        )}
        <a href="https://frankfurter.dev/" target="_blank" rel="noreferrer">
          Frankfurter ↗
        </a>{" "}
        · {q.dates ? Object.values(q.dates).sort()[0] : t.sample}{" "}
        {Object.keys(q.edited).length > 0 && " · " + w.user}
        {status === "offline" && tw.offlineFx}
        <button
          type="button"
          data-refresh="fx"
          disabled={status === "pending"}
          onClick={async () => {
            const fresh = await refresh();
            if (fresh) set({ ...fresh, report: q.report });
          }}
        >
          {status === "pending" ? "…" : tw.refreshFx}
        </button>
      </div>
      <details>
        <summary>1 USD · {w.report}</summary>

        <div className="inputs">
          {codes.map((c) => (
            <div key={c}>
              <label>
                {c}
                <input
                  name={"fx" + c}
                  type="number"
                  step="any"
                  disabled={c === "USD"}
                  value={Number.isFinite(q.rates[c]) ? q.rates[c] : ""}
                  onChange={(e) =>
                    set({
                      ...q,
                      rates: { ...q.rates, [c]: e.target.valueAsNumber },
                      edited: { ...q.edited, [c]: new Date().toISOString() },
                    })
                  }
                />
                {q.edited[c]
                  ? w.user +
                    " · " +
                    new Date(q.edited[c]).toLocaleDateString(lang)
                  : c === "USD"
                    ? "1 USD"
                    : (q.dates?.[c] ?? t.sample + " · " + t.missing)}
              </label>
            </div>
          ))}
        </div>
      </details>
      {factor(local, q) === null && <p role="alert">{w.rate}</p>}
    </section>
  );
}
