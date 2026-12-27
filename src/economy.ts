export const bounds = {
  electricity: [0, 1e7],
  plot: [0, 1e9],
  construction: [0, 1e9],
  salary: [1, 1e8],
  minimum: [0, 1e8],
  inflation: [-50, 100],
};
export type Metric = keyof typeof bounds;
export type Economy = Partial<
  Record<Metric, { value: number; date: string; source?: "reference" }>
>;
export function validEconomy(data: Economy) {
  return (
    !!data &&
    typeof data === "object" &&
    !Array.isArray(data) &&
    Object.entries(data).every(([k, x]) => {
      if (!Object.hasOwn(bounds, k) || !x) return false;
      const [min, max] = bounds[k as Metric];
      return (
        Number.isFinite(x.value) &&
        x.value >= min &&
        x.value <= max &&
        typeof x.date === "string" &&
        Number.isFinite(Date.parse(x.date)) &&
        (x.source === undefined || x.source === "reference")
      );
    })
  );
}
export const checked = "2026-12-26";
type Ref = { amount: number; url: string; label: string };
type Profile = {
  cpi: number;
  floor: Ref & { hours?: number };
  tax: Ref;
  energy?: Ref;
};
export const profiles: Record<string, Profile> = {
  TR: {
    cpi: 34.9,
    floor: {
      amount: 33030,
      label: "ÇSGB · TRY/mo · 01/2026",
      url: "https://csgb.gov.tr/Media/gm2fekds/asgari-%C3%BCcret-2026.pdf#page=1",
    },
    tax: {
      amount: 25,
      label: "GİB · KVK 32",
      url: "https://cdn.gib.gov.tr/api/gibportal-file/file/getFileResources?objectKey=arsiv%2Fyardim-kaynaklar%2Fyararli-bilgiler%2Fkurumlar-vergisi-oranlari.pdf#page=1",
    },
  },
  DE: {
    cpi: 2.17,
    floor: {
      amount: 13.9,
      hours: (40 * 52) / 12,
      label: "Bundesregierung · EUR/h · 01/2026",
      url: "https://www.bundesregierung.de/breg-de/service/fragen-und-anworten/mindestlohn-steigt-2391010",
    },
    tax: {
      amount: 15.825,
      label: "GTAI · KSt 15% + SolZ · + GewSt",
      url: "https://www.gtai.de/en/invest/investment-guide/corporate-taxation-in-germany",
    },
  },
  US: {
    cpi: 2.699,
    floor: {
      amount: 7.25,
      hours: (40 * 52) / 12,
      label: "DOL · USD/h · Federal",
      url: "https://www.dol.gov/general/topic/wages/minimumwage",
    },
    tax: {
      amount: 21,
      label: "IRS · Federal",
      url: "https://www.irs.gov/instructions/i1120",
    },
    energy: {
      amount: 0.0862,
      label: "EIA · USD/kWh",
      url: "https://www.eia.gov/EnergyExplained/electricity/prices-and-factors-affecting-prices.php",
    },
  },
  CN: {
    cpi: 0.1,
    floor: {
      amount: 2740,
      label: "Shanghai · CNY/mo · 07/2025",
      url: "https://www.shanghai.gov.cn/gwk/search/content/t0035_1434097",
    },
    tax: {
      amount: 25,
      label: "STA · Art. 4",
      url: "https://www.chinatax.gov.cn/eng/c102962/c102967/c102997/c103003/c5245840/content.html",
    },
  },
  IN: {
    cpi: 2.4,
    floor: {
      amount: 18456,
      label: "Delhi · Unskilled · INR/mo · 04/2025",
      url: "https://labour.delhi.gov.in/labour/current-minimum-wage-rate",
    },
    tax: {
      amount: 25.168,
      label: "§115BAA · 22% × 1.10 × 1.04",
      url: "https://wm.incometaxindia.gov.in/w/tax-rates-and-computation",
    },
  },
  AE: {
    cpi: 1.3,
    floor: {
      amount: 6000,
      label: "MoHRE · Emiratis · Private · AED/mo · 01/2026",
      url: "https://mohre.gov.ae/en/media-center/news/31/12/2025/mohre-raises-minimum-wage-for-emiratis-in-the-private-sector-to-aed-6000-per-month-effective-1",
    },
    tax: {
      amount: 9,
      label: "MoF · 0% ≤ AED 375,000",
      url: "https://mof.gov.ae/en/news/ministry-of-finance-confirms-applicable-taxable-income-threshold-for-corporate-tax-abu-dhabi-uae/",
    },
  },
  GB: {
    cpi: 3.88,
    floor: {
      amount: 12.71,
      hours: (40 * 52) / 12,
      label: "GOV.UK · GBP/h · 21+ · 04/2026",
      url: "https://www.gov.uk/national-minimum-wage-rates",
    },
    tax: {
      amount: 25,
      label: "GOV.UK · 19–25% · £50k–250k",
      url: "https://www.gov.uk/government/publications/rates-and-allowances-corporation-tax/rates-and-allowances-corporation-tax",
    },
  },
  MA: {
    cpi: 0.7,
    floor: {
      amount: 17.92,
      hours: 191,
      label: "SMIG · Industrie · MAD/h · 01/2026",
      url: "https://easy-rh.ma/assets/docs/officiels/decret-2-25-983-salaire-minimum-2026.pdf#page=2",
    },
    tax: {
      amount: 20,
      label: "PwC · 35% ≥ MAD 100M",
      url: "https://taxsummaries.pwc.com/morocco/corporate/taxes-on-corporate-income",
    },
  },
};
export function monthlyFloor(id: string) {
  const f = profiles[id].floor;
  return Math.round(f.amount * (f.hours ?? 1) * 100) / 100;
}
export function monthlyTax(income: number, rate: number, id?: string) {
  const profit = Math.max(0, income);
  if (id && profiles[id]?.tax.amount === rate) {
    const annual = profit * 12;
    if (id === "AE") return (Math.max(0, annual - 375000) * 0.09) / 12;
    if (id === "GB")
      return annual <= 50000
        ? profit * 0.19
        : profit * 0.25 - (Math.max(0, 250000 - annual) * 0.015) / 12;
    if (id === "MA" && annual >= 1e8) return profit * 0.35;
  }
  return profit * (rate / 100);
}
export function cpiReference(id: string): Ref {
  return {
    amount: profiles[id].cpi,
    label: id === "US" ? "BLS · CPI-U" : "World Bank · FP.CPI.TOTL.ZG",
    url:
      id === "US"
        ? "https://www.bls.gov/pir/spm/spm_chart_4_2025_data.htm"
        : "https://data.worldbank.org/indicator/FP.CPI.TOTL.ZG?locations=" + id,
  };
}
export function stress(r: {
  energy: number;
  labor: number;
  revenue: number;
  cash: number;
}) {
  const exposed = r.energy + r.labor;
  return {
    share: r.revenue > 0 ? (100 * exposed) / r.revenue : null,
    after: r.cash - 0.1 * exposed,
  };
}
