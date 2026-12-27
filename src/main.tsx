import { Feedback } from "./Feedback";
import { OpenFile, Reports } from "./Reports";
import { blank, validRecord, type RecordItem } from "./scenarioFile";
import { About } from "./About";
import { Modes, Guide, type Mode } from "./Modes";
import { AmountInput, DisplayCurrency } from "./AmountInput";
import { EconomyPanel } from "./EconomyPanel";
import { Investments } from "./Investments";
import Timeline from "./ProjectionPanel";
import { begin, validLedger, type Ledger } from "./timeline";
import { timeWords } from "./timeWords";
import { financeWords } from "./financeWords";
import { assumptions, rates } from "./finance";
import { audio } from "./audio";
import { Mixer, Speaker } from "./AudioControls";
import Workshop from "./Workshop";
import { type Setup, setup, simulate, correct, space } from "./sector";
import { sectorWords } from "./sectorWords";
import { type Glass, preset, sane, fits, glassResult } from "./glass";
import Studio from "./Studio";
import { words } from "./words";
import {
  snapshot as fxFallback,
  fetchRates,
  factor,
  initial,
  type Quotes,
} from "./fx";
import { Exchange } from "./Exchange";
import { useState, useEffect, useMemo } from "react";
import { createRoot } from "react-dom/client";
import {
  Layers,
  ArrowRight,
  ArrowLeft,
  Globe2,
  ShieldCheck,
  Settings,
  Info,
  BookOpen,
  Plus,
  FolderOpen,
  Trash2,
  House,
  Save,
  Factory as Mill,
  Check,
  Boxes,
  Wheat,
  FlaskConical,
  Cpu,
  Car,
} from "lucide-react";
import Factory from "./Factory";
import { languages, messages, type Language } from "./messages";
import { legal, version } from "./legal";
import {
  calculate,
  countries,
  defaults,
  countryPlan,
  fields,
  limits,
  valid,
  validShare,
  type Plan,
} from "./model";
import "./style.css";

const menu = {
  start: Plus,
  resume: FolderOpen,
  help: BookOpen,
  settings: Settings,
  about: Info,
  legal: ShieldCheck,
};
const factories = {
  metal: Boxes,
  food: Wheat,
  glass: FlaskConical,
  electronics: Cpu,
  parts: Car,
};
const keys = <T extends object>(obj: T) => Object.keys(obj) as (keyof T)[];
type Screen =
  | "gate"
  | "exit"
  | "home"
  | "country"
  | "plant"
  | "config"
  | "dashboard"
  | Exclude<keyof typeof menu, "start">;
