import { languages, type Language } from "./messages.ts";
const labels = {
  environment:
    "Çevre ve hijyen|Environment and hygiene|环境与卫生|Umwelt und Hygiene|Environnement et hygiène|Medio ambiente e higiene|البيئة والنظافة|環境・衛生",
  depreciation:
    "Amortisman|Depreciation|折旧|Abschreibung|Amortissement|Depreciación|الإهلاك|減価償却",
  cash: "Vergi öncesi faaliyet nakdi|Pre-tax operating cash flow|税前经营现金流|Operativer Cashflow vor Steuern|Flux d’exploitation avant impôt|Flujo operativo antes de impuestos|التدفق التشغيلي قبل الضريبة|税引前営業キャッシュフロー",
  netCash:
    "Vergi sonrası faaliyet nakdi|After-tax operating cash flow|税后经营现金流|Operativer Cashflow nach Steuern|Flux d’exploitation après impôt|Flujo operativo después de impuestos|التدفق التشغيلي بعد الضريبة|税引後営業キャッシュフロー",
  burden:
    "Ücrete ek işveren yükü|Employer surcharge on wages|雇主附加费率|Lohnnebenkosten|Charges patronales en sus|Recargo patronal|أعباء إضافية لصاحب العمل|雇用主追加負担率",
  license:
    "Aylık yazılım / YZ yatırımı|Monthly software / AI investment|月软件费 / AI 投资|Software monatlich / KI-Investition|Logiciel mensuel / investissement IA|Software mensual / inversión IA|البرمجيات الشهرية / استثمار الذكاء الاصطناعي|月額ソフト費 / AI投資",
  software:
    "YZ yazılım gideri|AI software|AI 软件费|KI-Software|Logiciel IA|Software IA|برمجيات الذكاء الاصطناعي|AIソフト費",
  stoppage:
    "Bakım ve duruş payı|Maintenance and downtime|维护停机比例|Wartung und Stillstand|Maintenance et arrêts|Mantenimiento y paradas|الصيانة والتوقف|保守・停止率",
  startup:
    "İlk eğitim gideri|Initial training expense|初始培训费|Schulung zum Start|Formation initiale|Formación inicial|التدريب الأولي|初期研修費",
  scenario:
    "YZ etkileri örnek senaryo hesabıdır.|AI effects are scenario estimates.|AI 效果为模拟估值。|KI-Effekte sind Szenarioschätzungen.|Effets de l’IA simulés.|Efectos de IA simulados.|تأثير الذكاء الاصطناعي تقديري.|AI効果は試算です。",
  assume:
    "Hesaplama varsayımları|Model assumptions|计算假设|Modellannahmen|Hypothèses|Supuestos|افتراضات الحساب|計算の仮定",
  saleable:
    "Satılabilir adet|Saleable units|可售数量|Verkaufsfähige Menge|Unités vendables|Unidades vendibles|الكمية القابلة للبيع|販売可能数",
  employer:
    "İşçiliğe dahil ek yük|Surcharge included in labor|人工费中附加费|Davon Lohnnebenkosten|Dont charges patronales|Recargo incluido en personal|الأعباء ضمن الأجور|人件費内の追加負担",
  recordError:
    "Bazı kayıtlar okunamadı. Üzerine yazma engellendi.|Some records cannot be read. Overwrite blocked.|部分记录无法读取，已阻止覆盖。|Einige Einträge sind unlesbar. Überschreiben gesperrt.|Données illisibles. Écrasement bloqué.|Registros ilegibles. Escritura bloqueada.|تعذرت قراءة بعض السجلات وتم منع الكتابة.|一部の記録が読めないため上書きを停止しました。",
};
export function financeWords(lang: Language) {
  const i = Object.keys(languages).indexOf(lang);
  return Object.fromEntries(
    Object.entries(labels).map(([k, v]) => [k, v.split("|")[i]]),
  ) as Record<keyof typeof labels, string>;
}
