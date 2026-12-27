import { messages, type Language } from "./messages";
import { project, type Base } from "./timeline";
import { timeWords } from "./timeWords";
import { words } from "./words";
import { sectorWords } from "./sectorWords";
import { financeWords } from "./financeWords";
import { profiles, checked, cpiReference } from "./economy";
import { countries } from "./model";
import { layout } from "./layout";
import { cells } from "./sector";
import { factor } from "./fx";
import { reportWords } from "./reportWords";
import type { RecordItem } from "./scenarioFile";

export type Grid = (string | number)[][];
export function buildReport(
  record: RecordItem,
  b: Base & { kwh?: number; carbon?: number; sustainability?: number },
  lang: Language,
  plant: string,
) {
  const { plan: p, sector, glass, info } = record,
    q = record.quotes!,
    l = record.ledger!;
  const country = countries[p.country],
    ref = profiles[country.id],
    fx = factor(country.currency, q)!;
  const t = messages[lang],
    w = words(lang),
    tw = timeWords(lang),
    r = reportWords(lang),
    fw = financeWords(lang);
  const code = q.report;
  const money = (x: number | null) => (x === null ? t.missing : x * fx);
  const domestic =
    p.market === 2 ? (p.domesticShare ?? 50) : p.market === 0 ? 100 : 0;
  const name = new Intl.DisplayNames([lang], { type: "region" }).of(
    country.id,
  )!;
  const cover: Grid = [
    [r.scenario, info?.scenario || plant],
    [t.country, name],
    [t.plant, plant],
    [w.report, code],
    [
      t.market,
      t.domestic +
        " " +
        domestic +
        "% / " +
        t.export +
        " " +
        Number((100 - domestic).toFixed(2)) +
        "%",
    ],
    [t.capacity, p.capacity],
    [t.staff, p.staff],
    [t.shifts, p.shifts],
    [t.area, p.area],
  ];
  if (info?.company) cover.push([r.company, info.company]);
  if (info?.person) cover.push([r.person, info.person]);
  const base: Grid = [
    [tw.base.split("·").at(-1)!, code],
    [t.capital, money(p.capital)],
    [t.capex, money(b.outlay)],
    [w.land, money(b.land)],
    [w.build, money(b.building)],
    [t.equipment, money(b.machines)],
    [t.ai, money(b.digital)],
    [t.robots, money(b.robot)],
    [t.renewable, money(b.panels)],
    [fw.environment, money(b.environment)],
    [fw.startup, money(b.startup)],
    [t.balance, money(b.balance)],
    [fw.saleable, b.units],
    [t.revenue, money(b.revenue)],
    [t.opex, money(b.opex)],
    [t.labor, money(b.labor)],
    [t.energy, money(b.energy)],
    [t.materials, money(b.materials)],
    [t.maintenance, money(b.maintenance)],
    [t.logistics, money(b.logistics)],
    [fw.software, money(b.software)],
    [fw.depreciation, money(b.depreciation)],
    [t.profit, money(b.profit)],
    [t.tax, money(b.taxCost)],
    [t.net, money(b.net)],
    [t.roi + " %", b.roi],
    [t.payback + " · " + t.month, b.payback ?? t.missing],
  ];
  if (b.utilities)
    base.splice(20, 0, [sectorWords(lang).water, money(b.utilities)]);
  const labels = { ...t, ...w, ...sectorWords(lang), staff: t.staff };
  const counts = new Map<string, number>();
  for (const { kind } of sector
    ? cells(p, sector)
    : glass
      ? layout(p, glass)
      : []) {
    if (["staff", "ai", "logistics", "warehouse"].includes(kind)) continue;
    const key = labels[kind] ?? kind;
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  const equipment: Grid = [
    [t.automation + " %", p.automation],
    [t.ai + " %", p.ai],
    [t.robots + " %", p.robots],
    [t.renewable + " %", p.renewable],
    [w.kwh + " · kWh", b.kwh ?? t.missing],
    [w.carbon + " · t CO₂", b.carbon ?? t.missing],
    [t.sustainability + " / 100", b.sustainability ?? t.missing],
    [t.equipment, "×"],
    ...counts.entries(),
  ];
  const rows = project(b, { ...l, years: Math.max(l.years, 5) }).rows;
  const overview: Grid = [
    [tw.project, code],
    [tw.equity, money(l.terms.equity)],
    [tw.loan, money(l.terms.loan)],
    [tw.interest + " %", l.terms.interest],
    [tw.inflation + " %", l.terms.inflation],
    [t.tax + " %", l.terms.tax],
    [tw.past + " · " + t.month, l.history.length],
  ];
  for (const n of [12, 36, 60]) {
    const sum = (k: "revenue" | "opex" | "net" | "fcf") =>
      money(rows.slice(0, n).reduce((s, x) => s + x[k], 0));
    overview.push(
      ["1–" + n + " · " + t.month, r.total],
      [t.revenue, sum("revenue")],
      [t.opex, sum("opex")],
      [t.net, sum("net")],
      [tw.fcf, sum("fcf")],
      [tw.cash + " · " + n, money(rows[n - 1].cash)],
    );
  }
  const monthly: Grid = [
    [
      t.month,
      tw.sold,
      ...[
        t.revenue,
        t.opex,
        tw.payment,
        tw.beforeTax,
        t.tax,
        t.net,
        tw.fcf,
        tw.cash,
      ].map((x) => x + " · " + code),
    ],
    ...rows.map((x) => [
      x.month,
      x.sold,
      ...[
        x.revenue,
        x.opex,
        x.payment,
        x.beforeTax,
        x.taxCost,
        x.net,
        x.fcf,
        x.cash,
      ].map(money),
    ]),
  ];
  const sources: Grid = [
    [tw.economy, country.id + " · " + checked],
    ...[
      ref.floor,
      ref.tax,
      cpiReference(country.id),
      ...(ref.energy ? [ref.energy] : []),
    ].map((x) => [x.label, x.url]),
    [
      q.dates ? "Frankfurter" : "USD",
      q.dates ? "https://frankfurter.dev/" : t.sample,
    ],
    ...[...new Set([country.currency, code])].map((c) => [
      "1 USD = " + q.rates[c] + " " + c,
      q.edited[c]
        ? w.user + " · " + q.edited[c]
        : c === "USD"
          ? "USD"
          : (q.dates?.[c] ?? t.sample),
    ]),
    [t.sample, tw.sampleHint],
    [tw.economy, tw.scope],
    [t.legal, t.warning + " " + fw.scenario],
  ];
  if (p.tax === null) sources.push([t.tax, tw.zero]);
  return {
    lang,
    code,
    date: new Date(record.date).toLocaleString(lang),
    title: info?.scenario || plant,
    warning: t.sample + " · " + t.warning,
    sections: [
      { title: t.title, data: cover },
      { title: t.dashboard, data: base },
      { title: t.equipment, data: equipment },
      { title: tw.project, data: overview },
      { title: r.sources, data: sources },
    ],
    monthly,
  };
}
export type Report = ReturnType<typeof buildReport>;
