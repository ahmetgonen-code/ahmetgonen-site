import type { Language } from "./messages";
export const version = "1.0";
export const legal: Record<Language, string> = {
  tr: `YASAL UYARI VE SORUMLULUK REDDİ

INDUSTRY 5.5; endüstriyel yatırımların, üretim süreçlerinin, yapay zekâ entegrasyonunun, robotik otomasyonun ve sürdürülebilirlik stratejilerinin değerlendirilmesi amacıyla geliştirilmiş bir simülasyon ve karar destek platformudur.

Platformda sunulan veriler, maliyet analizleri, finansal projeksiyonlar, kârlılık hesaplamaları, yatırım getirileri ve sürdürülebilirlik göstergeleri; belirtilen veri tarihleri, ekonomik koşullar, örnek veriler, varsayımlar ve kullanıcı tarafından belirlenen parametreler esas alınarak oluşturulmaktadır.

Ekonomik koşullar, döviz kurları, enerji fiyatları, vergi oranları, yatırım teşvikleri, işçilik maliyetleri ve yasal düzenlemeler zaman içerisinde değişiklik gösterebilir. Simülasyon sonuçları gerçek yatırım performansını veya gelecekte elde edilecek finansal sonuçları garanti etmez.

Platformda sunulan hiçbir bilgi, finansal, hukuki, vergisel, teknik veya profesyonel yatırım danışmanlığı niteliği taşımaz.

Kullanıcıların gerçek yatırım kararları almadan önce bağımsız araştırma yapmaları, güncel resmî kaynakları incelemeleri ve ilgili alanlarda yetkin uzmanlardan profesyonel danışmanlık almaları önerilir.

INDUSTRY 5.5 ve geliştiricileri, yürürlükteki mevzuatın izin verdiği ölçüde, simülasyon sonuçlarına dayanılarak alınan kararlar nedeniyle ortaya çıkabilecek doğrudan veya dolaylı zararlardan, finansal kayıplardan ve ticari sonuçlardan sorumlu tutulamaz.

Bu metin, yürürlükteki mevzuat uyarınca sınırlandırılması veya kaldırılması mümkün olmayan sorumlulukları ve kullanıcı haklarını ortadan kaldırmaz.

INDUSTRY 5.5 — İnsan zekâsı ve yapay zekâ ile geleceğin endüstrisini keşfedin.`,
  en: `INDUSTRY 5.5 supports decisions by simulating industrial investment, production, AI, robotics and sustainability. Costs, forecasts, profits, returns and indices depend on data dates, economic conditions, samples, assumptions and user inputs.

Exchange rates, energy and labor costs, taxes, incentives and laws can change. Results do not guarantee actual or future performance. Nothing here constitutes financial, legal, tax, technical or investment advice. Research independently, check current official sources and consult qualified professionals before investing.

To the extent permitted by law, INDUSTRY 5.5 and its developers disclaim liability for direct or indirect damage, losses and business consequences of decisions based on results. Mandatory liability and non-waivable user rights remain intact.`,
  de: `INDUSTRY 5.5 simuliert Industrieinvestitionen, Produktion, KI, Robotik und Nachhaltigkeit zur Entscheidungsunterstützung. Kosten, Prognosen, Gewinne, Renditen und Indizes beruhen auf Datenstand, Wirtschaftslage, Beispielen, Annahmen und Eingaben.

Wechselkurse, Energie- und Lohnkosten, Steuern, Förderungen und Vorschriften ändern sich. Ergebnisse garantieren keine tatsächliche oder zukünftige Leistung. Keine Finanz-, Rechts-, Steuer-, Technik- oder Anlageberatung. Prüfen Sie aktuelle amtliche Quellen, recherchieren Sie selbst und konsultieren Sie Fachleute.

Soweit gesetzlich zulässig haften INDUSTRY 5.5 und die Entwickler nicht für direkte oder indirekte Schäden, finanzielle Verluste oder geschäftliche Folgen darauf gestützter Entscheidungen. Zwingende Haftung und unverzichtbare Rechte bleiben bestehen.`,
  fr: `INDUSTRY 5.5 aide à la décision en simulant investissements industriels, production, IA, robotique et durabilité. Coûts, projections, profits, rendements et indices dépendent des dates, de la conjoncture, des exemples, hypothèses et saisies.

Change, énergie, salaires, fiscalité, aides et réglementation peuvent évoluer. Aucun résultat réel ou futur n’est garanti. Aucun conseil financier, juridique, fiscal, technique ou en investissement. Faites vos recherches, consultez les sources officielles à jour et des spécialistes qualifiés.

Dans les limites légales, INDUSTRY 5.5 et ses développeurs déclinent toute responsabilité pour les dommages directs ou indirects, pertes et conséquences commerciales des décisions fondées sur ces résultats. Les responsabilités impératives et droits inaliénables sont préservés.`,
  es: `INDUSTRY 5.5 apoya decisiones simulando inversión industrial, producción, IA, robótica y sostenibilidad. Costes, previsiones, beneficios, retornos e índices dependen de fechas, economía, ejemplos, supuestos y datos introducidos.

Divisas, energía, salarios, impuestos, incentivos y normas pueden cambiar. No se garantiza rendimiento real ni futuro. No constituye asesoramiento financiero, legal, fiscal, técnico ni de inversión. Investigue, revise fuentes oficiales actuales y consulte a profesionales cualificados.

En la medida permitida por ley, INDUSTRY 5.5 y sus desarrolladores no responden por daños directos o indirectos, pérdidas o consecuencias comerciales de decisiones basadas en los resultados. Se mantienen las responsabilidades obligatorias y los derechos irrenunciables.`,
  zh: `INDUSTRY 5.5 通过模拟工业投资、生产、人工智能、机器人和可持续发展来辅助决策。成本、预测、利润、回报和指标取决于数据日期、经济环境、示例、假设和用户输入。

汇率、能源价格、人工成本、税费、激励措施和法规可能变化。结果不保证实际或未来业绩，也不构成财务、法律、税务、技术或投资建议。投资前请独立研究、核实最新官方信息并咨询合格专家。

在法律允许范围内，INDUSTRY 5.5 及开发者不承担依据结果决策产生的直接或间接损害、经济损失或商业后果。法定不可免除的责任和用户权利不受影响。`,
  ja: `INDUSTRY 5.5 は産業投資、生産、AI、ロボット、持続可能性を模擬し意思決定を支援します。費用、予測、利益、収益率、指標はデータ時点、経済状況、サンプル、仮定、入力に基づきます。

為替、エネルギー価格、人件費、税率、優遇措置、法令は変動します。実績や将来の成果を保証せず、財務、法律、税務、技術、投資の助言を提供しません。投資前に独自に調査し、最新の公的情報を確認し専門家に相談してください。

法令が許す範囲で、INDUSTRY 5.5 と開発者は結果に基づく判断による直接・間接の損害、金銭的損失、事業上の影響に責任を負いません。免除できない責任や利用者の権利は維持されます。`,
  ar: `تدعم INDUSTRY 5.5 القرار بمحاكاة الاستثمار الصناعي والإنتاج والذكاء الاصطناعي والروبوتات والاستدامة. ترتبط التكاليف والتوقعات والأرباح والعوائد والمؤشرات بتاريخ البيانات والظروف الاقتصادية والأمثلة والافتراضات والمدخلات.

قد تتغير أسعار الصرف والطاقة والأجور والضرائب والحوافز والقوانين. لا تضمن النتائج أداء فعلياً أو مستقبلياً ولا تمثل استشارة مالية أو قانونية أو ضريبية أو فنية أو استثمارية. ابحث بشكل مستقل وراجع المصادر الرسمية الحديثة واستشر مختصين مؤهلين قبل الاستثمار.

في حدود القانون لا تتحمل INDUSTRY 5.5 ومطوروها مسؤولية الأضرار المباشرة أو غير المباشرة والخسائر والتبعات التجارية للقرارات المبنية على النتائج. تبقى المسؤوليات الإلزامية وحقوق المستخدم غير القابلة للتنازل محفوظة.`,
};
