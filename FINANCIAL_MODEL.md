## V0.4 A · Para birimi düzeltmesi

Yatırım yapılandırması, maliyetler ve kredi tutarları seçili rapor para biriminde gösterilir ve girilir. Görüntülenen tutar = yerel tutar × rapor kuru / ülke kuru. Kullanıcının düzenlediği tutar ters oranla yerel birime çevrilir. Sadece para birimini değiştirmek kayıt tutarını değiştirmez. Yüzde, adet, süre ve alan çevrilmez. Kur tablosunda her para biriminin 1 USD karşılığı gösterilmeye devam eder.

# V0.4 A · Ülke maliyetleri

Yerel para cinsinden doğrudan girilen bedeller ikinci kez kurla çarpılmaz. Girdi yoksa V0.3 örnek katsayısı korunur. [Referans tablosu](ECONOMY_SOURCES.md) geçmiş verileri ve kapsamı açıklar.

- Arazi yatırımı = tesis arazisi (m²) × arsa bedeli. İnşaat = bina alanı × inşaat bedeli. Camda eski formüldeki depo alanının %65'i ilave edilir. Ana makine yatırımları değişmez.
- Elektrik gideri = şebekeden çekilen kWh × yerel fiyat. Camda önceki modelin gaz gideri yaklaşımı devam eder. Eşdeğer miktar = şebeke + 0,6 × gaz. ABD elektrik fiyatı gaz fiyatını doğrulamaz.
- Ücret camda çalışan sayısıyla çarpılır. Diğer tesislerde mevcut operatör, destek, eğitim ve robotik katsayıları geçerlidir. Ek işveren yükü bir kez uygulanır. Aylık ücret eşiği yalnızca bir uyarı üretir.
- Enerji ve personel payı = 100 × (enerji + işveren yükü dahil ücret) / temel ay geliri. Gelir sıfırsa sonuç gösterilmez. Stres altında vergi öncesi faaliyet nakdi = temel ay faaliyet nakdi − 0,10 × (enerji + personel). Bu hesap bağımsızdır, deftere gider eklemez.
- Tarihsel TÜFE ve vergi varsayımlarını uygulamak isteğe bağlıdır. Projeksiyonda enflasyon yıllık bileşik olarak kullanılır. Kullanıcı oranı değiştirmezse gelecek yıllarda da aynı yıllık oran modellenir. Geçmiş aylar değişmez.
- 1 USD karşılığı = ECB'nin 1 EUR için verdiği yerel birim / 1,1750. Rapor dönüşümü mevcut kur oranı üzerinden yapılır. Rapor kuru değişikliği fabrika girdilerini yeniden fiyatlandırmaz.

## V0.3 ek güncelleme · İhracat + İç pazar

Beş tesiste karma pazarda iç pazar payı %0–100 arasında iki ondalığa kadar girilir. İhracat payı = %100 − iç pazar payı. Başlangıçta ve oran içermeyen eski kayıtlarda iki pay da %50’dir. İç pazar baz fiyatını, ihracat mevcut %9 fiyat artışını kullanır. Nakliye her kanalın kendi cirosu üzerinden hesaplanır. İhracatın ek nakliye oranı 6,5 yüzde puandır. Gıdada soğuk zincir maliyeti toplam satış adedine bir kez uygulanır. Bunlar örnek senaryo varsayımlarıdır.

# V0.3 C–E · Teknoloji ve alternatif yatırım hesapları · 26 Aralık 2026

## Teknoloji yatırımları

Kaynaklar src/intelligence.ts, src/sector.ts, src/glass.ts ve src/finance.ts. Teknik yüzdeler ve katsayılar örnek varsayımlardır. Girişteki yatırım oranları %0–100 aralığındadır. Yapay zekâ ve robotik ayrı ayrı veya birlikte sıfırlanarak aynı tesis yeniden hesaplanır. Diğer tesis girdileri sabittir.

