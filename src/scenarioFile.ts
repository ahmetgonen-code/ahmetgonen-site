import { valid, countries, type Plan } from "./model";
import { validLedger, type Ledger } from "./timeline";
import { factor, type Quotes } from "./fx";
import { sane, fits, type Glass } from "./glass";
import { correct, space, type Setup } from "./sector";
export const blank = { scenario: "", company: "", person: "" };
export type Info = typeof blank;
export type RecordItem = {
  plan: Plan;
  ledger?: Ledger;
  quotes?: Quotes;
  date: string;
  sector?: Setup;
  glass?: Glass;
  info?: Info;
};
export function validRecord(v: RecordItem) {
  try {
    return (
      valid(v?.plan) &&
      (!v.glass || !v.sector) &&
      (v.ledger === undefined || validLedger(v.ledger)) &&
      (v.sector === undefined ||
        (correct(v.plan, v.sector) && space(v.plan, v.sector))) &&
      (v.glass === undefined ||
        (v.plan.plant === 2 && sane(v.glass) && fits(v.plan, v.glass))) &&
      (v.quotes === undefined ||
        factor(countries[v.plan.country].currency, v.quotes) !== null) &&
      (v.info === undefined ||
        Object.keys(blank).every((k) => {
          const s = v.info![k as keyof Info];
          return (
            typeof s === "string" && s.length <= 64 && !/[\x00-\x1f]/.test(s)
          );
        })) &&
      typeof v.date === "string" &&
      Number.isFinite(Date.parse(v.date))
    );
  } catch {
    return false;
  }
}
export async function loadFile(file: File) {
  if (
    file.size > 8 * 1024 * 1024 ||
    !file.name.toLowerCase().endsWith(".ind55")
  )
    throw Error();
  const { format, version, record } = JSON.parse(await file.text());
  if (
    format !== "INDUSTRY5.5" ||
    version !== 1 ||
    !validRecord(record) ||
    !record.quotes ||
    !record.ledger
  )
    throw Error();
  return record as RecordItem;
}
export function download(blob: Blob, name: string) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 30000);
}
