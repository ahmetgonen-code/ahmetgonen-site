# V0.4 A · Ülke verisi sınırları

- Geçmiş kaynaklar anlık piyasa, vergi veya ücret danışmanlığı sağlamaz. Uygulama çevrimdışı bir veri kesitiyle çalışır. Arsa ve inşaat tüm ülkelerde örnek veya kullanıcı girdisidir. Sanayi elektriği için yalnız ABD tarihsel referansı vardır. Kapsam [kaynak dosyasında](ECONOMY_SOURCES.md) açıklanır.
- Birim elektrik bedeli ve cam fırınının gaz katsayısı ayrı tarifelerle modellenmez. Saatlik ücretler aylık tutara otomatik çevrilmez. Bölgesel ücretler, meslek ve yaş grupları ile özel vergi hükümleri hesaba katılmaz.
- Enerji ve işçilik şoku örnek bir hassasiyet hesabıdır. Ülke kredi derecesi veya olasılık tahmini değildir. Rapor kurları tek tek uygulanır, farklı tarihli kurları karıştırmamak kullanıcıya bağlıdır.
- Ülke panelinde ilk plan girdileri, zaman panelinde sonraki dönemlerin varsayımları görünür. V0.3 için daha önce kaydedilmiş aylar korunur. Sahne paketi uyarısı devam ediyor.

# V0.3 C–E · Yerel sürüm · 26 Aralık 2026

- Teknoloji merkezi mevcut sektör formülleriyle varsayımsal yatırım etkisini ölçer. Eğitilmiş tahmin modeli, gerçek makine verisi, canlı kur veya ücretli servis kullanılmaz. 3D kabin ve sensör sayısı temsili yoğunluk göstergesidir.
- Kayıtlar karşılaştırılırken etkin planın değerleme koşulları kullanılır. Kendi kayıt ekranındaki NPV farklı olabilir. Süreden uzun geçmiş otomatik kesilmez. Girdi taslağı sayfadan ayrılınca kaybolur. Kalıcı kayıt için uygulayıp kaydetmek gerekir.
- 240 aylık örnek defterler yaklaşık 290–302 bin JSON karakteri tuttu. Tarayıcı depolama kotası sonludur. Kayıtlar kendiliğinden silinmez. Dolu depoda kayıt başarısız olabilir.
- 3D sahne paketi yaklaşık 917 kB ve Vite boyut uyarısı sürüyor. Testler bu bilgisayarda yapıldı. Diğer donanımlarda aynı performans garanti edilmez. Ses tasarımı geçicidir. A ve B notlarındaki fiziksel ve ekonomik sınırlamalar geçerlidir.

# V0.3 B · 26 Aralık 2026

- Hammadde temsili kit olarak izlenir. Ürün reçeteleri, parti, teslim süresi, raf ömrü ve özellikle süt ürünlerinin bozulması modellenmez. Tek mamul için talep aylık toplamdır. Karşılanamayan miktar kayıp satış sayılır.
- Vardiyalar tesis kurulumunda seçilir. Ek bakım ve arıza yüzdeleri senaryo girdisidir. Otomatik bakım takvimi veya rastgele arıza üretilmez. OEE yaklaşık kapasite göstergesidir. Ölçülmüş makine verisi yoktur.
- Enerji ve su üretime orantılıdır. Cam fırınının düşük yük davranışı ayrıntılı hesaplanmaz. Depo sınırı operasyonel varsayımdır, 3D bina hacminden türetilmez. Envanterde değişken maliyet yöntemi kullanılır. Finansal sonuçlar örnek simülasyondur.
- Önceki sabit üretim ve satış kısıtı yeni aylarda kaldırıldı. Eski kayıtların stok verisi bulunmayan kapalı ayları tabloda çizgi ile görünür. İlk yeni dönem sıfır stokla başlar.

# V0.3 A · 26 Aralık 2026

- Üretim, satış ve kur varsayımları sabittir. Tüm ürünün aynı ay satılması ve tahsil edilmesi varsayılır. Enflasyon gelir ve nakit maliyetlere aynı oranda uygulanır.
- Piyasa, banka veya mevzuat doğrulaması yoktur. Vergi boşsa projeksiyonda örnek %0 kullanılır. Ertelemede faiz ödenir. Açık finansman işlemleri durdurmaz. Vade ufku aşarsa kalan borç kapanmış sayılmaz.
- İşletme sermayesi geri kazanımı, yenileme yatırımları, hurda değeri ve vergi zararı devri modellenmez. IRR sayısal aramayla sınırlıdır. Çok yakın kökler birleşebilir.
- Kaydedilen aylar tarayıcı alanını tüketir. Gizli mod, profil veya adres değişikliği kayıtlara erişimi etkileyebilir. Kayıtlar sunucuya yedeklenmez.
- 3D sahne paket boyutu uyarısı sürüyor. Ses tasarımı geçicidir. Önceki sürüme ilişkin aşağıdaki notlarda zaman ve finansman kapsamı artık yukarıdaki modele tabidir.