- Her fark güncel temel ay eksi ilgili yatırım kapalı temel aydır. Başlangıç CAPEX farkı bir defalıktır. Üretim farkı adet/ay, enerji, personel, lisans ve bakım farkları rapor parası/ay olarak okunur. Gider farkının negatif olması gider azalışıdır.
- Aylık vergi öncesi faaliyet nakdi farkı = satış geliri farkı − OPEX farkı. Ek yatırımın basit geri ödemesi = CAPEX farkı / aylık faaliyet nakdi farkı. İki fark ve güncel temel ay faaliyet kârı pozitif değilse değer verilmez. Ay ölçüsündeki bu yaklaşık süre, teknoloji farkına aittir. Projenin dönemsel ödeme hesapları ayrı gösterilir.
- Ortak etki iki ayrı sütunun toplamı olmak zorunda değildir. Darboğaz, personel, kalite ve kapasite sınırları nedeniyle her alternatif ayrı hesaplanır. Farklar ana deftere eklenmez. Kredi, stok ve değişen taleple hesaplanan tam projeyi değerlendirmek için kayıtlı senaryolar karşılaştırılmalıdır.

## Senaryolar

Kaynak src/comparison.ts. Talep düğmeleri gelecekteki aylık siparişin %80, %100 ve %120'sini en yakın tam adede yuvarlar. Üst sınır bir milyar adettir. Fiyat ve ek arıza oranı düzenlenebilir. Taslak yalnızca gelecekteki politikanın üç alanını değiştirir. Mevcut ve alternatif hesapları aynı dönem motoru üretir.

Kayıt karşılaştırmasında her projenin kendi kapalı ayları ve finansmanı korunur. Süre ve yıllık iskonto oranı etkin plana eşitlenir. Tutarlar etkin kur tablosu ile rapor para birimine çevrilir. Alternatif tutar × rapor kuru / alternatif ülke kuru. NPV, kâr, serbest nakit ve bakiyelerde fark = alternatif − mevcut. ROI farkı yüzde puandır. IRR ve geri ödeme yan yana sunulur.

Yıllık üretim, satış, gelir, OPEX, net kâr ve serbest nakit 12 aylık toplamlardır. Kasa ve borç yıl sonu bakiyeleridir. En düşük kasa hesabına açılış da dahildir. Yıllar yatırım başlangıcından sayılır. Farklı ürünlerin adetleri fiziksel olarak eşdeğer kabul edilmemelidir.

# V0.3 B · Aylık stok ve satış hesapları · 26 Aralık 2026

Aşağıdaki kurallar A aşamasındaki sabit satış ve aynı ay giderleştirme varsayımlarının yerini alır. Kaynak src/operations.ts ve src/timeline.ts. Tarih geliştirme tarihidir. Miktarlar adet, hammadde eşdeğer kit, parasal hesaplar yerel para, oranlar yüzde. Tümü örnek model, saha doğrulaması yoktur.

