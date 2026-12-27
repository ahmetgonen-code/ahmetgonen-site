# 0.4.0-a.1 · Yerel Aşama A

Sekiz ülkede kaynaklı enflasyon referansı, seçili ücret, vergi ve elektrik verileri, tarihsel döviz referansları, değiştirilebilir yerel maliyetler ve gider stresi eklendi. Eski planlardaki ülke katsayıları varsayılan olarak korundu. V0.4 B başlatılmadı.

# 0.3.0 · 26 Aralık 2026 · Yerel sürüm

- C kapsamında beş tesise teknoloji yatırımları, ayrı ve birleşik etki hesapları, seçilebilir 3D kontrol kabinleri ve robot sensörleri eklendi.
- D kapsamında düzenlenebilir talep, fiyat ve arıza senaryoları, kayıtlar arası ortak kurla karşılaştırma, iki zaman grafiği ve yıllık mali sonuçlar eklendi.
- E kapsamında karşılaştırma ekranı ayrı yüklenir. Aynı tesis girdileri için hesaplar önbellekte tutulur. Dönem kapatma hazır hesapları kullanır. Sekiz dil ve önceki yerel kayıt biçimleri korundu. Tüm kontroller için test:qa komutu eklendi.

# 0.3.0-b.1 · 26 Aralık 2026

- Aylık hedef, sipariş, fiyat yüzdesi, hammadde tedariği, güvenlik stoğu, mamul deposu, saklama gideri ve ek duruşlar eklendi.
- Satış ve üretim ayrıldı. Ağırlıklı ortalama stok maliyeti, stok değişiminin kasa ve serbest nakit etkisi, satış açığı ve yaklaşık verim göstergeleri eklendi.
- Sekiz dilde operasyon önizlemesi ve geçmiş dökümü eklendi. Aşama A kayıt biçimi korundu.

# 0.3.0-a.1 · 26 Aralık 2026

- 1/3/6/12 aylık adımlar, otomatik ilerleme, duraklatma ve 1/5/10/20 yıl projeksiyonu eklendi.
- Finansman açığı, borç servisi, vergiler, proje getirisi ve kasa hareketleri ayrıldı. Dört grafik ve iki dönem tablosu eklendi.
- Eski kayıtlar zaman geçmişi olmadan açılır. Yeni kayıtlar kapanan ayları ve varsayımları içerir.
- %100 vergide kayan nokta kaynaklı artık net kâr düzeltildi. Sekiz dilde finansman paneli eklendi.

# INDUSTRY 5.5 · Değişiklik geçmişi

## V0.2 · 25 Aralık 2026

- A · 1ceb65e. Sekiz rapor para birimi, kur düzenleme, yerel maliyet ile rapor dönüşümünün ayrılması.
- B · f66699a. Cam üretim motoru, tesis önizlemesi, ortak kamera, ışık, çatı ve WebGL alternatifi.
- C · 3491883. Metal, süt, elektronik ve otomotiv hatları, sektörel maliyetler ve hareketli ekipmanlar.
- D · 076a73b. Tek ses motoru, yerel sentez, konumsal stereo, kullanıcı ayarları ve tercihler.
- E · Başlangıç eğitimi, CAPEX, aylık nakit OPEX, amortisman, muhasebe kârı ve faaliyet nakdi ayrıldı. YZ yazılım bedeli, duruş ve işveren ek yükü ayarlanabilir. Kâr pozitif olmadığında geri ödeme gizlenir.
- Eski temel modelde personel darboğazında verimin iki kez çarpılması düzeltildi. Dört sektörde nominal ve fiilî kapasite ayrıldı. Hurda ve hijyen yatırımları çevre adımına bağlandı. Üretim yokken hat hareketi durur.
- Bozuk kur ve düzenleme tarihleri için kontroller sıkılaştırıldı. Okunamayan kayıt olduğunda uyarı görünür. Altı dilin ana başlığına dijital fabrika tanımı eklendi.
- Kayıt biçimi geriye uyumludur. Önceki girdiler yeni formüllerle farklı sonuç verebilir. İlk hesaplama için [finansal model](FINANCIAL_MODEL.md), sınırlamalar için [açık konular](KNOWN_ISSUES.md) okunmalıdır.

## V0.1 · 938e270

Temel yatırım formu, finans paneli, onay ve tarayıcı kayıtları. Yerel etiket v0.1-local.