# V0.2 · Açık konular

## Gerçek yatırım kararları için sınırlar

- Ülke, fiyat, kur, vergi, süre, üretkenlik ve emisyon girdileri bağımsız olarak doğrulanmadı. Standartlara uygunluk veya gerçek yatırım performansı sonucu çıkarılamaz. Uygulama dışarıdan canlı veri almaz.
- Basit ROI ve geri ödeme sabit faaliyet ayına dayanır. NPV, IRR, finansman, enflasyon, talep belirsizliği ve çok dönemli amortisman çizelgesi yoktur. Çok büyük tutarlar ve aşırı kurlar JavaScript sayı hassasiyetini zorlayabilir.
- Yardımcı ekipman bütçesine ana hat veya çevre sistemini yeniden girerseniz kullanıcı kaynaklı mükerrer maliyet oluşabilir. Model otomatik varlık eşleştirmesi yapmaz.
- Yapay zekâ etkileri varsayım. İş güvenliği, atık, geri dönüşüm ve karbon kapsamı kısmi. Su yalnız sütte ayrı gösterilir. Puanlar deneysel ve sektörler arasında doğrudan kıyas için doğrulanmadı.

## Sektör ve 3D

- Camda ortak baca kanalını izometrik açıdan arka duvar gizleyebilir. Kuş bakışını kullanın. Sıcak beklemede sıfır üretimde bile enerji tüketilir.
- Metal için kuvvet yeterliliği, gıda için mikrobiyolojik güvenlik, elektronik için ürün kabulü ve otomotiv için enjeksiyon kalıp akışı modellenmez.
- Görsel ölçek ve ekipman bölgeleri kavramsaldır. Büyük alanlarda ölçekleme sınırlı, güneş dizileri on puanlık gruplar halinde çizilir. Hatlar ortak yardımcı istasyonları paylaşır. Ara değerler fiziksel modül sayısıyla birebir eşleşmez.
- Kamera, çatı ve aşama önizlemesi yatırım kaydından ayrı görüntü tercihleridir. Mobil ekran testleri masaüstü Edge üzerinde yapılmıştır. Gerçek telefon, uzun süreli GPU belleği ve çok düşük donanım performansı ölçülmedi.

## Ses ve kayıtlar

- Ses kontrolleri prototip için kabul edildi. Seslerin gerçekçiliği nihai onay almadı. Fiziksel dinleme, farklı tarayıcılar ve cihazlarda uzun süreli test gerekiyor.
- Kayıtlar tarayıcıya ve adrese özeldir. Şifreli kasa, bulut yedeği veya tam çok sekmeli işlem kilidi yoktur. Geçersiz veri ve tespit edilen sekme çakışmasında yazma engellenir. Aynı anda iki yazmanın tam atomikliği garanti edilmez.
- Sürüm etiketi yalnız proje dosyalarını korur. Yerel tarayıcı verilerini kapsamaz. Kayıtlı girdiler yeni formüllerle tekrar hesaplanır.

## Hukuk ve dil

- src/legal.ts içindeki 1.0 metni korunmuştur. Türkçe ana taslak ile yedi kısa çeviri arasında hukuki eşdeğerlik onaylanmadı. Yetki alanı, sorumluluk sınırı, vazgeçilemeyen haklar, yatırım danışmanlığı ayrımı ve profesyonel danışmana yönlendirme yerel hukukçu tarafından incelenmelidir.
- Onay kutusu, sürüm, dil, tarih, yeniden onay, yerel saklama, saklama süresi, silme ve KVKK/GDPR yükümlülükleri ayrıca değerlendirilmelidir. Yerel kayıt kesin delil değildir. Metin değişirse sürüm artırılmalıdır.
- Eksik arayüz anahtarı bulunmadı. Ortak teknik simgeler ve kısaltmalar korunuyor. Dil kontrolü profesyonel terminoloji ve çeviri denetimi içermiyor.