- Beş tesisin vardiya, iş gücü, kalite ve darboğazlarını içeren temel ay çıktısı U. İlk hedef, sipariş ve tedarik sınırı U, depo sınırı 2U. Fiyat endeksi %100, ilave duruşlar, depolama oranı ve güvenlik stoğu sıfır.
- Üretim = en küçük değer (hedef, aşağı yuvarlanmış U × (1 − ek bakım oranı) × (1 − ek arıza oranı), açılış kitleri + tedarik sınırı, boş depo + sipariş). Aynı ay doğrudan sevkiyat mümkündür. Satış = min(sipariş, açılış mamulü + üretim). Kapanış mamulü = açılış + üretim − satış. Eksik sipariş devretmez.
- Alım = min(tedarik sınırı, max(0, üretim + güvenlik hedefi − açılış kiti)). Kapanış kiti = açılış + alım − üretim. Bir kit temel aydaki fire ve geri kazanım dahil bir sağlam ürünün ortalama girdisidir. Alım bedeli = kit sayısı × temel malzeme maliyeti / U × fiyat enflasyon endeksi.
- Satış geliri = satılan miktar × temel birim satış fiyatı × enflasyon endeksi × fiyat yüzdesi / 100. Ciro bazlı nakliye satış tutarıyla, gıdanın soğuk zincir gideri satış adediyle değişir. Enerji ve su U pozitifken üretimle orantılıdır. Hazır tesisin personel, bakım ve yazılım giderleri devam eder.
- Kit ve mamulün dönem sonu değeri ayrı ayrı ağırlıklı ortalamayla hesaplanır. Kalan değer = (açılış değeri + giriş maliyeti) × kalan miktar / mevcut miktar. Miktar sıfırsa kalan değer sıfırdır. Mamul giriş maliyeti = kullanılan kitler + enerji + su. Satılan değişken maliyet = açılış mamul değeri + giriş maliyeti − kapanış mamul değeri. Depolama gideri = iki kapanış değerinin toplamı × aylık oran.
- Brüt kâr = satış geliri − satılan değişken maliyet − personel − bakım. OPEX bunlara yazılım, nakliye ve depolama ekler. A formüllerindeki proje serbest nakdinden ve kasa değişiminden stok değerindeki artış bir kez düşülür. Azalış nakdi serbest bırakır. Başlangıç işletme sermayesi ayrı blokajdır. Stok için ikinci kez harcanmaz. Başabaş adedi hesabında katkı = gelir − satılan değişken maliyet − nakliye, sabit tutara dönem depolama gideri eklenir.
- Birim maliyet = (kit tüketimi + enerji + su + personel + bakım) / üretim. Üretim yoksa gösterilmez. Kullanım = üretim / U. Yaklaşık OEE = sağlam adet / teorik nominal adet. Camda nominal ton/gün × 365 × 2000 / 12, diğerlerinde nominal aylık hat hızı kullanılır. Fire tahmini = üretim × (1 / temel verim − 1), en yakın adede yuvarlanır. İkinci kez maliyet eklenmez.

# V0.3 A · Aylık yatırım modeli · 26 Aralık 2026

Kaynaklar src/timeline.ts, src/returns.ts ve aşağıdaki V0.2 temel ay modelidir. Tarih model revizyonudur. Oranlar yıllık yüzde (vergi kârın yüzdesi), süreler ay, miktarlar tesisin üretim birimi, nakitler ülkenin para birimidir. Örnek değerler ve kullanıcı girdileri bağımsız doğrulamadan geçmemiştir. V0.2 özeti tek ayı esas alır. Aşağıdaki yeni göstergeler ayrı bir senaryodur ve özete eklenmez.

## Başlangıç ve borç

CAPEX = arazi + bina + makine + dijital sistem + robot + panel + çevre ekipmanı. İhtiyaç I = CAPEX + kuruluş gideri + başlangıç işletme sermayesi. Ay 0 kasası = öz sermaye + kredi − I. Negatif bakiye finansman açığıdır. İşletme sermayesi bağlı kalır. İlk varsayımlar plan sermayesi, sıfır kredi, faiz, erteleme, işletme sermayesi ve enflasyon, 36 ay vade, %10 iskonto, plandaki vergi veya örnek %0'dır.

Vade N, anapara ertelemesi G < N. Aylık faiz = önceki borç × nominal yıllık faiz yüzdesi / 1200. İlk G ay anapara sıfırdır. Sonra kredi / (N − G) ödenir, son ay kalan tutar kapatılır. Taksit = faiz + anapara. Kalan borç = önceki borç − anapara. İlk ay kapandığında tesis ve başlangıç finansmanı sabitlenir. Yeni tesis hesabına geçerken geçmiş ayrı kaydedilir.

## Faaliyet ayı t

