import { languages, type Language } from "./messages.ts";
const rows = {
  refreshFx:
    "Kurları güncelle|Refresh rates|更新汇率|Kurse aktualisieren|Actualiser les taux|Actualizar tipos|تحديث الأسعار|レート更新",
  offlineFx:
    "Bağlantı yok · Son kayıt|Offline · Snapshot|离线 · 快照|Offline · Stand|Hors ligne · Dernier relevé|Sin conexión · Últimos datos|دون اتصال · آخر نسخة|オフライン・保存値",
  scope:
    "Referans senaryosu · Yerel istisnalar olabilir|Reference scenario · Local exceptions may apply|参考情景 · 可能有地方例外|Referenz · Lokale Ausnahmen möglich|Référence · Exceptions locales possibles|Referencia · Puede haber excepciones locales|مرجع · قد توجد استثناءات محلية|参考値・地域別例外あり",
  stamp:
    "Kontrol tarihi|Reviewed|核对日期|Geprüft|Vérifié|Revisado|تاريخ التحقق|確認日",

  economy:
    "Ülke ekonomisi|Country economy|国家经济|Landeswirtschaft|Économie nationale|Economía nacional|اقتصاد البلد|国別経済",
  historic:
    "Tarihsel referans · Tahmin değildir|Historical reference · Not a forecast|历史参考值，非预测|Historische Referenz · Keine Prognose|Référence historique · Pas une prévision|Referencia histórica · No es una previsión|مرجع تاريخي وليس توقعًا|過去の参考値・予測ではありません",
  floor:
    "Asgari ücret|Minimum wage|最低工资|Mindestlohn|Salaire minimum|Salario mínimo|الحد الأدنى للأجور|最低賃金",
  benchmark:
    "Aylık ücret eşiği|Monthly wage benchmark|月工资基准|Monatliche Lohnschwelle|Seuil salarial mensuel|Umbral salarial mensual|حد الأجر الشهري|月額賃金基準",
  corp: "Kurumlar vergisi|Corporate tax|企业所得税|Körperschaftsteuer|Impôt sur les sociétés|Impuesto de sociedades|ضريبة الشركات|法人税",
  useRef:
    "Senaryoda kullan|Use in scenario|用于方案|Übernehmen|Utiliser|Usar en el escenario|استخدم في السيناريو|適用する",
  exposure:
    "Enerji ve personel / gelir|Energy and payroll / revenue|能源和人工/收入|Energie und Personal / Umsatz|Énergie et personnel / CA|Energía y personal / ingresos|الطاقة والموظفون / الإيرادات|エネルギーと人件費／売上",
  riskTest:
    "Gider şoku · Enerji ve personel +%10|Cost shock · Energy and payroll +10%|能源和人工成本 +10%|Kostenschock · Energie und Personal +10 %|Choc · Énergie et personnel +10 %|Impacto · Energía y personal +10 %|صدمة تكلفة · الطاقة والموظفون +10٪|エネルギー・人件費 +10% の影響",
  sampleHint:
    "Örnek maliyetler düzenlenebilir. Geçmiş TÜFE gelecekteki aylara ancak seçerseniz uygulanır.|Costs are editable samples. Historical CPI applies only if selected.|成本可编辑。历史通胀率仅在选用后适用。|Beispielkosten anpassbar. Historische Inflation nur bei Auswahl.|Coûts indicatifs modifiables. Inflation historique sur demande.|Costes editables. IPC histórico solo si se elige.|تكاليف افتراضية قابلة للتعديل. التضخم التاريخي اختياري.|費用は編集可能。過去の物価上昇率の適用は任意です。",

  annualOutput:
    "Yıllık üretim|Annual output|年产量|Jahresproduktion|Production annuelle|Producción anual|الإنتاج السنوي|年間生産数",
  draft:
    "Alternatif taslaktır. Uyguladıktan sonra simülasyonu kaydedin.|Draft only. Save the simulation after applying.|草案。应用后请保存模拟。|Entwurf. Nach Übernahme Simulation speichern.|Brouillon. Enregistrez la simulation après application.|Borrador. Guarde la simulación tras aplicar.|مسودة. احفظ المحاكاة بعد التطبيق.|下書きです。適用後にシミュレーションを保存してください。",

  centers:
    "Teknoloji yatırımları|Technology investments|技术投资|Technologieinvestitionen|Investissements technologiques|Inversión tecnológica|الاستثمار التقني|技術投資",
  against:
    "Her sütun ilgili yatırımın kapalı olduğu duruma göre değişimi gösterir. Sütunlar toplanmaz.|Each column shows change versus disabling that investment. Do not sum columns.|每列与关闭该投资时相比，不能相加。|Änderung gegenüber deaktivierter Investition. Spalten nicht addieren.|Écart par rapport au projet sans cet investissement. Ne pas additionner les colonnes.|Cambio frente a desactivar cada inversión. No sume columnas.|كل عمود يقارن بتعطيل الاستثمار المعني. لا تجمع الأعمدة.|各列は該当投資なしとの差。列の合算不可。",
  both: "Birlikte|Combined|合计影响|Gemeinsam|Ensemble|En conjunto|معًا|両方",
  operating:
    "Aylık faaliyet nakdi (vergi öncesi)|Monthly operating cash before tax|月税前经营现金|Monatlicher Cashflow vor Steuern|Flux mensuel avant impôts|Caja mensual antes de impuestos|النقد الشهري قبل الضريبة|月間税引前営業キャッシュ",
  compare:
    "Senaryo karşılaştırması|Scenario comparison|方案对比|Szenariovergleich|Comparaison de scénarios|Comparación de escenarios|مقارنة السيناريوهات|シナリオ比較",
  current:
    "Mevcut plan|Current plan|当前计划|Aktueller Plan|Plan actuel|Plan actual|الخطة الحالية|現行計画",
  alternate:
    "Alternatif|Alternative|备选|Alternative|Alternative|Alternativa|البديل|代替案",
  apply:
    "Sonraki aylara uygula|Apply to future months|应用至未来月份|Für Folgemonate übernehmen|Appliquer aux mois futurs|Aplicar a meses futuros|تطبيق على الأشهر المقبلة|翌月以降に適用",
  stressCase:
    "Talep düşüşü|Demand shock|需求下降|Nachfragerückgang|Baisse de la demande|Caída de demanda|تراجع الطلب|需要減少",
  growth:
    "Talep artışı|Demand growth|需求增长|Nachfrageanstieg|Hausse de la demande|Aumento de demanda|نمو الطلب|需要増加",
  annual:
    "Yıllık sonuçlar|Annual results|年度结果|Jahresergebnisse|Résultats annuels|Resultados anuales|النتائج السنوية|年次実績・予測",
  worst:
    "En düşük kasa|Minimum cash|最低现金|Niedrigste Liquidität|Trésorerie minimale|Caja mínima|أدنى رصيد|最低現金残高",
  common:
    "Aynı süre, iskonto oranı ve rapor kurları kullanılır.|Same horizon, discount rate and reporting rates.|期限、折现率及汇率一致。|Gleiche Laufzeit, Diskont- und Wechselkurse.|Durée, actualisation et change identiques.|Mismo plazo, descuento y tipos de cambio.|نفس المدة والخصم وأسعار الصرف.|期間・割引率・換算レートを統一。",

  operations:
    "Üretim, satış ve stok|Production, sales and stock|生产、销售与库存|Produktion, Absatz und Lager|Production, ventes et stock|Producción, ventas e inventario|الإنتاج والمبيعات والمخزون|生産・販売・在庫",
  orders:
    "Aylık sipariş (adet)|Monthly orders (units)|月订单量|Aufträge pro Monat (Stück)|Commandes mensuelles (unités)|Pedidos mensuales (uds.)|الطلبات الشهرية (وحدات)|月間受注数",
  priceIndex:
    "Baz fiyatın yüzdesi|Base price share|基准价比例|Anteil am Basispreis|Part du prix initial|Porcentaje del precio base|نسبة السعر الأساسي|基準価格比",
  supply:
    "Aylık tedarik sınırı (kit)|Monthly supply limit (kits)|月供应上限（套）|Lieferlimit pro Monat (Sets)|Limite mensuelle (kits)|Suministro mensual máximo (kits)|حد التوريد الشهري (حزم)|月間供給上限（組）",
  reserve:
    "Hammadde güvenlik stoğu (kit)|Safety stock (kits)|安全库存（套）|Sicherheitsbestand (Sets)|Stock de sécurité (kits)|Reserva de seguridad (kits)|مخزون الأمان (حزم)|安全在庫（組）",
  capacity:
    "Mamul depo sınırı (adet)|Finished goods capacity (units)|成品库容（件）|Lagerlimit (Stück)|Capacité produits finis (unités)|Capacidad de almacén (uds.)|سعة مخزن المنتجات (وحدات)|製品在庫上限（個）",
  holding:
    "Aylık depolama gideri|Monthly holding cost|月仓储费|Lagerkosten pro Monat|Frais de stockage mensuels|Coste mensual de almacén|تكلفة التخزين الشهرية|月間保管費",
  planned:
    "Ek bakım duruşu|Extra maintenance downtime|额外维护停机|Zusätzliche Wartung|Arrêt de maintenance en plus|Parada adicional por mantenimiento|توقف صيانة إضافي|追加保全停止",
  outage:
    "Ek arıza kaybı|Extra breakdown loss|额外故障损失|Zusätzlicher Ausfall|Pannes supplémentaires|Averías adicionales|فقد إضافي للأعطال|追加故障損失",
  raw: "Hammadde (kit)|Raw stock (kits)|原料（套）|Material (Sets)|Matières (kits)|Materia prima (kits)|مواد خام (حزم)|原料（組）",
  finished:
    "Mamul stoğu|Finished stock|成品库存|Fertigwaren|Produits en stock|Existencias finales|مخزون المنتجات|製品在庫",
  missed:
    "Karşılanamayan sipariş|Unfilled orders|未满足订单|Offene Nachfrage|Commandes non servies|Pedidos sin cubrir|طلبات غير ملباة|未充足注文",
  short:
    "Üretim açığı|Output shortfall|产量缺口|Produktionslücke|Déficit de production|Déficit de producción|عجز الإنتاج|生産不足",
  inventory:
    "Stok değeri|Inventory value|库存价值|Bestandswert|Valeur des stocks|Valor del inventario|قيمة المخزون|在庫評価額",
  storage:
    "Depolama gideri|Storage expense|仓储成本|Lagerkosten|Frais de stockage|Gasto de almacén|مصاريف التخزين|保管費",
  purchase:
    "Hammadde alımı|Material purchases|原料采购|Materialeinkauf|Achats matières|Compras de material|مشتريات المواد|原料購入額",
  utilization:
    "Kapasite kullanımı|Capacity use|产能利用率|Auslastung|Utilisation|Utilización|استخدام الطاقة|稼働率",
  scrap:
    "Tahmini fire (adet)|Estimated scrap (units)|预计废品|Ausschuss (Schätzung)|Rebuts estimés|Merma estimada|فاقد تقديري|推定不良数",
  unitCost:
    "Birim üretim maliyeti|Production cost per unit|单位生产成本|Stückkosten|Coût unitaire|Coste unitario|تكلفة الوحدة|単位製造原価",
  costSold:
    "Satılan ürünün değişken maliyeti|Variable cost of goods sold|销售变动成本|Variable Umsatzkosten|Coût variable des ventes|Coste variable de ventas|تكلفة المبيعات المتغيرة|変動売上原価",
  instruction:
    "Bir kit bir mamule yeter. Siparişler her ay tekrarlanır. Eksik satış sonraki aya devretmez.|One kit per unit. Orders repeat monthly. Unfilled sales expire.|每件一套。订单每月重复，未满足部分不结转。|Ein Set je Stück. Monatliche Aufträge ohne Rückstand.|Un kit par unité. Commandes mensuelles sans report.|Un kit por unidad. Pedidos mensuales sin arrastre.|حزمة لكل وحدة. طلبات شهرية دون ترحيل.|製品1個につき1組。毎月同じ注文で未充足分の繰越なし。",
  minStock:
    "Depo sınırı mevcut stoktan düşük olamaz.|Capacity cannot fall below stock.|库容不得低于库存。|Kapazität unter Bestand.|Capacité inférieure au stock.|Capacidad inferior al stock.|السعة أقل من المخزون.|在庫未満に設定できません。",

  title:
    "Zaman ve finansman|Time and financing|时间与融资|Zeit und Finanzierung|Temps et financement|Tiempo y financiación|الوقت والتمويل|期間と資金調達",
  equity:
    "Öz sermaye|Equity|自有资金|Eigenkapital|Fonds propres|Capital propio|حقوق الملكية|自己資金",
  loan: "Banka kredisi|Bank loan|银行贷款|Bankdarlehen|Prêt bancaire|Préstamo bancario|قرض مصرفي|銀行借入",
  interest: "Faiz|Interest|利息|Zinsen|Intérêts|Intereses|الفائدة|利息",
  term: "Kredi vadesi|Loan term|贷款期限|Laufzeit|Durée du prêt|Plazo|مدة القرض|借入期間",
  grace:
    "Anapara erteleme|Principal grace period|本金宽限期|Tilgungsfreie Zeit|Différé du capital|Carencia de capital|تأجيل أصل الدين|元金据置",
  working:
    "İşletme sermayesi|Working capital|营运资金|Betriebskapital|Fonds de roulement|Capital de trabajo|رأس المال العامل|運転資金",
  inflation:
    "Enflasyon|Inflation|通胀|Inflation|Inflation|Inflación|التضخم|インフレ率",
  discount:
    "İskonto|Discount rate|折现率|Diskontsatz|Taux d’actualisation|Tasa de descuento|معدل الخصم|割引率",
  years: "Yıl|Year|年|Jahr|Année|Año|سنة|年",
  horizon:
    "Projeksiyon süresi|Projection horizon|预测期|Prognosezeitraum|Horizon|Horizonte|مدة التوقعات|予測期間",
  project:
    "Projeksiyon|Projection|预测|Prognose|Projection|Proyección|التوقعات|予測",
  past: "Tamamlanan|Completed|已完成|Abgeschlossen|Terminé|Completado|مكتمل|確定済み",
  pause: "Duraklat|Pause|暂停|Pausieren|Pause|Pausar|إيقاف مؤقت|一時停止",
  play: "Otomatik ilerlet|Auto advance|自动推进|Automatisch fortfahren|Avance automatique|Avance automático|تقدم تلقائي|自動進行",
  advance:
    "Zamanı ilerlet|Advance time|推进时间|Zeit fortsetzen|Avancer|Avanzar|تقديم الوقت|時間を進める",
  need: "Başlangıç ihtiyacı|Initial funding need|初始资金需求|Kapitalbedarf|Besoin initial|Necesidad inicial|الاحتياج الأولي|初期必要額",
  cash: "Kasa|Cash balance|现金余额|Kassenbestand|Trésorerie|Saldo de caja|الرصيد النقدي|現金残高",
  debt: "Kalan borç|Outstanding debt|未偿债务|Restschuld|Dette restante|Deuda pendiente|الدين المتبقي|残債",
  netYear:
    "Yıllık net kâr|Annual net profit|年度净利润|Jahresüberschuss|Résultat net annuel|Beneficio neto anual|صافي الربح السنوي|年間純利益",
  simple:
    "Basit geri ödeme|Simple payback|静态回收期|Einfache Amortisation|Récupération simple|Recuperación simple|الاسترداد البسيط|単純回収期間",
  discounted:
    "İskontolu geri ödeme|Discounted payback|折现回收期|Diskontierte Amortisation|Récupération actualisée|Recuperación descontada|الاسترداد المخصوم|割引回収期間",
  breakEven:
    "Başabaş adedi|Break-even units|盈亏平衡数量|Gewinnschwelle in Stück|Seuil en unités|Unidades de equilibrio|وحدات التعادل|損益分岐数量",
  schedule:
    "Kredi ödeme tablosu|Loan schedule|还贷表|Tilgungsplan|Échéancier|Calendario de pagos|جدول القرض|返済予定",
  principal:
    "Anapara|Principal|本金|Tilgung|Capital remboursé|Principal|أصل الدين|元金",
  payment: "Taksit|Payment|还款|Rate|Échéance|Cuota|القسط|返済額",
  sold: "Satış adedi|Units sold|销量|Absatz|Quantité vendue|Unidades vendidas|الكمية المباعة|販売数",
  grossProfit:
    "Brüt kâr|Gross profit|毛利|Rohertrag|Marge brute|Beneficio bruto|إجمالي الربح|粗利益",
  fcf: "Serbest nakit akışı|Free cash flow|自由现金流|Freier Cashflow|Flux disponible|Flujo libre|التدفق الحر|フリーキャッシュフロー",
  cumulative:
    "Birikimli proje nakdi|Cumulative project cash flow|累计项目现金流|Kumulierter Projekt-Cashflow|Flux cumulé du projet|Flujo acumulado del proyecto|التدفق التراكمي للمشروع|累積プロジェクト収支",
  cashFlow:
    "Kasa değişimi|Cash movement|现金变动|Kassenänderung|Variation de trésorerie|Variación de caja|تغير الرصيد|現金増減",
  history:
    "Aylık döküm|Monthly ledger|月度明细|Monatsübersicht|Détail mensuel|Detalle mensual|تفاصيل شهرية|月次明細",
  beforeTax:
    "Vergi öncesi kâr|Profit before tax|税前利润|Ergebnis vor Steuern|Résultat avant impôt|Beneficio antes de impuestos|الربح قبل الضريبة|税引前利益",
  shortage:
    "Nakit açığı|Cash shortfall|资金缺口|Liquiditätslücke|Déficit de trésorerie|Déficit de caja|عجز نقدي|資金不足",
  stress:
    "Faaliyet nakdi taksite yetmiyor|Cash flow below debt service|现金流不足以还贷|Cashflow unter Schuldendienst|Flux inférieur à l’échéance|Flujo insuficiente para la cuota|التدفق لا يغطي القسط|返済資金不足",
  multiple:
    "Birden çok IRR|Multiple IRRs|多个内部收益率|Mehrere IRR|Plusieurs TRI|Varias TIR|معدلات عائد متعددة|複数のIRR",
  undefined:
    "Hesaplanamadı|Not computable|无法计算|Nicht berechenbar|Non calculable|No calculable|تعذر الحساب|算出不可",
  base: "V0.2 · Finansman öncesi temel ay|V0.2 · Base month before financing|V0.2 · 融资前基准月|V0.2 · Basismonat vor Finanzierung|V0.2 · Mois de base avant financement|V0.2 · Mes base sin financiación|V0.2 · شهر الأساس قبل التمويل|V0.2 · 融資前の基準月",
  note: "Eşit anapara. Ertelemede faiz ödenir. Oranlar yıllıktır.|Equal principal. Interest paid during grace. Annual rates.|等额本金。宽限期付息。年利率。|Gleiche Tilgung. Zinsen auch in der Karenzzeit. Jahressätze.|Capital constant. Intérêts dus pendant le différé. Taux annuels.|Principal constante. Intereses durante la carencia. Tasas anuales.|أصل متساوٍ وفائدة خلال التأجيل. النسب سنوية.|元金均等。据置中も利息を支払います。年率表示。",
  future:
    "Geçmiş sabit. Enflasyon ve vergi sonraki aylara uygulanır.|History is fixed. Inflation and tax apply to future months.|历史固定。通胀与税率用于未来月份。|Vergangenheit fixiert. Inflation und Steuer gelten künftig.|Historique figé. Inflation et impôts futurs uniquement.|Historial fijo. Inflación e impuestos para meses futuros.|السجل ثابت. التضخم والضريبة للأشهر المقبلة.|履歴は固定。物価と税率は翌月から適用。",
  branch:
    "Kaydet ve yeni hesap aç|Save and start a new calculation|保存并新建计算|Speichern und neu berechnen|Enregistrer et recommencer|Guardar y reiniciar cálculo|حفظ وبدء حساب جديد|保存して再計算",
  zero: "Vergi girilmedi. Projeksiyon %0 varsayıyor.|Tax missing. Projection assumes 0%.|未输入税率。预测按0%。|Steuer fehlt. Annahme 0 %.|Impôt absent. Hypothèse 0 %.|Sin impuesto indicado. Se supone 0 %.|لم تدخل الضريبة. التوقع يفترض ٠٪.|税率未入力。予測は0%と仮定。",
  invalid:
    "Vade ertelemeden uzun olmalı. Girişleri kontrol edin.|Term must exceed grace. Check inputs.|期限须长于宽限期。请检查输入。|Laufzeit muss länger als Karenz sein. Eingaben prüfen.|Durée supérieure au différé requise. Vérifiez les valeurs.|El plazo debe superar la carencia. Revise los datos.|يجب أن تتجاوز المدة فترة التأجيل. تحقق من القيم.|期間は据置期間より長くしてください。入力を確認。",
};
export function timeWords(lang: Language) {
  const i = Object.keys(languages).indexOf(lang);
  return Object.fromEntries(
    Object.entries(rows).map(([k, v]) => [k, v.split("|")[i]]),
  ) as Record<keyof typeof rows, string>;
}
