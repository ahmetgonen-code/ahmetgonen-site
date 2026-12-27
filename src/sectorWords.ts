import type { Language } from "./messages";
const dictionary = {
  operators:
    "Operatör payı|Operator share|操作员占比|Bedieneranteil|Part des opérateurs|Proporción de operarios|نسبة المشغلين|作業員比率",
  team: "Operatör / destek|Operators / support|操作员 / 支持|Bedienung / Support|Opérateurs / support|Operarios / apoyo|مشغلون / دعم|作業員 / 支援",
  wage: "Aylık temel ücret|Monthly base wage|月基本工资|Monatsgrundlohn|Salaire mensuel de base|Sueldo base mensual|الأجر الأساسي الشهري|月額基本給",
  bracket:
    "Bükümlü sac braket|Bent sheet bracket|折弯支架|Blechwinkel|Équerre pliée|Soporte plegado|حامل معدني مثني|板金ブラケット",
  milk: "Pastörize süt · 1 L|Pasteurized milk · 1 L|巴氏奶 · 1 L|Pasteurisierte Milch · 1 L|Lait pasteurisé · 1 L|Leche pasteurizada · 1 L|حليب مبستر · 1 L|低温殺菌乳 · 1 L",
  board:
    "SMT kontrol kartı|SMT controller PCB|SMT 控制板|SMT-Steuerplatine|Carte de commande SMT|Placa de control SMT|لوحة تحكم SMT|SMT制御基板",
  clip: "Otomotiv trim klipsi|Automotive trim clip|汽车饰板卡扣|Verkleidungsclip|Clip de garniture|Clip de moldura|مشبك بطانة السيارة|自動車内装クリップ",
  lines:
    "Paralel hat sayısı|Parallel lines|并行线数|Parallele Linien|Lignes parallèles|Líneas paralelas|خطوط متوازية|並列ライン数",
  cycle: "Çevrim|Cycle|周期|Zyklus|Cycle|Ciclo|الدورة|サイクル",
  training: "Eğitim|Training|培训|Schulung|Formation|Formación|التدريب|教育",
  price:
    "Satış fiyatı|Selling price|售价|Verkaufspreis|Prix de vente|Precio de venta|سعر البيع|販売価格",
  tonnage:
    "Pres kuvveti|Press force|压力|Presskraft|Force de presse|Fuerza de prensa|قوة المكبس|加圧力",
  cut: "Kesim süresi|Cut time|切割时间|Schnittzeit|Temps de coupe|Tiempo de corte|زمن القطع|切断時間",
  recycle:
    "Hurda geri kazanımı|Scrap recovery|废料回收|Schrottrückgewinnung|Récupération de chutes|Recuperación de chatarra|استرداد الخردة|端材回収",
  litres:
    "Pastörizatör debisi|Pasteurizer flow|巴氏杀菌流量|Durchfluss|Débit|Caudal|التدفق|処理流量",
  chill:
    "Soğuk zincir|Cold chain|冷链|Kühlkette|Chaîne du froid|Cadena de frío|سلسلة التبريد|低温物流",
  water: "Su|Water|水|Wasser|Eau|Agua|المياه|水",
  hygiene:
    "Hijyen yatırımı|Hygiene investment|卫生投资|Hygieneinvestition|Investissement hygiène|Inversión en higiene|استثمار النظافة|衛生投資",
  parts:
    "Bileşen / kart|Parts per PCB|元件数/板|Teile je Platine|Composants par carte|Componentes por placa|مكونات اللوحة|部品数/枚",
  speed:
    "Dizgi hızı|Placements|贴装速度|Bestückleistung|Cadence de pose|Colocaciones|سرعة التركيب|実装速度",
  test: "İşlev testi|Functional test|功能测试|Funktionstest|Test fonctionnel|Prueba funcional|اختبار وظيفي|機能試験",
  cavities:
    "Kalıp gözleri|Cavities|模穴数|Kavitäten|Empreintes|Cavidades|تجاويف القالب|取り数",
  tool: "Kalıp bedeli|Tool cost|模具成本|Werkzeugkosten|Coût du moule|Coste del molde|تكلفة القالب|金型費",
  resin:
    "Granül besleme|Resin feed|树脂供料|Granulatzufuhr|Alimentation résine|Suministro de resina|تغذية الراتنج|樹脂供給",
  sheets:
    "Sac rafı|Sheet rack|板材架|Blechlager|Stock de tôles|Estante de chapa|رف الصفائح|板材ラック",
  laser:
    "CNC lazer|CNC laser|数控激光|CNC-Laser|Laser CNC|Láser CNC|ليزر CNC|CNCレーザー",
  press:
    "Abkant pres|Press brake|折弯机|Abkantpresse|Presse plieuse|Plegadora|مكبس ثني|プレスブレーキ",
  gauge: "Ölçüm|Gauging|测量|Messung|Mesure|Medición|قياس|測定",
  crane:
    "Köprülü vinç|Bridge crane|桥式起重机|Brückenkran|Pont roulant|Puente grúa|رافعة جسرية|天井クレーン",
  intake:
    "Süt kabul tankı|Milk reception|收奶罐|Milchannahme|Réception du lait|Recepción de leche|استلام الحليب|受乳タンク",
  pasteur:
    "Pastörizatör|Pasteurizer|巴氏杀菌机|Pasteur|Pasteurisateur|Pasteurizador|مبستر|殺菌機",
  filler: "Dolum|Filling|灌装|Abfüllung|Remplissage|Llenado|التعبئة|充填",
  cold: "Soğuk depo|Cold store|冷库|Kühlhaus|Chambre froide|Cámara fría|مخزن مبرد|冷蔵庫",
  wash: "Yerinde temizlik|CIP cleaning|原位清洗|CIP-Reinigung|Nettoyage en place|Limpieza CIP|تنظيف موضعي|定置洗浄",
  lab: "Laboratuvar|Laboratory|实验室|Labor|Laboratoire|Laboratorio|مختبر|検査室",
  printer:
    "Pasta baskı|Paste printing|锡膏印刷|Pastendruck|Sérigraphie|Impresión de pasta|طباعة المعجون|はんだ印刷",
  placer: "Dizgi|Pick and place|贴片|Bestückung|Placement|Montaje|تركيب|実装",
  reflow:
    "Lehim fırını|Reflow|回流焊|Reflowofen|Refusion|Refusión|إعادة الصهر|リフロー",
  optical:
    "Optik kontrol|Optical inspection|光学检测|Optische Prüfung|Inspection optique|Inspección óptica|فحص بصري|光学検査",
  reels:
    "Bileşen makaraları|Component reels|料盘|Bauteilrollen|Bobines|Bobinas|بكرات المكونات|部品リール",
  dryer: "Kurutucu|Dryer|干燥机|Trockner|Sécheur|Secador|مجفف|乾燥機",
  injection:
    "Enjeksiyon|Injection moulding|注塑|Spritzguss|Injection|Inyección|حقن|射出成形",
  trim: "Yolluk ayırma|Runner removal|去浇口|Angusstrennung|Dégrappage|Descolado|فصل القنوات|ゲート切断",
  mould:
    "Kalıp rafı|Mould rack|模具架|Formenlager|Stock de moules|Estante de moldes|رف القوالب|金型棚",
  limit:
    "Aylık brüt kapasite|Monthly gross capacity|月总产能|Bruttokapazität monatlich|Capacité mensuelle brute|Capacidad bruta mensual|القدرة الشهرية الإجمالية|月間総能力",
  gross:
    "Brüt üretim|Gross output|总产量|Bruttoproduktion|Production brute|Producción bruta|الإنتاج الإجمالي|総生産量",
};
export function sectorWords(lang: Language) {
  const i = ["tr", "en", "zh", "de", "fr", "es", "ar", "ja"].indexOf(lang);
  return Object.fromEntries(
    Object.entries(dictionary).map(([k, v]) => [k, v.split("|")[i]]),
  ) as Record<keyof typeof dictionary, string>;
}