- Endeks₀ = 1. Endeksₜ = önceki endeks × (1 + yıllık enflasyon / 100)^(1/12). Temel ay satış geliri ve her nakit gider kalemi bu endeksle bir kez çarpılır. Üretim = satış = temel ayın satılabilir miktarı. Kapasite artışı yoktur.
- Üretim maliyeti = işveren yükü dahil personel + enerji + hammadde + bakım + su. Brüt kâr = gelir − üretim maliyeti. OPEX = üretim maliyeti + yazılım + lojistik. Aylık gider kartı OPEX gösterir.
- EBITDA = gelir − OPEX. Amortisman ilk 120 ay ekipman toplamı / 120 ve ilk 240 ay bina / 240 toplamıdır. Arazi amortismana girmez. EBIT = EBITDA − amortisman.
- Vergi öncesi kâr = EBIT − faiz. Vergi = pozitif vergi öncesi kâr × vergi yüzdesi / 100. Net kâr = vergi öncesi kâr − vergi. Yıllık net kâr ilgili 12 ayın toplamıdır. Bitmemiş yıl tahmin içerir.
- Kasa değişimi = net kâr + amortisman − anapara. Kasa = önceki kasa + değişim. Faiz ikinci kez düşülmez. Negatif kasa ve taksitli ayda negatif değişim ayrı uyarılardır.
- Başabaş miktarı = yukarı yuvarla[(personel + bakım + yazılım + amortisman) × adet / (gelir − hammadde − enerji − lojistik − su)]. Adet veya katkı pozitif değilse gösterilmez.

## Proje değerlendirmesi

Başlangıç akışı F₀ = −I. Sonraki serbest proje akışı Fₜ = EBITDA − max(EBIT, 0) × vergi yüzdesi / 100. Finansman etkisi hariçtir. Birikimli proje nakdi F₀'dan itibaren toplamdır. ROI = 100 × ufuk boyunca toplam net kâr / I. Bu finansman sonrası toplam oran yıllıklandırılmaz.

NPV = Σ Fₜ / (1 + iskonto yüzdesi / 100)^(t/12), t = 0…12 × yıl. İskonto güncellemesi değerlemeyi değiştirir. Kapanmış ayları değiştirmez. IRR için Σ Fₜ x^t = 0 denklemi x ∈ [0,25 ile 2] aralığında türev kökleri ve ikiye bölme ile çözülür. Yıllık yüzde = 100 × (x^−12 − 1). Kök yoksa veya birden çoksa tek bir getiri seçilmez.

Basit geri ödeme iskonto sıfırken, iskontolu geri ödeme seçili oranla hesaplanır. Birikimli değer son kez negatiften sıfıra veya üstüne geçerken süre = geçen tam ay + önceki açığın o ayki pozitif akışa oranı. Ufuk sonunda açık veya toplam net kâr ≤ 0 ise süre gösterilmez. Rapor kuru yalnızca parasal sunuma uygulanır.

# V0.2 · Finansal model

25 Aralık 2026 · Yerel prototip. Sonuçlar tek bir temsilî faaliyet ayının senaryo hesabıdır. Ülke tablosu ve teknolojik katsayılar sentetiktir. Mühendislik doğrulaması, piyasa verisi veya yatırım tahmini sunmaz. Ana dosyalar src/finance.ts, src/glass.ts, src/sector.ts, src/model.ts ve src/fx.ts.

## Dönem, kur ve birimler

- Başlangıç anı ile olağan faaliyet ayı ayrıdır. Gelirlerin aynı ay tahsil edildiği, gider ve örnek verginin aynı ay ödendiği, uygun üretimin tamamının satıldığı varsayılır. Kredi, finansman faizi, iskonto, enflasyon, KDV, teşvik, çalışma sermayesi ve stok değişimi yoktur.
- Alan m², güç tüketimi kWh, personel kişi, tutarlar yatırım ülkesinin yerel para birimidir. Referans fiyatlar ülkenin sabit örnek USD katsayısıyla bir kez yerelleştirilir. Doğrudan kullanıcı tutarları tekrar çevrilmez.
- Rapor = yerel tutar × rapor kuru / yerel kur. Kurlar 1 USD karşılığıdır. USD = 1. Her sekiz kur sonlu ve 10⁻⁸ ile 10⁸ arasında olmalıdır. Örnek kurun piyasa tarihi yoktur. Kullanıcı düzenleme zamanı bir doğrulama tarihi değildir.
- Yuvarlama sunumda yapılır. İki ondalık haneden küçük sıfır dışı tutarlarda dört anlamlı basamak gösterilir. Kayan nokta kullanımı ve kalemlerin bağımsız yuvarlanması küçük farklar oluşturabilir.

