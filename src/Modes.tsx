import { reportWords } from "./reportWords";
import { profiles, checked } from "./economy";
import { timeWords } from "./timeWords";
import { BookOpen } from "lucide-react";
import { messages, type Language } from "./messages";
const modes = ["EXPRESS", "PROFESSIONAL", "EXPERT"] as const;
export type Mode = (typeof modes)[number];
const copy: Record<
  Language,
  [
    string,
    string,
    string,
    string,
    string,
    string,
    string,
    string,
    string,
    string,
  ]
> = {
  tr: [
    "Simülasyon modu",
    "Sermaye, üretim hedefi ve pazar",
    "Personel, otomasyon, maliyetler ve dönem analizi",
    "3D tesis, makineler ve tüm varsayımlar",
    "Mod değişince gizlenen değerler hesaplamada kalır.",
    "Örnek senaryo",
    "İç pazarı %60 yapın. İhracat otomatik olarak %40 olur. Hedefi artırıp net kârı karşılaştırın.",
    "Yatırım harcamaları",
    "Aylık işletme giderleri",
    "Yıllık vergi öncesi kârın toplam yatırıma oranı",
  ],
  en: [
    "Simulation mode",
    "Capital, production target and market",
    "Staff, automation, costs and time analysis",
    "3D plant, machines and all assumptions",
    "Hidden values still count when you switch modes.",
    "Example scenario",
    "Set domestic sales to 60%. Exports adjust to 40%. Raise the target and compare net profit.",
    "Capital expenditure",
    "Monthly operating expenses",
    "Annual pre-tax profit divided by total investment",
  ],
  de: [
    "Simulationsmodus",
    "Kapital, Produktionsziel und Markt",
    "Personal, Automatisierung, Kosten und Zeitverlauf",
    "3D-Werk, Maschinen und alle Annahmen",
    "Ausgeblendete Werte bleiben beim Wechsel wirksam.",
    "Beispielszenario",
    "Setzen Sie den Inlandsanteil auf 60 %. Der Export sinkt auf 40 %. Erhöhen Sie das Ziel und vergleichen Sie den Nettogewinn.",
    "Investitionsausgaben",
    "Monatliche Betriebskosten",
    "Jahresgewinn vor Steuern geteilt durch die Gesamtinvestition",
  ],
  fr: [
    "Mode de simulation",
    "Capital, objectif de production et marché",
    "Personnel, automatisation, coûts et évolution",
    "Usine 3D, machines et toutes les hypothèses",
    "Les valeurs masquées restent prises en compte.",
    "Exemple de scénario",
    "Fixez les ventes locales à 60 %. Les exportations passent à 40 %. Relevez l’objectif et comparez le bénéfice net.",
    "Dépenses d’investissement",
    "Charges mensuelles d’exploitation",
    "Bénéfice annuel avant impôt divisé par l’investissement total",
  ],
  es: [
    "Modo de simulación",
    "Capital, objetivo de producción y mercado",
    "Personal, automatización, costes y evolución",
    "Planta 3D, máquinas y todos los supuestos",
    "Los valores ocultos siguen en el cálculo al cambiar de modo.",
    "Escenario de ejemplo",
    "Fija el mercado interno en el 60 %. Las exportaciones pasan al 40 %. Eleva el objetivo y compara el beneficio neto.",
    "Gastos de inversión",
    "Gastos operativos mensuales",
    "Beneficio anual antes de impuestos dividido por la inversión total",
  ],
  zh: [
    "模拟模式",
    "资金、生产目标和市场",
    "人员、自动化、成本和分期分析",
    "三维工厂、设备和全部假设",
    "切换模式后，隐藏的数值仍参与计算。",
    "示例场景",
    "将内销设为60%，出口自动调整为40%。提高生产目标并比较净利润。",
    "资本支出",
    "每月运营费用",
    "年度税前利润与总投资之比",
  ],
  ja: [
    "シミュレーションモード",
    "資金、生産目標、市場",
    "人員、自動化、費用、期間分析",
    "3D工場、機械、すべての前提条件",
    "モード変更後も非表示の値は計算に使われます。",
    "シナリオ例",
    "国内販売を60%にすると輸出は自動的に40%になります。目標を上げて純利益を比較します。",
    "設備投資額",
    "月間運営費",
    "年間税引前利益を総投資額で割った値",
  ],
  ar: [
    "وضع المحاكاة",
    "رأس المال وهدف الإنتاج والسوق",
    "الموظفون والأتمتة والتكاليف والتحليل الزمني",
    "المصنع ثلاثي الأبعاد والآلات وجميع الافتراضات",
    "تبقى القيم المخفية ضمن الحساب عند تبديل الوضع.",
    "سيناريو تجريبي",
    "اضبط السوق المحلي على 60٪ لتصبح الصادرات 40٪ تلقائيًا. ارفع الهدف وقارن صافي الربح.",
    "النفقات الرأسمالية",
    "نفقات التشغيل الشهرية",
    "الربح السنوي قبل الضريبة مقسومًا على إجمالي الاستثمار",
  ],
};
const instructions: Record<Language, string> = {
  tr: "Ana ekranda Simülasyon modu başlığının altındaki üç düğmeden birini seçin. Turkuaz çerçeve etkin modu gösterir. Yeni Simülasyon’a basın, ülke ve fabrika seçin. Kurulumda veya finansal kontrol panelinde üstteki düğmelerle modu değiştirebilirsiniz.",
  en: "Choose one of the three modes on the home screen. The teal outline marks the active mode. Start a new simulation and select a country and plant. Switch modes at the top of setup or the dashboard.",
  de: "Wählen Sie auf der Startseite einen der drei Modi. Der aktive Modus ist türkis umrandet. Starten Sie eine neue Simulation und wählen Sie Land und Werk. Oben in der Konfiguration oder im Finanzbereich können Sie wechseln.",
  fr: "Choisissez un des trois modes à l’accueil. Le contour turquoise indique le mode actif. Lancez une nouvelle simulation et choisissez le pays et l’usine. Changez de mode en haut de la configuration ou du tableau de bord.",
  es: "Elige uno de los tres modos al inicio. El borde turquesa indica el modo activo. Inicia una simulación y elige país y fábrica. Cambia de modo en la parte superior de la configuración o del panel financiero.",
  zh: "在首页选择三种模式之一。青绿色边框表示当前模式。开始新模拟，选择国家和工厂。可在配置页或财务面板顶部切换模式。",
  ja: "ホームで3つのモードから選びます。青緑の枠が選択中のモードです。新しいシミュレーションを開始して国と工場を選びます。設定や財務画面の上部でも切り替えられます。",
  ar: "اختر أحد الأوضاع الثلاثة في الصفحة الرئيسية. يشير الإطار الفيروزي إلى الوضع النشط. ابدأ محاكاة جديدة واختر البلد والمصنع. يمكنك التبديل أعلى صفحة الإعداد أو لوحة التحكم المالية.",
};
export function Guide({ lang, id }: { lang: Language; id?: string }) {
  const w = timeWords(lang);
  const files = reportWords(lang);
  const ref = id ? profiles[id] : null;
  const t = messages[lang],
    c = copy[lang];
  return (
    <div className="v2-guide">
      <h3>{c[0]}</h3>
      <p className="mode-instructions">{instructions[lang]}</p>
      <dl>
        {modes.map((m, i) => (
          <div key={m}>
            <dt>{m}</dt>
            <dd>
              {c[i + 1]}
              <br />
              <small>
                {[
                  [t.capital, t.capacity, t.market],
                  [t.staff, t.shifts, t.automation, t.tax],
                  [t.equipment, t.robots, w.economy],
                ][i].join(" · ")}
              </small>
            </dd>
          </div>
        ))}
      </dl>
      <p>{c[4]}</p>
      <p>{t.guide}</p>
      <h3>{c[5]}</h3>
      <p>
        {new Intl.DisplayNames([lang], { type: "region" }).of("TR")} · {t.glass}{" "}
        · {t.capacity} {Number(350000).toLocaleString(lang)} · {t.mixed}
      </p>
      <p>{c[6]}</p>
      <dl>
        {["CAPEX", "OPEX", "ROI"].map((k, i) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{c[i + 7]}</dd>
          </div>
        ))}
      </dl>
      <p>
        {t.sample} · {t.warning}
      </p>
      <p>
        {t.capital} / {t.equipment} · {t.sample} &nbsp; | &nbsp;{" "}
        <a href="https://frankfurter.dev/" target="_blank" rel="noreferrer">
          Frankfurter ↗
        </a>{" "}
        · USD
      </p>
      <h3>{files.title}</h3>
      <p>
        {t.dashboard} → {files.print} · PDF · Excel · {files.image}
      </p>
      <p>
        {files.save} (.ind55) → {t.resume} → {files.open}
      </p>
      <p>{files.local}</p>
      <p>{w.sampleHint}</p>
      {ref && (
        <p>
          {id} · {w.stamp} {checked} · {w.scope}
          <br />
          <a href={ref.floor.url} target="_blank" rel="noreferrer">
            {w.floor} · {ref.floor.label}
          </a>
          <br />
          <a href={ref.tax.url} target="_blank" rel="noreferrer">
            {w.corp} · {ref.tax.label}
          </a>
        </p>
      )}
    </div>
  );
}
export function Modes({
  home,
  id,
  mode,
  set,
  lang,
}: {
  home?: boolean;
  id?: string;
  mode: Mode;
  set: (m: Mode) => void;
  lang: Language;
}) {
  const c = copy[lang];
  return (
    <div className="v2-modes">
      <strong>{c[0]}</strong>
      <div role="group" aria-label={c[0]}>
        {modes.map((m) => (
          <button
            type="button"
            key={m}
            aria-pressed={mode === m}
            onClick={() => set(m)}
          >
            {m}
          </button>
        ))}
      </div>
      <p>
        {c[modes.indexOf(mode) + 1]}
        {!home && " · " + c[4]}
      </p>
      {!home && (
        <details>
          <summary>
            <BookOpen size={16} />
            {messages[lang].help}
          </summary>
          <Guide id={id} lang={lang} />
        </details>
      )}
    </div>
  );
}
