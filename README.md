## 26 Aralık 2026 · Kur ve ülke referansları

Yeni senaryolarda kur açılışta yenilenir. Kayıtlı senaryoda “Kurları güncelle” ile rapor kurunu değiştirebilirsiniz. Sekiz ülkenin ücret eşikleri ve kurumlar vergisi için [kaynaklar ve sınırlamalar](ECONOMY_SOURCES.md) geçerlidir. Önceki sürümlerin çevrimdışı kur açıklamaları artık geçersizdir.

## V0.4 A · Para birimi seçimi

Rapor para birimi seçimi başlıklar, ekonomik referans tutarları, maliyet ve finansman girişleri dahil parasal alanları değiştirir. Örneğin USD seçiliyken ücret alanına dolar girin. Simülasyon yerel tutarı saklar. Kur tablosundaki para birimi kodları kendi kurlarını düzenleyebilmeniz için korunur.

# INDUSTRY 5.5 · V0.4 A · Ülke ekonomisi

[Yerel simülasyon](http://127.0.0.1:5173/) → Yeni Simülasyon → ülke → fabrika → **Ülke ekonomisi**. Ülke paneli rapor kurunun altında yer alır. Tarihsel veriler otomatik uygulanmaz.

1. Kaynak adından verinin dayanağına ulaşabilirsiniz. Dış bağlantılar yalnızca tıkladığınızda açılır. **Senaryoda kullan** sadece o karttaki değeri taşır. Türkiye'de asgari ücret kartı aylık karşılaştırma eşiğini değiştirir. Ücret bütçesini kendiliğinden yükseltmez.
2. Elektrik, arsa, inşaat ve brüt baz ücret tutarlarını yerel para birimiyle düzenleyin. Enerji ve personel giderlerinin aynı anda %10 artmasının etkisini panelin sonunda görebilirsiniz.
3. **1 USD** bölümündeki ECB değerleri raporlama kurlarına ayrı ayrı uygulanır. USD sabittir. TRY, EUR, GBP, CNY ve INR için geçmiş referans bulunur. Diğer kurlar düzenlenebilir örnektir.
4. Finansal kontrol panelinde vergi ve enflasyon başlangıç değerlerini kontrol edin. Finansman panelindeki sonraki ay düzenlemeleri önceliklidir. Kalıcı kullanım için simülasyonu kaydedin.

[Veri kapsamı ve kaynaklar](ECONOMY_SOURCES.md) · [Test raporu](TEST_REPORT.md) · [Sınırlar](KNOWN_ISSUES.md). Önceki aşamaların kullanım notları aşağıdadır.

# INDUSTRY 5.5 · V0.3 · Industrial Intelligence

[Simülasyonu yerel olarak aç](http://127.0.0.1:5173/). Windows'ta gerektiğinde proje klasöründe `npm.cmd run dev -- --host 127.0.0.1 --port 5173 --strictPort` çalıştırın. Kayıtlar aynı tarayıcı profilinde ve aynı adreste saklanır.

## Bir yatırımı değerlendirme

1. Yeni Simülasyon ile ülke ve fabrika seçin. 3D görünümün altındaki **Teknoloji yatırımları** bölümünde yapay zekâ ve robotik oranlarını ayarlayın. Her sütun ilgili yatırımı devre dışı bırakınca oluşan temel aya göre farkı gösterir.
2. Finansal sonuçlara geçin. Finansmanı, operasyon planını ve süreyi belirleyin. İlk planı **Simülasyonu kaydet** ile saklayın.
3. Grafiklerin altındaki **Senaryo karşılaştırması** bölümünü açın. Talep değişimini seçin veya sipariş, fiyat ve ek arıza oranı girin. Liste üzerinden kayıtlı bir tesisle de karşılaştırabilirsiniz. Bir kaydın kapalı ay sayısı seçilen süreyi aşıyorsa süreyi uzatın.
4. Fark sütunu alternatif eksi mevcut plandır. Nakit ve birikimli proje akışı grafiklerini kaydırarak aynı ayı karşılaştırın. Yıllık sonuçlar kapanan aylarla açık ayların tahminlerini birlikte içerir.
5. Deneme değerlerini kullanmak için **Sonraki aylara uygula** düğmesine basın. Sonucu ayrı bir kayıt olarak kaydedin. Eski kayıt ve geçmiş dönemler korunur. Kayıtlı alternatifler salt okunurdur.

Tüm sonuçlar örnek simülasyon verileridir. Yatırım tavsiyesi değildir. [Hesaplama modeli](FINANCIAL_MODEL.md) · [Test raporu](TEST_REPORT.md) · [Bilinen sınırlar](KNOWN_ISSUES.md)

Yerel Edge kuruluysa `npm.cmd run test:qa` birim testlerini, derlemeyi ve tarayıcı kontrollerini sırayla çalıştırır. Aşağıdaki bölümler önceki aşamaların notlarıdır.

# INDUSTRY 5.5 · V0.3 B · Üretim, satış ve stok

[Yerel simülasyon](http://127.0.0.1:5173/) → Yeni Simülasyon → ülke → tesis → finansal sonuçlar → Zaman ve finansman. Vardiya ve tesis ayarlarını önce yapılandırın. Üretim, satış ve stok bölümündeki aylık kurallar sonraki açık aydan itibaren tekrarlanır. Kapanan ayları Aylık döküm üzerinden izleyin.

**Deneme** — Türkiye ve varsayılan cam tesisinde hedefi 100.000, siparişi 75.000 yapın. Bir ay ilerletin. Tamamlanan ayda 25.000 adet mamul kalır. Bir sonraki ay ek bakım duruşunu %100 yapın. Depodan 25.000 adet satılır, 50.000 adet talep karşılanmaz. Yeni aya geçmeden duruşu tekrar düzenleyin. Kaydetmeyi unutmayın.

Ekonomik değerler örnek senaryolardır. Simülasyon yatırım tavsiyesi değildir. Eski sürüm notları aşağıdadır.

# INDUSTRY 5.5 · V0.3 A · Yerel inceleme

[Simülasyonu aç](http://127.0.0.1:5173/). Yeni Simülasyon üzerinden ülke ve fabrika seçin. Finansal sonuçları açıp 3D görünümün altındaki **Zaman ve finansman** bölümüne gidin.

1. Projeksiyon süresini ve yerel para birimindeki kaynakları girin. Vade ertelemeyi içerir. İlk aydan önce koşulları kontrol edin.
2. Bir adım seçin veya otomatik ilerletip duraklatın. Ay 0 başlangıç kasası ve borcunu, diğer aylık kartlar ilk ay tahminini gösterir. Yıllık net kâr, açık ayların tahminleri dahil ilgili takvim dilimindeki 12 ayı kapsar.
3. Aylık dökümde ✓ işaretli aylar kapanmıştır. Enflasyon ve vergi düzenlemeleri sonraki aylara uygulanır. İskonto, tüm yatırımın bugünkü değerini yeniden ölçer.
4. Simülasyonu kaydedin. Aynı tarayıcı ve adreste Simülasyona Devam ile açın. Kayıt elle yapılır. Sekmeyi kapatmadan önce kaydedin.

Örnek değerler için [modeli](FINANCIAL_MODEL.md), [sınırları](KNOWN_ISSUES.md) ve [testleri](TEST_REPORT.md) okuyun. Alt bölüm önceki sürümün kurulum ve kullanım notlarını içerir.

# INDUSTRY 5.5 · V0.2

Global Industrial Investment & Digital Factory Simulator

Windows PowerShell üzerinde proje klasöründe `npm.cmd run dev -- --host 127.0.0.1 --port 5173 --strictPort` çalıştırın. İlk kurulumda `npm.cmd ci` gerekir. Kayıtlarınız için aynı tarayıcı profili ve [yerel adresi](http://127.0.0.1:5173/) kullanın.

**İnceleme yolu** — Yeni Simülasyon → ülke → fabrika → yatırım yapılandırması. Formun altındaki Hesaplama varsayımları bölümünde işveren ek yükünü, aylık YZ yazılım oranını ve bakım/duruş payını ayarlayın. Vergi boşsa vergi sonrası sonuçlar hesaplanmaz. Finans panelinde CAPEX / OPEX bölümünü açın. Kayıtlar girilen değerleri saklar, eski girdiler de güncel motorla hesaplanır.

| Belge | İçerik |
|---|---|
| [Finansal model](FINANCIAL_MODEL.md) | Güncel formüller ve endeksler |
| [Test raporu](TEST_REPORT.md) | Tarayıcı, hesap ve güvenlik kontrolleri |
| [Açık konular](KNOWN_ISSUES.md) | Uygulama, veri ve hukuk sınırları |
| [Sektör araştırması](SECTOR_RESEARCH.md) | Kaynaklar ve erişim düzeyi |
| [Ses envanteri](AUDIO_LICENSES.md) | Sentez ve kullanım |
| [Değişiklikler](CHANGELOG.md) | Yerel sürüm geçmişi |
| [İlerleme](PROGRESS.md) | Bekleyen işler |

İşlemler yerel ve örnek verilerle çalışır. Gerçek YZ, piyasa verisi veya mühendislik doğrulaması yoktur. Aşağıdaki önceki aşama notlarında yer alan formüller tarihsel açıklamadır. V0.2 için FINANCIAL_MODEL.md geçerlidir.

# INDUSTRY 5.5 · V0.2 D · Endüstriyel ses

Ana menüde Ayarlar → Ses testi ile başlayın. Tarayıcı ilk tuş veya dokunma işlemine kadar ses başlatmaz. Üst çubuk ve tam ekran hoparlörü uygulamanın tamamını sessize alır. Sistem sesini değiştirmez. Ana seviye %35, arayüz %45, fabrika ortamı %44, makineler %55, inşaat %48 ve bildirimler %55 ile başlar. Tercihler aynı tarayıcı ve adreste industry55.audio.v1 anahtarıyla saklanır.

Ses testi ana ses ve bildirim düzeyinden geçer. Makine örnekleri ana ses ve makine düzeyini kullanır. Ses gelmiyorsa bu düzeyleri ve tarayıcı sekmesinin sessiz olup olmadığını kontrol edin. Varsayılanlara dön düğmesi yalnız ses tercihlerini sıfırlar.

- Yeni simülasyonda 11–13. aşamalarda ürün miktarı pozitifken Metal, Gıda, Elektronik ve Araç yedek parça tesislerinde Hareket düğmesiyle makineleri çalıştırın. Cam tesisinde Üretim sesi düğmesi hattı, Hareket düğmesi kamerayı kontrol eder. Plan görünümünde Üretim sesi kullanılır.
- Kamera ile yaklaşın, döndürün ve iç görünüme geçin. Hat durduğunda kurulu sürekli ekipmanların sesleri kalabilir. Arazi görünümüne dönmek döngüleri kaldırır. Her aşamanın geçiş efekti kısa süre duyulabilir.
- Makineler geçerli 3D tesis modelinden alınır. Eski kayıtlarda yalnız temel panel varsa yapılandırmadan 3D modeli açın. Ses düğmeleri üretim ve kârlılık hesabını değiştirmez.
- Kaynaklar ve kısıtlar [AUDIO_LICENSES.md](AUDIO_LICENSES.md) içindedir. Tüm sesler sentezdir.

Otomatik kontrol için önce npm.cmd test ve npm.cmd run build, sonra npm.cmd run test:audio, npm.cmd run test:browser ve node tests/sectors.mjs çalıştırın. Edge testi geçici bir profilde yerel sayfayı açar, ses grafiğinin çıkışını ölçer ve fiziksel hoparlörleri doğrulamaz.

# INDUSTRY 5.5 · V0.2 C

Yeni Simülasyon → ülke → Metal, Gıda, Elektronik veya Araç yedek parça. Üretim ekranında Hareket ile makineleri başlatın. Aşama seçicisi 11 veya üzerinde olmalıdır. Hat sayısı 1–3 arasındadır. Bir istasyonu tıklayın veya ekipman listesinden seçin. Rapor para birimi çıktı içindir. Girdi tutarları ülkenin yerel para birimindedir. u bir ürünü, h saati, s saniyeyi, a yılı, mo ayı gösterir. Süt ürününde bir birim bir litrelik şişedir.

Eski kayıtlar ilk hesaplarıyla açılır. Yapılandırma ekranında 3D seçeneği yeni modeli başlatır. Yeni kayıt ayrı saklanır. Teknik kaynak ve formüller için [sektör araştırmasını](SECTOR_RESEARCH.md) okuyun. Ek test komutu derlemeden sonra node tests/sectors.mjs şeklindedir. Test tarayıcıları için geçici .cache dizini Vite izleme dışında tutulur.

# INDUSTRY 5.5 · V0.2 A ve B

Global Industrial Investment & Digital Factory Simulator

Yerel V0.1 geri dönüş noktası `v0.1-local` (938e270). Eski sürümün kaynaklarını mevcut dosyalara dokunmadan incelemek için `git show v0.1-local:src/main.tsx` kullanılabilir. Git geçmişi tarayıcı kayıtlarını içermez.

## Raporlama ve örnek kurlar

Seçtiğiniz ülke giriş para birimini belirler. Rapor para birimini yapılandırmada veya finans panelinde seçin. 1 USD satırını genişletip kurları düzenleyin. Yerel tutar × hedef kur / yerel kur hesaplanır. USD sabit 1, diğer değerler 0,00000001 ile 100000000 aralığındadır. Düzenleme tarihi kullanıcı giriş tarihidir. Piyasa verisi bağlantısı yoktur. Rapor kurları üretim maliyeti modelinin sabit örnek katsayılarını değiştirmez. Hatalı kurla parasal çıktı ve kayıt engellenir.

## Cam ambalajı inceleme

Yeni Simülasyon → ülke → Cam ambalaj. Eski cam kayıtları V0.1 hesabıyla açılır. Geri ile yapılandırmaya dönüp Cam ambalaj · 3D seçerek yeni modele geçebilirsiniz. Sonuçları ayrı kayıt olarak saklayın. Başka sekmedeki kayıtlar değişirse üzerine yazmayı önlemek için sayfayı yenilemeniz gerekir.

Fareyle sürükleyerek döndürün, tekerlekle yakınlaşın. Sahneye Tab tuşuyla odaklanıp oklar ve +/− kullanabilirsiniz. Makineye tıklayın veya alt listeden seçin. Aşama listesi kurulum sırasını ve birikimli yatırım tutarını önizler. Tam senaryonun sonuçları altta kalır. Aşama değiştirmek yatırım emri vermez. Yerleşim sabit bölgelidir. Serbest ekipman taşıma yoktur. Tesis planı WebGL olmadan da çalışır.

Tesis temsili ve ölçeksizdir. Mimari proje, güvenlik onayı veya doğrulanmış dijital ikiz değildir. Ekonomik ve teknik varsayımlar örnektir, doğrulanmış kaynak ve tarih bulunmaz. Finansal sonuçlar garanti edilmez.

### Cam hesabı

- src/glass.ts içinde günlük nominal tonaj fırın adedi × tek fırın tonajıdır. Teorik yıl 365 gün. Baca sayısı bağımsızdır. IS, hat ve tavlama birimlerinin varsayılan günlük sınırları 10, 9 ve 11 t olup ilk ikisi otomasyon ve robotikle değişir. En küçük istasyon kapasitesi, %94 kullanılabilirlik, personel yeterliliği ve aylık satılabilir ürün hedefi fiilî ergitmeyi sınırlar. Vardiya başına 55 kişi referans alınır. Vardiya fırın süresini değiştirmez.
- Bir ton 2.000 örnek ambalajdır. Kayıp yüzdesi kalite ve yapay zekâ ile düzeltilir. Yıllık satılabilir ton = fiilî ton × net verim. Birim maliyet = aylık gider / satılabilir aylık adet. Sıfır adet için tanımsızdır.
- Aylık enerji, yıllık fiilî tonun %80'i ve nominal yıllık tonun %20'si üzerinden hesaplanır. Cam kırığı, geri kazanım, fırın türü, robot ve yapay zekâ katsayıları uygulanır. Güneş üretimi yalnız elektrik alımını azaltır. Toz filtresi CO₂ yerine toz miktarını azaltır. Şebeke ve gaz için 0,4 ve 0,22 kg CO₂/kWh ile geri dönüştürülmeyen ton başına 100 kg proses CO₂ tamamen deneysel kabullerdir.
- Yardımcı ekipman bütçesi fırın ve hat bedellerinden ayrıdır. Arazi, bina, depo, donanım ve teknoloji bir kez toplanır. Yıllık bakım oranı donanım ve teknolojiye uygulanır. Depo kapasitesi örnek olarak 2 t/m². Cam puanları eşit ağırlıklı örnek ortalamalardır. Sürdürülebilirlik için cam kırığı, filtre, geri kazanım, yararlanılan güneş payı ve personel yeterliliği kullanılır. İş birliği için personel, yapay zekâ, robot uyumu, kalite ve hedef karşılama kullanılır.

### Lisans ve performans

Three.js 0.180.0 ve beraberindeki OrbitControls (MIT), React Three Fiber 9.8.2 (MIT). Modeller ve malzemeler yerel kodla oluşturuldu. Dış model, doku veya ses kullanılmadı. Yayın öncesi dağıtım paketine lisans bildirimleri dahil edilmelidir. 3D ayrı yüklenir. Otomatik dönüş varsayılan olarak kapalıdır. Mobilde düşük kalite tercih edilir.

## V0.1 temel motoru ve ortak kullanım




## Windows'ta kullanım

Node.js 26 ve npm 11 ile sınandı. PowerShell'i proje klasöründe açın. Bağımlılıklar bu bilgisayarda kurulu. Temiz kurulum için önce `npm.cmd ci` çalıştırın.

```powershell
npm.cmd run dev
```

Terminalin gösterdiği Local adresini tarayıcıda açın. Durdurmak için Ctrl+C kullanın. Aynı tarayıcı profili ve adresle dönün. Port veya alan adı değişirse kayıt alanı değişir.

Yasal uyarıyı okuyup kabul ettikten sonra Yeni Simülasyon ile ülke ve tesis seçin. Seçimi yeniden yaptığınızda form örnek başlangıç değerlerine döner. Makine bütçesini ve sermayeyi ekranda yazan yerel para biriminde girin. Vergi isteğe bağlıdır. Sonuç panelinden kayıt oluşturun. Simülasyona Devam Et ile açın veya silin. Değiştirip kaydetmek ayrı bir kayıt oluşturur.

## Kontroller

```powershell
npm.cmd test
npm.cmd run build
npm.cmd run test:browser
npm.cmd run preview
```

Tarayıcı testi kurulu Microsoft Edge ve güncel dist klasörünü kullanır. Derleme çıktısı dist içindedir. Göreli yollar sayesinde statik sunucuda alt klasöre uygundur. HTML dosyasını çift tıklamak yerine yerel sunucuyu kullanın.

## Hesaplama varsayımları

src/model.ts bağımsız motoru ve düzenlenebilir örnek tabloları içerir. Tüm fiyatlar, kurlar ve katsayılar sentetiktir. Resmî kaynak veya veri tarihi yoktur. Origin tipi gelecekte kaynak, tarih, birim ve doğrulama türünü taşımak içindir. Ülke seçimi yasal prosedür veya teşvik bilgisi sağlamaz.

- fx, bir referans USD karşılığındaki yerel para tutarıdır. Tablodaki maliyetler ve satış fiyatları fx ile bir kez çevrilir. Form tutarları tekrar çevrilmez. Gösterim en yakın tam para birimine yuvarlanır.
- a, r, u ve e sırasıyla yapay zekâ, robotik, otomasyon ve yenilenebilir enerji yüzdelerinin 100'e bölümüdür.
- Teknoloji bütçesi = referans makine bedeli × fx × (0,18a + 0,48r + 0,22u + 0,32e). CAPEX = alan × tesis birim bedeli × fx + girilen makine yatırımı + teknoloji bütçesi. Kalan sermaye = sermaye − CAPEX. Negatif değer finansman açığıdır.
- Personel yeterliliği C = personel / (referans kadro × vardiya). Verim V = 1 + 0,12u + 0,08a + 0,20r. Aylık üretim Q = hedef ile referans kapasite × vardiya × V × min(1, alan oranı, makine bütçesi oranı, C × V) değerlerinin küçüğü, aşağı yuvarlanır. V hem personel verimini hem hat hızını etkiler.
- Tüm üretim aynı ay satılır. Gelir = Q × satış fiyatı × fx. İhracatta fiyat %9 artar. Lojistik = gelir × ülke katsayısı, ihracatta katsayıya 0,065 eklenir.
- G = e × ülke güneş katsayısı. Enerji = Q × birim kWh × (1 + 0,12r − 0,13a) × (1 − G) × elektrik fiyatı × fx. Hammadde = Q × birim malzeme × (1 − 0,04a − 0,03r) × fx.
- Aylık bakım = makine yatırımı × 0,003 + teknoloji bütçesi × 0,012. İşçilik = çalışan × aylık ücret × fx. OPEX bu iki tutar ile enerji, malzeme ve lojistiğin toplamıdır. Tasarruflar ayrıca düşülmez.
- Aylık vergi öncesi kâr P = gelir − OPEX. Basit net kâr = P − max(0,P) × girilen vergi yüzdesi / 100. Oran girilmezse net kâr hesaplanmaz. Yıllık basit vergi öncesi ROI (%) = 1200 × P / CAPEX. P pozitifse basit geri ödeme süresi CAPEX / P aydır. Faiz, amortisman, işletme sermayesi ve zaman değeri yoktur.

## Deneysel endeksler

Her bileşen 0–1 arasına sınırlandırılır. Eşit ağırlıklı ortalama 100 ile çarpılır ve yuvarlanır. S = min(1,C) / (1 + 0,25r) varsayımsal personel gözetim göstergesidir.

- Sürdürülebilirlik bileşenleri G, 1 − (1 + 0,12r − 0,13a) × (1 − G), 0,55 + 0,25a + 0,20r ve S.
- Human–AI Synergy Index bileşenleri C, a, S, 1 − |a − r| ve Q / hedef.

Bu göstergeler bilimsel ölçüm veya sertifika değildir. Eğitim, gerçek emisyonlar ve iş güvenliği ölçülmez.

## Gizlilik ve yasal sınırlar

Uygulama kayıtları, dili ve onay tarihi/dili/sürümünü tarayıcı LocalStorage alanında industry55. önekiyle saklar. Kayıtlar şifrelenmez, tarayıcı temizlendiğinde kaybolabilir. Hassas bilgi girmeyin. Uygulama harici veri hizmeti kullanmaz. src/legal.ts metinleri değiştiğinde version artırılmalıdır.

Yerel onay kesin hukuki kanıt veya tam sorumluluk muafiyeti sağlamaz. Yedi çeviri kısaltılmış taslaktır. Yayından önce tüm metinler profesyonel çeviri ve hukuk incelemesinden geçmeli, KVKK ve GDPR değerlendirilmelidir. Uyumluluk iddiası yoktur. Sonuçlar yatırım tavsiyesi değildir.