## Yatırım ve aylık hesap

| Kalem | İşlem |
|---|---|
| Arazi | Arazi m² × tesis birim bedeli × 0,10. Eski temel kayıtlarda ayrı arazi verisi yoktur. |
| İnşaat | Kapalı alan × tesis birim bedeli. Camda depo alanının %65'i eşdeğer alan olarak eklenir. |
| CAPEX | Arazi + inşaat + makine ve otomasyon + YZ donanımı + robotik + güneş + çevre/hijyen |
| İlk nakit ihtiyacı | CAPEX + bir kez ödenen başlangıç eğitimi. Başlangıç nakit akışı bu tutarın eksisidir. Kalan sermaye = sermaye − ilk ihtiyaç. |
| Aylık işçilik | Model ücret toplamı × (1 + ek işveren yükü). Başlangıç ek oranı %0. Ücret zaten işveren maliyetini kapsıyorsa ek yük sıfır kalmalıdır. |
| YZ işletme gideri | YZ yatırım tutarı × düzenlenebilir aylık yazılım oranı. Örnek %0,5. Donanım bakımı bakım kalemindedir. |
| Aylık nakit OPEX | İşçilik + enerji + malzeme + lojistik + bakım + yazılım + varsa su |
| Aylık amortisman | İnşaat / 240 + arazi ve bina dışındaki CAPEX / 120. Hurda değeri sıfır. Arazi ve eğitim amortismana girmez. |
| Vergi öncesi faaliyet nakdi | Satış − nakit OPEX |
| Vergi öncesi muhasebe kârı | Vergi öncesi faaliyet nakdi − amortisman |
| Örnek vergi | Pozitif muhasebe kârı × kullanıcı oranı. Vergi oranı boşsa vergi ve vergi sonrası sonuçlar boş kalır. Kayıp devri yoktur. |
| Net kâr ve vergi sonrası nakit | Kâr − vergi ve net kâr + amortisman |
| Yıllık basit ROI | 100 × 12 × aylık vergi öncesi kâr / ilk nakit ihtiyacı |
| Basit geri ödeme | İlk nakit ihtiyacı / aylık vergi öncesi faaliyet nakdi, ay. Kâr veya nakit pozitif değilse süre gösterilmez. |

Başlangıç eğitimi sıfırıncı dönemde giderdir. Olağan ayda ikinci kez kesilmez. ROI tam ilk yıl gelir tablosu değildir. Birim maliyet nakit OPEX / satılabilir adet olup sıfır adette hesaplanmaz. 20 ve 10 yıl örnek ömürlerdir. Süreli amortisman cetveli üretilmez.