const prefix = "industry55.";
function read<T>(key: string, fallback: T): T {
  try {
    return JSON.parse(localStorage.getItem(prefix + key) ?? "null") ?? fallback;
  } catch {
    return fallback;
  }
}
function MarketSplit({
  plan,
  update,
  lang,
}: {
  plan: Plan;
  update: (plan: Plan) => void;
  lang: Language;
}) {
  const t = messages[lang];
  const [value, setValue] = useState(String(plan.domesticShare ?? 50));
  const n = Number(value);
  const ok = value !== "" && validShare(n);
  return (
    <div className="market-split">
      <label>
        {t.domestic} %
        <input
          type="number"
          name="domesticShare"
          required
          min={0}
          max={100}
          step="0.01"
          value={value}
          onChange={(e) => {
            const input = e.currentTarget;
            setValue(input.value);
            if (validShare(input.valueAsNumber))
              update({ ...plan, domesticShare: input.valueAsNumber });
          }}
        />
      </label>
      <label>
        {t.export} %
        <input
          type="number"
          name="exportShare"
          readOnly
          value={ok ? Math.round((100 - n) * 100) / 100 : ""}
        />
      </label>
      {!ok && <small role="alert">{t.invalid} 0–100% · 0.01%</small>}
    </div>
  );
}
function App() {
  const [mode, setMode] = useState<Mode>("EXPERT");
  const expert = mode === "EXPERT",
    express = mode === "EXPRESS";
  useEffect(() => audio.mount(), []);
  const [lang, setLang] = useState<Language>(() => {
    const requested = new URLSearchParams(location.search).get(
      "lang",
    ) as Language;
    if (keys(languages).includes(requested)) return requested;
    const l = read("language", "tr" as Language);
    return keys(languages).includes(l) ? l : "tr";
  });
  const [page, setPage] = useState<Screen>(() =>
    read("consent", { version: "" }).version === version ? "home" : "gate",
  );
  const [checked, check] = useState(false);
  const [problem, error] = useState(false);
  const [snapshot, setSnapshot] = useState(() => {
    try {
      return localStorage.getItem(prefix + "records");
    } catch {
      return null;
    }
  });
  const [records, setRecords] = useState<RecordItem[]>(() => {
    const list = read<RecordItem[]>("records", []);
    return Array.isArray(list) ? list.filter(validRecord) : [];
  });
  const [info, setInfo] = useState(blank);
  const [plan, update] = useState<Plan>(defaults());
  const [book, setBook] = useState<Ledger>();
  const ledger = useMemo(() => book ?? begin(plan), [book, plan]);
  const tw = timeWords(lang);
  const [saved, setSaved] = useState(false);
  const t = messages[lang],
    fw = financeWords(lang);
  const unreadable = (() => {
    try {
      const raw = JSON.parse(snapshot ?? "[]");
      return !Array.isArray(raw) || raw.length !== records.length;
    } catch {
      return true;
    }
  })();
  const region = new Intl.DisplayNames([lang], { type: "region" });
  const country = countries[plan.country];
  const currency = country.currency;
  const plant = t[keys(factories)[plan.plant]];
  const [quotes, setQuotes] = useState<Quotes | null>(null);
  const [latest, setLatest] = useState(() => {
    const stored = read<Quotes | null>("recentRates", null);
    return stored?.dates &&
      factor("USD", stored) &&
      Object.values(stored.dates).every(
        (d) => d >= "2026-12-26" && Date.parse(d) <= Date.now() + 86400000,
      )
      ? stored
      : fxFallback;
  });
  const [status, setStatus] = useState<"pending" | "ok" | "offline">("pending");
  async function refresh() {
    setStatus("pending");
    try {
      const fresh = await fetchRates();
      setLatest(fresh);
      try {
        localStorage.setItem(prefix + "recentRates", JSON.stringify(fresh));
      } catch {
        /* Continue in memory when storage is unavailable. */
      }
      setStatus("ok");
      return fresh;
    } catch {
      setStatus("offline");
      return null;
    }
  }
  useEffect(() => {
    void refresh();
  }, []);
  const q = quotes ?? { ...latest, report: currency };
  const multiplier = factor(currency, q);
  const formatter = new Intl.NumberFormat(lang, {
    style: "currency",
    currency: q.report,
    currencyDisplay: "code",
    maximumFractionDigits: 2,
  });
  const precise = new Intl.NumberFormat(lang, {
    style: "currency",
    currency: q.report,
    currencyDisplay: "code",
    maximumSignificantDigits: 4,
  });
  const money = {
    format: (n: number) =>
      multiplier === null
        ? "—"
        : (n !== 0 && Math.abs(n * multiplier) < 0.01
            ? precise
            : formatter
          ).format(n * multiplier),
  };
  const exchange = (
    <Exchange
      local={currency}
      status={status}
      refresh={refresh}
      lang={lang}
      q={q}
      set={(v) => {
        setSaved(false);
        setQuotes(v);
      }}
    />
  );
  const num = new Intl.NumberFormat(lang, { maximumFractionDigits: 2 });
  const [glass, setGlass] = useState<Glass>();
  const [sector, setSector] = useState<Setup>();
  const output = useMemo(
    () =>
      sector && valid(plan) && correct(plan, sector) && space(plan, sector)
        ? simulate(plan, sector)
        : null,
    [plan, sector],
  );
  const result = useMemo(
    () =>
      sector
        ? output
        : valid(plan)
          ? glass
            ? sane(glass) && fits(plan, glass)
              ? glassResult(plan, glass)
              : null
            : calculate(plan)
          : null,
    [sector, output, plan, glass],
  );
  const changeConfig = (next: Plan, setup?: Setup) => {
    update(next);
    if (setup) setSector(setup);
    if (book && !book.history.length)
      setBook({
        ...book,
        terms: {
          ...book.terms,
          ...(next.tax !== plan.tax || next.taxRegion !== plan.taxRegion
            ? { tax: next.tax ?? 0, taxRegion: next.taxRegion }
            : {}),
          ...(next.economy?.inflation !== plan.economy?.inflation
            ? { inflation: next.economy?.inflation?.value ?? 0 }
            : {}),
        },
      });
  };
  const economyPanel = (
    <EconomyPanel
      p={plan}
      s={sector}
      lang={lang}
      money={money.format}
      result={result}
      change={page === "config" ? changeConfig : undefined}
    />
  );
  const studio = sector ? (
    <Workshop
      p={plan}
      s={sector}
      res={output}
      set={page === "config" ? setSector : undefined}
      lang={lang}
      money={money}
    />
  ) : glass ? (
    <Studio
      p={plan}
      g={glass}
      lang={lang}
      money={money}
      set={page === "config" ? setGlass : undefined}
    />
  ) : page === "config" ? (
    <button
      onClick={() =>
        plan.plant === 2 ? setGlass(preset(plan)) : setSector(setup(plan))
      }
    >
      {plant} · 3D
    </button>
  ) : null;
  const step = (
    ["country", "plant", "config", "dashboard"] as Screen[]
  ).indexOf(page);
  useEffect(() => {
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    document.documentElement.lang = lang;
  }, [lang]);
  function go(screen: Screen) {
    setPage(screen);
    setSaved(false);
    check(false);
    window.scrollTo(0, 0);
  }
  function write(key: string, value: unknown) {
    try {
      localStorage.setItem(prefix + key, JSON.stringify(value));
      return true;
    } catch {
      error(true);
      audio.play("warning");
      return false;
    }
  }
  function store(next: RecordItem[]) {
    try {
      const raw = localStorage.getItem(prefix + "records");
      const stored = JSON.parse(raw ?? "[]");
      if (
        raw !== snapshot ||
        !Array.isArray(stored) ||
        stored.length !== records.length
      )
        throw Error();
    } catch {
      error(true);
      audio.play("warning");
      return false;
    }
    if (!write("records", next)) return false;
    setSnapshot(JSON.stringify(next));
    setRecords(next);
    audio.play("ok");
    return true;
  }
  function openRecord(v: RecordItem) {
    setInfo(v.info ?? blank);
    setBook(v.ledger);
    setSector(v.sector);
    setGlass(v.glass);
    update(v.plan);
    setQuotes(v.quotes ?? initial(countries[v.plan.country].currency));
    go("dashboard");
  }
  function saveCurrent() {
    return store([
      {
        info,
        date: new Date().toISOString(),
        plan,
        quotes: q,
        sector,
        glass,
        ledger,
      },
      ...records,
    ]);
  }
  const selector = (
    <label className="language">
      <Globe2 size={17} />
      <select
        aria-label={t.language}
        value={lang}
        onChange={(event) => {
          const l = event.target.value as Language;
          setLang(l);
          if (location.search)
            history.replaceState(null, "", location.pathname + "?lang=" + l);
          check(false);
          write("language", l);
        }}
      >
        {keys(languages).map((l) => (
          <option key={l} value={l}>
            {languages[l]}
          </option>
        ))}
      </select>
    </label>
  );
  const back = (target: Screen = "home") => (
    <button onClick={() => go(target)}>
      <ArrowLeft />
      {t.back}
    </button>
  );
  const summary = (
    <div className="summary">
      <Mill />
      {region.of(country.id)} · {plant} · {q.report}
    </div>
  );
  const notice = (
    <div className="muted">
      {t.sample} · {t.warning} {fw.scenario}
    </div>
  );
  return (
    <DisplayCurrency.Provider value={{ code: q.report, rate: multiplier }}>
      <header>
        <div className="brand" dir="ltr">
          <Layers /> INDUSTRY <em>5.5</em>
        </div>
        <div className="flex gap-3 items-center">
          {!["gate", "exit", "home"].includes(page) && (
            <button aria-label="INDUSTRY 5.5" onClick={() => go("home")}>
              <House />
            </button>
          )}
          {selector}
          <Speaker lang={lang} />
        </div>
      </header>
      <main>
        {unreadable && <p role="alert">{fw.recordError}</p>}
        {problem && <p role="alert">{t.storage}</p>}
        {page === "home" ? (
          <section className="hero">
            <div>
              <small>INDUSTRY 5.5 &nbsp; / &nbsp; V2.2</small>
              <h1>{t.title}</h1>
              <p>{t.slogan}</p>
              <Modes home mode={mode} set={setMode} lang={lang} />
              <nav>
                {keys(menu).map((key) => {
                  const Icon = menu[key];
                  return (
                    <button
                      key={key}
                      className={key === "start" ? "primary" : ""}
                      onClick={() => {
                        if (key === "start") {
                          update(defaults());
                          go("country");
                        } else go(key);
                      }}
                    >
                      <Icon />
                      {t[key]}
                      {key === "resume" && (
                        <b>{records.length.toLocaleString(lang)}</b>
                      )}
                      <ArrowRight className="ms-auto" />
                    </button>
                  );
                })}
              </nav>
            </div>
            <Factory />
          </section>
        ) : page === "exit" ? (
          <section className="panel">
            <h1>INDUSTRY 5.5</h1>
            {back("gate")}
          </section>
        ) : page === "gate" || page === "legal" ? (
          <section className="panel legal">
            <small>
              <ShieldCheck /> INDUSTRY 5.5 · V{version}
            </small>
            <h2>{t.legal}</h2>
            <article tabIndex={0}>{legal[lang]}</article>
            {page === "gate" ? (
              <>
                <label className="agree">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={(e) => check(e.target.checked)}
                  />
                  {t.agree}
                </label>
                <div className="actions">
                  <button onClick={() => go("exit")}>{t.exit}</button>
                  <button
                    className="primary"
                    disabled={!checked}
                    onClick={() => {
                      write("consent", {
                        date: new Date().toISOString(),
                        language: lang,
                        version,
                      });
                      go("home");
                    }}
                  >
                    {t.accept}
                    <ArrowRight />
                  </button>
                </div>
              </>
            ) : (
              back()
            )}
          </section>
        ) : (
          <section className="panel">
            {step >= 0 && (
              <small>INDUSTRY 5.5 &nbsp; / &nbsp; 0{step + 1} — 04</small>
            )}
            <h2>{t[page]}</h2>
            {step >= 0 && (
              <Modes
                id={step > 0 ? country.id : undefined}
                mode={mode}
                set={setMode}
                lang={lang}
              />
            )}
            {page === "help" && <Guide lang={lang} />}
            {page === "settings" && (
              <div className="mb-6">
                {selector}
                <Mixer lang={lang} />
              </div>
            )}
            {page === "about" && <About lang={lang} notice={notice} />}
            {page === "resume" && <OpenFile lang={lang} open={openRecord} />}
            {page === "resume" &&
              (records.length === 0 ? (
                <p>{t.missing}</p>
              ) : (
                records.map(({ plan: p, date }, i) => (
                  <div className="row" key={date}>
                    <button
                      className="flex-1 flex-wrap"
                      onClick={() => {
                        openRecord(records[i]);
                      }}
                    >
                      <FolderOpen />
                      {records[i].info?.scenario}{" "}
                      {region.of(countries[p.country].id)} ·{" "}
                      {t[keys(factories)[p.plant]]}{" "}
                      <span>
                        {new Date(date).toLocaleString(lang)} · {t.month}{" "}
                        {records[i].ledger?.history.length ?? 0}
                      </span>
                    </button>
                    <button
                      aria-label={t.delete}
                      onClick={() => {
                        if (confirm(t.confirm))
                          store(records.filter((_, j) => j !== i));
                      }}
                    >
                      <Trash2 />
                    </button>
                  </div>
                ))
              ))}
            {page === "country" && (
              <div className="choices">
                {countries.map((c, i) => (
                  <button
                    key={c.id}
                    data-cue="country"
                    onClick={() => {
                      update(defaults(i));
                      go("plant");
                    }}
                  >
                    <b>{c.id}</b>
                    {region.of(c.id)}
                    <span className="ms-auto">{c.currency}</span>
                  </button>
                ))}
              </div>
            )}
            {page === "plant" && (
              <>
                <p>
                  {region.of(country.id)} · {currency}
                </p>
                <div className="choices">
                  {keys(factories).map((k, i) => {
                    const Icon = factories[k];
                    return (
                      <button
                        key={k}
                        disabled={status === "pending"}
                        data-cue="build"
                        onClick={() => {
                          const next = countryPlan(
                            plan.country,
                            i,
                            latest.rates[currency],
                          );
                          setInfo(blank);
                          setSector(i === 2 ? undefined : setup(next));
                          setGlass(i === 2 ? preset(next) : undefined);
                          setBook(undefined);
                          setQuotes(null);
                          update(next);
                          go("config");
                        }}
                      >
                        <Icon />
                        {t[k]}
                      </button>
                    );
                  })}
                </div>
              </>
            )}
            {page === "config" && (
              <>
                {summary}
                {exchange}
                {!express && economyPanel}
                {expert && studio}
                {!express && result && multiplier && (
                  <Investments
                    plan={plan}
                    sector={sector}
                    glass={glass}
                    money={money.format}
                    lang={lang}
                    set={page === "config" ? update : undefined}
                  />
                )}
                {notice}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (result && multiplier) {
                      audio.play("ok");
                      go("dashboard");
                    }
                  }}
                >
                  <div className="inputs">
                    {fields.map((key, i) => {
                      if (express && key !== "capital" && key !== "capacity")
                        return null;
                      const [min, max] = limits[key];
                      return (
                        <label key={key}>
                          {(glass || sector) && key === "equipment"
                            ? words(lang).aux
                            : t[key]}{" "}
                          {i >= 6
                            ? "%"
                            : key === "capital" || key === "equipment"
                              ? q.report
                              : ""}
                          <AmountInput
                            monetary={key === "capital" || key === "equipment"}
                            type="number"
                            name={key}
                            required={key !== "tax"}
                            min={min}
                            max={max}
                            step={
                              ["tax", "capital", "equipment"].includes(key)
                                ? "any"
                                : 1
                            }
                            placeholder={key === "tax" ? t.optional : undefined}
                            value={plan[key]}
                            onValue={(amount, blank) =>
                              changeConfig({
                                ...plan,
                                ...(key === "tax"
                                  ? {
                                      taxReferenceDate: undefined,
                                      taxRegion: undefined,
                                    }
                                  : {}),
                                [key]: blank && key === "tax" ? null : amount,
                              })
                            }
                          />
                        </label>
                      );
                    })}
                    <div>
                      <label>
                        {t.market}
                        <select
                          name="market"
                          value={plan.market}
                          onChange={(e) =>
                            update({ ...plan, market: +e.target.value })
                          }
                        >
                          <option value={0}>{t.domestic}</option>
                          <option value={1}>{t.export}</option>
                          <option value={2}>{t.mixed}</option>
                        </select>
                      </label>
                      {plan.market === 2 && (
                        <MarketSplit plan={plan} update={update} lang={lang} />
                      )}
                    </div>
                  </div>
                  <details hidden={!expert} className="audit">
                    <summary>
                      {fw.assume} · {t.sample}
                    </summary>
                    <div className="inputs">
                      {rates
                        .filter((k) => k !== "stoppage" || glass || sector)
                        .map((k) => (
                          <label key={k}>
                            {fw[k]} %
                            <input
                              name={k}
                              required
                              type="number"
                              min={0}
                              max={100}
                              step="any"
                              value={
                                Number.isNaN(plan[k])
                                  ? ""
                                  : (plan[k] ?? assumptions[k])
                              }
                              onChange={(e) =>
                                update({ ...plan, [k]: e.target.valueAsNumber })
                              }
                            />
                          </label>
                        ))}
                    </div>
                  </details>
                  <p aria-live="polite">
                    {result
                      ? t.capex +
                        " · " +
                        money.format(result.outlay) +
                        " / " +
                        t.balance +
                        " · " +
                        money.format(result.balance)
                      : t.invalid}
                    {!result && !expert && (
                      <button type="button" onClick={() => setMode("EXPERT")}>
                        EXPERT
                      </button>
                    )}
                  </p>
                  <div className="actions">
                    <button type="button" onClick={() => go("plant")}>
                      <ArrowLeft />
                      {t.back}
                    </button>
                    <button
                      disabled={!result || !multiplier}
                      className="primary"
                    >
                      {t.dashboard}
                      <ArrowRight />
                    </button>
                  </div>
                </form>
              </>
            )}
            {page === "dashboard" && result && (
              <>
                {summary}
                {exchange}
                {!express && economyPanel}
                {expert && studio}
                {!express && result && multiplier && (
                  <Investments
                    plan={plan}
                    sector={sector}
                    glass={glass}
                    money={money.format}
                    lang={lang}
                  />
                )}
                {notice}
                {!express && (
                  <Timeline
                    records={records}
                    relative={(code) => q.rates[currency] / q.rates[code]}
                    saved={saved}
                    base={result}
                    shifts={plan.shifts}
                    ledger={ledger}
                    update={(v) => {
                      setBook(v);
                      setSaved(false);
                    }}
                    lang={lang}
                    money={money.format}
                    currency={q.report}
                    report={q.report}
                    enabled={!!multiplier}
                    taxMissing={plan.tax === null}
                  />
                )}
                <h3>{tw.base}</h3>
                <div className="metrics">
                  {(
                    [
                      "outlay",
                      "balance",
                      "units",
                      "revenue",
                      "opex",
                      "depreciation",
                      "cash",
                      "profit",
                      "netCash",
                      "net",
                      "roi",
                      "payback",
                    ] as const
                  ).map((k) => {
                    const n = result[k];
                    return (
                      <div key={k}>
                        {k === "outlay"
                          ? t.capex
                          : k === "units"
                            ? fw.saleable
                            : k === "depreciation" ||
                                k === "cash" ||
                                k === "netCash"
                              ? fw[k]
                              : t[k]}
                        {[
                          "revenue",
                          "opex",
                          "depreciation",
                          "cash",
                          "netCash",
                          "profit",
                          "net",
                        ].includes(k) && " / " + t.month}
                        <strong className={n !== null && n < 0 ? "loss" : ""}>
                          {n === null
                            ? k === "net" || k === "netCash"
                              ? t.missing
                              : t.none
                            : k === "roi"
                              ? num.format(n) + "%"
                              : k === "payback"
                                ? num.format(n) + " " + t.month
                                : k === "units"
                                  ? num.format(n)
                                  : money.format(n)}
                        </strong>
                      </div>
                    );
                  })}
                </div>
                {!express && (
                  <>
                    <details className="audit">
                      <summary>{fw.assume} · CAPEX / OPEX</summary>
                      {(
                        [
                          ["CAPEX", result.capex],
                          [words(lang).land, result.land],
                          [words(lang).build, result.building],
                          [t.equipment + " + " + t.automation, result.machines],
                          [t.ai, result.digital],
                          [t.robots, result.robot],
                          [t.renewable, result.panels],
                          [fw.environment, result.environment],
                          [fw.startup, result.startup],
                          [fw.employer + " / " + t.month, result.employer],
                          [t.tax + " / " + t.month, result.taxCost],
                        ] as const
                      ).map(([label, n]) => (
                        <div className="row" key={label}>
                          {label}
                          <span>
                            {n === null ? t.missing : money.format(n)}
                          </span>
                        </div>
                      ))}
                    </details>
                    <div className="choices">
                      <div>
                        <h3>{t.opex} · OPEX</h3>
                        <div className="row">
                          {fw.software}
                          <span>{money.format(result.software)}</span>
                        </div>
                        {output && sector?.sector === 1 && (
                          <div className="row">
                            {sectorWords(lang).water}
                            <span>{money.format(output.utilities)}</span>
                          </div>
                        )}
                        {(
                          [
                            "labor",
                            "energy",
                            "materials",
                            "logistics",
                            "maintenance",
                          ] as const
                        ).map((k) => (
                          <div key={k}>
                            <div className="row">
                              {t[k]}
                              <span>{money.format(result[k])}</span>
                            </div>
                            <progress value={result[k]} max={result.opex} />
                          </div>
                        ))}
                      </div>
                      <div>
                        <h3>INDUSTRY 5.5</h3>
                        {(["sustainability", "synergy"] as const).map((k) => (
                          <div key={k} className="my-5">
                            <div className="row">
                              {t[k]}
                              <span>{num.format(result[k])} / 100</span>
                            </div>
                            <progress value={result[k]} max="100" />
                          </div>
                        ))}
                      </div>
                    </div>
                  </>
                )}
                <Reports
                  lang={lang}
                  plant={plant}
                  open={openRecord}
                  base={result}
                  change={(v) => {
                    setInfo(v);
                    setSaved(false);
                  }}
                  record={{
                    plan,
                    info,
                    sector,
                    glass,
                    ledger,
                    quotes: q,
                    date: new Date().toISOString(),
                  }}
                  studio={expert ? null : studio}
                />
                <div className="actions">
                  {ledger.history.length ? (
                    <button
                      disabled={
                        !multiplier || !validLedger(ledger) || unreadable
                      }
                      onClick={() => {
                        if (saved || saveCurrent()) {
                          setBook(undefined);
                          go("config");
                        }
                      }}
                    >
                      {tw.branch}
                    </button>
                  ) : (
                    back("config")
                  )}
                  <button
                    className="primary"
                    data-sound-control=""
                    disabled={
                      unreadable || saved || !multiplier || !validLedger(ledger)
                    }
                    onClick={() => setSaved(saveCurrent())}
                  >
                    {saved ? (
                      <>
                        <Check />
                        {t.saved}
                      </>
                    ) : (
                      <>
                        <Save />
                        {t.save}
                      </>
                    )}
                  </button>
                </div>
                <Feedback lang={lang} />
              </>
            )}
            {step < 2 && back(page === "plant" ? "country" : "home")}
          </section>
        )}
      </main>
      <footer>
        <a
          className="site-back"
          href={
            (lang === "tr" ? "/" : lang === "zh" ? "/zh/" : "/en/") + "#apps"
          }
        >
          ← Ahmet Gönen
        </a>
        <span>INDUSTRY 5.5 &nbsp; / &nbsp; V2.2</span>
        <span className="flex items-center gap-2">
          <i />
          {t.sample}
        </span>
      </footer>
    </DisplayCurrency.Provider>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
