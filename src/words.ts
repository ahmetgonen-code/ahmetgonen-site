import type { Language } from "./messages";
const rows = {
  land: "Arazi|Land|土地|Grundstück|Terrain|Terreno|الأرض|敷地",
  furnace:
    "Ergitme fırını|Melter|熔炉|Schmelzofen|Four de fusion|Horno de fusión|فرن صهر|溶融炉",
  tons: "Fırın başına|Per furnace|每炉|Je Ofen|Par four|Por horno|لكل فرن|炉当たり",
  stack: "Baca|Stack|烟囱|Schornstein|Cheminée|Chimenea|مدخنة|煙突",
  forming:
    "IS makinesi|IS machine|制瓶机|IS-Maschine|Machine IS|Máquina IS|آلة تشكيل|IS成形機",
  line: "Üretim hattı|Production line|生产线|Produktionslinie|Ligne|Línea|خط الإنتاج|生産ライン",
  anneal:
    "Tavlama fırını|Annealing lehr|退火炉|Kühlofen|Four de recuisson|Horno de recocido|فرن تلدين|徐冷炉",
  cullet:
    "Cam kırığı|Cullet|碎玻璃|Scherben|Calcin|Vidrio reciclado|كسر الزجاج|カレット",
  raw: "Hammadde fiyatı|Raw material price|原料价格|Rohstoffpreis|Prix matière|Precio de materia prima|سعر المواد|材料単価",
  loss: "Temel fire|Base loss|基本损耗|Grundverlust|Perte initiale|Merma base|الفاقد الأساسي|基本損失",
  power:
    "Enerji yoğunluğu|Energy intensity|能耗强度|Energieintensität|Intensité énergétique|Intensidad energética|كثافة الطاقة|エネルギー原単位",
  service:
    "Yıllık bakım|Annual service|年度维护|Wartung jährlich|Entretien annuel|Mantenimiento anual|الصيانة السنوية|年間保守",
  quality:
    "Kalite kontrol|Quality control|质量控制|Qualitätskontrolle|Contrôle qualité|Control de calidad|ضبط الجودة|品質管理",
  filter:
    "Toz filtresi|Dust filter|除尘器|Staubfilter|Filtre à poussière|Filtro de polvo|مرشح الغبار|集じん機",
  heat: "Atık ısı geri kazanımı|Heat recovery|余热回收|Wärmerückgewinnung|Récupération thermique|Recuperación térmica|استعادة الحرارة|排熱回収",
  warehouse: "Depo|Warehouse|仓库|Lager|Entrepôt|Almacén|المستودع|倉庫",
  electric:
    "Elektrikli fırın|Electric furnace|电炉|Elektroofen|Four électrique|Horno eléctrico|فرن كهربائي|電気炉",
  gas: "Gazlı fırın|Gas furnace|燃气炉|Gasofen|Four à gaz|Horno de gas|فرن غاز|ガス炉",
  shared:
    "Ortak kanal|Shared duct|共用烟道|Sammelkanal|Conduit commun|Conducto común|قناة مشتركة|共通ダクト",
  split:
    "Ayrı kanal|Separate duct|独立烟道|Einzelkanal|Conduit séparé|Conducto separado|قناة منفصلة|個別ダクト",
  nominal:
    "Nominal kapasite|Rated capacity|额定产能|Nennleistung|Capacité nominale|Capacidad nominal|القدرة الاسمية|定格能力",
  annual:
    "Teorik üretim|Theoretical output|理论产量|Theorie|Production théorique|Producción teórica|الإنتاج النظري|理論生産量",
  actual:
    "Fiilî ergitme|Actual melt|实际熔量|Schmelzmenge|Fusion effective|Fusión efectiva|الصهر الفعلي|実溶融量",
  sale: "Satılabilir cam|Saleable glass|可售玻璃|Verkaufsfähiges Glas|Verre vendable|Vidrio vendible|زجاج قابل للبيع|販売可能量",
  bottleneck:
    "En düşük hat kapasitesi|Bottleneck|瓶颈|Engpass|Goulot|Cuello de botella|عنق الزجاجة|ボトルネック",
  kwh: "Enerji tüketimi|Consumption|能耗|Verbrauch|Consommation|Consumo|الاستهلاك|消費量",
  solar:
    "Güneş enerjisi|Solar output|光伏发电|Solarstrom|Solaire|Solar|طاقة شمسية|太陽光",
  carbon:
    "Karbon salımı|Carbon emissions|碳排放|CO₂-Ausstoß|Émissions|Emisiones|الانبعاثات|炭素排出量",
  dust: "Toz emisyonu|Dust emissions|粉尘排放|Staubausstoß|Poussière|Polvo|الغبار|粉じん",
  stock:
    "Stok kapasitesi|Storage capacity|库存容量|Lagerkapazität|Capacité de stockage|Almacenamiento|سعة التخزين|保管容量",
  unit: "Birim maliyet|Unit cost|单位成本|Stückkosten|Coût unitaire|Coste unitario|تكلفة الوحدة|単価",
  silo: "Hammadde silosu|Raw silo|料仓|Silo|Silo|Silo|صومعة|サイロ",
  batch: "Harman hazırlama|Batch mixer|配料|Mischer|Mélangeur|Mezcla|خلط|調合",
  pack: "Paketleme|Packaging|包装|Verpackung|Emballage|Embalaje|تغليف|包装",
  iso: "İzometrik|Isometric|等距|Isometrisch|Isométrique|Isométrica|متساوي القياس|等角",
  top: "Kuş bakışı|Top view|俯视|Draufsicht|Vue du haut|Vista superior|من الأعلى|俯瞰",
  inside: "İç görünüm|Interior|内部|Innen|Intérieur|Interior|داخلي|内部",
  roof: "Çatı|Roof|屋顶|Dach|Toit|Techo|السقف|屋根",
  night: "Gece|Night|夜间|Nacht|Nuit|Noche|ليل|夜間",
  full: "Tam ekran|Fullscreen|全屏|Vollbild|Plein écran|Pantalla completa|ملء الشاشة|全画面",
  low: "Düşük|Low|低|Niedrig|Basse|Baja|منخفض|低",
  medium: "Orta|Medium|中|Mittel|Moyenne|Media|متوسط|中",
  high: "Yüksek|High|高|Hoch|Haute|Alta|مرتفع|高",
  plan: "Tesis planı|Site plan|平面图|Lageplan|Plan|Plano|المخطط|配置図",
  space:
    "Arazi veya kapalı alan yetersiz|Insufficient land or floor space|场地不足|Fläche zu klein|Surface insuffisante|Espacio insuficiente|مساحة غير كافية|面積不足",
  build: "İnşaat|Construction|建设|Bau|Construction|Construcción|البناء|建設",
  concept:
    "Kavramsal model · Örnek varsayımlar · Performans garantisi yok|Concept model · Sample assumptions · No performance guarantee|概念模型 · 示例假设 · 不保证业绩|Konzeptmodell · Beispielannahmen · Keine Garantie|Modèle conceptuel · Hypothèses fictives · Sans garantie|Modelo conceptual · Supuestos de ejemplo · Sin garantía|نموذج مفاهيمي · افتراضات تجريبية · دون ضمان|概念モデル・仮定例・成果保証なし",
  aux: "Yardımcı ekipman|Auxiliary equipment|辅助设备|Zusatzgeräte|Équipement auxiliaire|Equipo auxiliar|معدات مساعدة|補助設備",
  view: "Görünüm|View|视图|Ansicht|Vue|Vista|عرض|表示",
  motion: "Hareket|Motion|动画|Bewegung|Animation|Movimiento|الحركة|動き",
  report:
    "Rapor para birimi|Reporting currency|报告货币|Berichtswährung|Devise du rapport|Moneda del informe|عملة التقرير|表示通貨",
  source:
    "Kaynak · tarih · doğrulanmadı|Source · date · unverified|来源 · 日期 · 未验证|Quelle · Datum · ungeprüft|Source · date · non vérifiée|Fuente · fecha · sin verificar|المصدر · التاريخ · غير موثق|出典・日付・未検証",
  user: "Kullanıcı|User|用户|Benutzer|Utilisateur|Usuario|المستخدم|利用者",
  rate: "Geçerli bir kur girin|Enter a valid rate|请输入有效汇率|Gültigen Kurs eingeben|Saisissez un taux valide|Introduzca un tipo válido|أدخل سعراً صالحاً|有効な為替レートを入力",
};
export function words(lang: Language) {
  const i = ["tr", "en", "zh", "de", "fr", "es", "ar", "ja"].indexOf(lang);
  return Object.fromEntries(
    Object.entries(rows).map(([k, v]) => [k, v.split("|")[i]]),
  ) as Record<keyof typeof rows, string>;
}