Kavramsal başvuru olarak [IAS 7 nakit akışı özeti](https://www.ifrs.org/issued-standards/list-of-standards/ias-7-statement-of-cash-flows.html/) ve [IAS 16, özellikle 58–59](https://www.ifrs.org/content/dam/ifrs/publications/pdf-standards/english/2022/issued/part-a/ias-16-property-plant-and-equipment.pdf?bypass=on#page=15) kullanıldı. Bu basitleştirme IFRS veya yerel vergi mevzuatı uyumu iddiası taşımaz.

## Üretim

Oranlar formüllerde 0–1 aralığındadır. A yapay zekâ, R robotik, U otomasyon, T eğitim ve Q kalite oranıdır. Duruş için %6 örnek değer girilir. Etkin duruş = girilen oran × (1 − 0,20 × A × gözetim). %100 duruşta hat tamamen kapanır. Gözetim camda kadro yeterliliği, diğerlerinde T × kadro yeterliliğidir. Bu, kestirimci bakım varsayımıdır. Sensör veya gerçek YZ hizmeti yoktur. Bakım bütçesi ile duruş birbirinden bağımsız girdilerdir.

**Cam ambalaj.** Günlük nominal = fırın sayısı × ton/gün. Teorik yıl = nominal × 365. Günlük darboğaz fırın, IS × 10 × (1 + 0,1U), hat × 9 × (1 + 0,1R) ve tavlama × 11 arasındaki en düşük değerdir. Yıllık fiilî ton, darboğaz × 365 × kullanılabilirlik × kadro yeterliliği ve hedefe gereken brüt tonun küçüğüdür. Verim = 1 − fire × (1 − 0,25Q − 0,1A). Satılabilir ton = fiilî ton × verim. Ton başına 2.000 ürün varsayılır. Vardiya ve baca sayısı nominal tonajı değiştirmez.

Cam enerjisi fiilî tonun %80'i ve teorik tonun %20'si üzerinden hesaplanır. Hat durduğunda sıcak bekleme yükü kalır. Güneş yalnız elektrik talebinden düşer. Gazın fiyatı elektriğin %60'ı varsayılır. Toz filtresi tozu etkiler. CO₂ hesabında şebeke, gaz ve birincil malzeme yer alır. Filtre ve geri kazanım bedeli donanımdan ayrılarak çevre aşamasına bir kez yazılır.

**Dört yeni sektör.** [Sektör araştırması](SECTOR_RESEARCH.md) hat hızlarını ve girdileri listeler. Nominal = en yavaş istasyon hızı × 176 saat × vardiya × paralel hat. Kullanım = min(0,98, (0,68 + 0,09T + 0,08U + 0,07RT) × kadro yeterliliği × (1 − etkin duruş) / 0,94). 0,94 eski referans duruşunu ikinci kez düşmemek için kullanılır. Fiilî kapasite bu ürünün aşağı yuvarlanmış değeridir. Brüt üretim kapasite ve hedefe gereken adetle sınırlıdır. Satılabilir adet = brüt × (1 − fire × (1 − 0,25Q − 0,09AT)), aşağı yuvarlanır ve hedefi aşmaz.

Destek ücret çarpanı 1,15. Ücrete eğitim ve robot gözetim primi (1 + 0,04T + 0,02R) uygulanır. İlk eğitim bedeli kişi × T × 500 referans USD. Enerji = brüt adet × birim kWh × (1 + 0,05R − 0,12AT) + alan × 0,25. Su yalnız sütte hesaplanır. Güneş üretimi 15 × kapalı alan × yatırım oranı × ülke katsayısıdır. Fazla üretime gelir yazılmaz. Gıda hijyeni ve metal hurda sistemi ana makine kaleminden çıkarılarak ayrı gösterilir. Yardımcı ekipman bütçesine ana hat teklifini yeniden yazmayın.

**Eski kayıtlar.** Sektör veya cam ayrıntısı bulunmayan kayıtlarda temel model çalışır. Ayrı arazi, duruş ve başlangıç eğitimi yoktur. Verim kapasiteye bir kez uygulanır. Tüm kayıtlarda girdiler korunur, sonuçlar yeni sürümle hesaplanır. Eski raporlar değişmez finansal anlık görüntüler değildir.

## Deneysel endeksler

Bileşenler 0–1 aralığına sınırlandırılıp eşit ağırlıklı ortalama 100 ile çarpılır ve tam sayıya yuvarlanır.

- Cam sürdürülebilirliği cam kırığı, filtre, ısı geri kazanımı, tüketilen güneş payı ve personel kapsamıdır. İş birliği kadro yeterliliği, A, 1−|A−R|, kalite ve hedefe ulaşmadır.
- Diğer tesislerde sürdürülebilirlik güneş payı, ürün verimi, kaynak ölçütü, eğitim ve şebeke enerji verimidir. Kaynak ölçütü metalde geri kazanım, sütte 1/(1 + su yoğunluğu/3), diğer ikisinde gerekli alan / mevcut alandır. Enerji ölçütü 1/(1 + şebeke kWh / max(1, adet) / referans kWh) şeklindedir.
- İş birliği kadro yeterliliği, T, A×T, 1−R×(1−T) ve hedefe ulaşmadır. Temel sürümün bileşenleri README içindeki V0.1 bölümünde kayıtlıdır.
- Emisyonlar ayrı gösterilir. Personel yeterliliği ve eğitim iş güvenliğini kanıtlamaz. Tam atık bilançosu, güvenlik denetimi veya bilimsel sertifika yoktur.
