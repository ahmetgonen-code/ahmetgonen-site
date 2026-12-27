# V0.4 A · Küresel ekonomi · Yerel teslim

Pazar yüzdelerini içeren be7bc3a sürümü pre-v0.4-a etiketiyle korundu. Ülke ekonomisi paneli, tarihsel veri kaynakları, değiştirilebilir yerel maliyetler, ücret eşiği, oran aktarımı, gider hassasiyeti ve ECB kur seçenekleri eklendi. Ekonomi varsayımları plan kayıtlarıyla taşınır.

Kapsam ve eksikler [veri envanterinde](ECONOMY_SOURCES.md), doğrulamalar [test raporunda](TEST_REPORT.md) yer alır. V0.4 B başlamadı. İnternet yayını veya uzak depoya gönderim yapılmadı.

# V0.3 · INDUSTRIAL INTELLIGENCE · Türkçe teslim raporu

26 Aralık 2026 · Yerel Windows sürümü · [Simülasyonu aç](http://127.0.0.1:5173/)

| Aşama | Teslim |
| --- | --- |
| A | Aylık zaman, kredi tablosu, yatırım ve kasa göstergeleri |
| B | Üretim ve satış ayrımı, hammadde ve mamul stoğu, duruşlar |
| C | Yapay zekâ ve robotik yatırımlarının tekil ve birleşik maliyetleri, beş sahnede yatırım yoğunluğu |
| D | Talep ve fiyat alternatifleri, arıza riski, kayıt karşılaştırması, nakit grafikleri ve yıllık döküm |
| E | Hesap tekrarlarının azaltılması, geç yükleme, geriye uyumluluk, Edge kontrolleri ve yerel sürüm kaydı |

## İlk inceleme

Cam ambalaj tesisinde teknoloji oranlarından birini sıfıra indirip yeniden yükseltin. 3D yerleşim ve yatırım farkını gözlemleyin. Finansal sonuçlarda ilk planı kaydedin. Grafiklerin altındaki Senaryo karşılaştırması bölümünde talebi %20 azaltın. NPV ve en düşük kasa farkına bakın. Yeni planı uygulayıp bir ay ilerletin, sonra ilk kaydı listeden seçerek karşılaştırın.

Teknoloji merkezi simülasyon katsayılarını kullanır. Yatırım getirisi garantisi yoktur. [Finansal model](FINANCIAL_MODEL.md), [test sonuçları](TEST_REPORT.md) ve [bilinen eksiklikler](KNOWN_ISSUES.md) birlikte değerlendirilmelidir.

Aşama A yerel kaydı a9e9759, Aşama B yerel kaydı 68ddc41. V0.2 ve pre-v0.3-a korunur. Çalışma yereldir. Harici model, ücretli API, GitHub gönderimi veya internet yayını yoktur.

# V0.3 B · 26 Aralık 2026 · Yerel teslim

Aşama A için a9e9759 yerel geri dönüş kaydı oluşturuldu. Beş tesisin ortak üretim, satış ve stok akışı finansman paneline bağlandı. Ay kapatma, elle kayıt, devam etme ve sonraki ayın tahmini birlikte test edildi. Kapanmış A aylarına geriye dönük stok eklenmez.

İnceleme adımları README.md içinde. Aşama C başlamadı. Uzak depoya gönderim ve yayın yapılmadı.

# V0.3 A · Teslim raporu · 26 Aralık 2026

Başlangıçta V0.2 raporu ve temiz Git çalışma ağacı kontrol edildi. 53 test ve derleme geçti. 3a31524 üzerindeki v0.2-local korundu ve değişikliklerden önce pre-v0.3-a geri dönüş etiketi eklendi.

Beş tesis aynı dönem motoruna kendi üretim ve maliyet sonuçlarını verir. Finansman, geçmiş, grafikler ve yerel kayıtlar bağlandı. Kontroller TEST_REPORT.md içinde, model varsayımları FINANCIAL_MODEL.md içindedir. Kullanıcı incelemesinde önce eksik finansmanı, sonra kredi ertelemesini ve kayıt sonrası vergi değişimini deneyin.

Aşama B başlamadı. Yerel geliştirme çalışmasıdır. Yayın veya uzak depoya gönderim yapılmadı.

# V0.2 · Aşama E · 25 Aralık 2026

- Ortak nakit akışı ve muhasebe hesabı, kur doğrulaması, sekiz dil, üretim ve sahne denetimleri eklendi. Güncel sınırlar KNOWN_ISSUES.md, denetim sonuçları TEST_REPORT.md içindedir.
- **Açık teknik görev — endüstriyel ses gerçekçiliği.** Kullanıcı Aşama D ses kontrollerini ilk prototip için kabul etti. Ses gerçekçiliği nihai olarak onaylanmadı. Lisans ve kaynak kaydıyla sektör referansları toplanmalı, mevcut sentezle kör dinleme karşılaştırması yapılmalı, döngü tekrarları ve mekanik hareket eşlemesi gerçek cihazlarda ölçülmelidir. E aşamasında ses tasarımı değiştirilmedi.
- Öncelikler veri doğrulama, finansal varsayımların uzman kontrolü, yerel kayıt yedeği, hukuk ve ana dil incelemesi, uzun süreli donanım testleridir.
- V0.3 geliştirmesi başlamadı. Yayın ve uzak depoya gönderim yapılmadı. Aşağıdaki notlar geçmiş aşamalara aittir.

# V0.2 D · İnceleme

- 3491883 sürümünde oynatıcı, AudioContext, dosya yolu veya ses varlığı yoktu. muted yalnız bir CSS sınıfıydı. Önceki sürümde sessizliğe yol açan etkin bir ses motoru bulunmadı.
- Merkezi Web Audio motoru, yerel sentez, altı seviye, kalıcı sessiz tercih, makine önizlemeleri, üç boyutlu kamera bağlantısı ve sekiz dil tamamlandı. Mevcut üretim hesapları ve geometriler korunuyor. Sahnedeki sesler üretim ve kurulum önizlemelerini izliyor.
- 39 test geçti. Edge ses testinde ilk etkileşim, tek bağlam, ayarların kalıcılığı, düzey değişimi, yakındaki makineler, beş tesis, hat durdurma, boş arazi, çıkış, sekme görünürlüğü olayının taklidi ve Web Audio eksikliği kontrol edildi. Test tonu çıkış tepesi ana düzey %65 iken yaklaşık 0,123, %10 iken yaklaşık 0,019 ölçüldü. Bunlar dijital örnek seviyeleridir.
- Vite derlemesi geçti. Ayrı 3D paketinin boyut uyarısı sürüyor. Gerçek kulaklık, oda akustiği, mobil donanım ve uzun süreli bellek davranışı kullanıcı incelemesi gerektiriyor.
- Gerçek kayıt ve dış ses hizmeti yok. Kaynak robotu ve otomotiv CNC makinesi mevcut hatlarda yer almadığı için bu istasyonlar otomatik çalmaz. Lisans envanteri AUDIO_LICENSES.md içindedir.
- E aşamasına geçilmedi. GitHub gönderimi veya yayın yapılmadı.

# V0.2 C · 25 Aralık 2026

Dört yeni sektör, ortak kamera ve ekipman kontrolleri, ayrı üretim hesapları, operatör/destek dağılımı, eğitim, hareket, sekiz dil, para birimi ve kayıt desteği hazır. Kaynak sınırları ile formüller SECTOR_RESEARCH.md dosyasındadır.

- V0.2 B baz kaydı f66699a. İki fırınlı cam görünümü için test öncesi ve sonrası PNG dosyaları birebir aynı. Edge onay, eski kayıt, kur, cam, klavye ve WebGL yedek plan kontrolleri geçti.
- 30/30 otomatik test geçti. Dört sektörde Edge ile hareket, ikinci hat, finansal değişim, gece/çatı/iç görünüm kontrolleri, mobilde 8 dil, EUR ve yeniden yükleme sınandı. Üç hatlı yerleşimde saptanan araç alanı çakışması düzeltildi.
- Başsız Edge, 1366×900, yerel üretim derlemesi. Seçimden canvas görünene kadar metal 384 ms, süt 359 ms, elektronik 357 ms, otomotiv 347 ms. İki hat ve hareket açıkken 1,3 saniyelik ana framebuffer temizleme sayımı yaklaşık 61/s. Bu kısa test ekranın gerçek FPS garantisi değildir. Gerçek telefon veya uzun süreli yük testi yapılmadı.
- Derleme geçti. Ayrı 3D paketi 915,92 kB, gzip 248,44 kB. Vite 500 kB boyut uyarısı sürüyor.
- Metalde kuvvet uygunluğu, sütte hijyen doğrulaması, elektronikte elektriksel kabul ve otomotivde kalıp akış analizi yok. Sahne temsili, hareketler görsel ve ekipman bölgeleri sabittir.
- Yerel geliştirme sunucusu 127.0.0.1:5173 üzerinde doğrulandı. Aşama D başlatılmadı. Push veya yayın yapılmadı.

# V0.2 · İnceleme noktası

- A öncesinde V0.1 derlendi, 6 test ve Edge senaryosu geçti. master dalında v0.1-local etiketi oluşturuldu. Uzak bağlantı yok.
- A (1ceb65e) ile 8 rapor para birimi, düzenlenebilir örnek kurlar ve eski kayıt desteği eklendi. 9 test ve Edge testi geçti.
- B ile cam tesisi, 13 aşamalı önizleme, parametrik motor, ekipman seçimi, üç kamera, gündüz/gece, çatı, kalite, tam ekran ve alternatif plan eklendi.
- 14 otomatik test ile Edge akışı geçti. Eski kayıt, özel kur, iki fırın, aşama geçişleri, klavye, WebGL kapalı görünüm ve 8 dil denendi. Derlemede ayrı 3D paketi için boyut uyarısı var. FPS ve gerçek telefon testi yapılmadı.
- Sınırlar arasında şematik yerleşim, dört birimlik makine sınırları, örnek katsayılar ve aşamaların önizleme olması bulunuyor. Teknik doğrulama ve hukuki inceleme bekliyor.
- C, D ve E kullanıcı incelemesinden sonra ele alınacak. Diğer dört sektörün 3D modelleri ve ses sistemi eklenmedi. Yayın ve push yapılmadı.

## Önceki durum
# INDUSTRY 5.5 V0.1

## Tamamlandı

- Boş Git çalışma alanı incelendi. master dalı ve Git ayarları korundu.
- React, TypeScript, Vite, Tailwind CSS, Lucide ve yerel SVG görseli kuruldu.
- Sekiz dil, Arapça RTL, ana menü, sürümlü onay, ayarlar ve yardım hazır.
- Sekiz ülke, beş fabrika, yatırım formu, finans paneli ve iki deneysel puan çalışıyor.
- Yerel kayıt, açma ve silme eklendi. Formüller README içinde.
- Derleme ve altı motor testi geçti. 40 başlangıç birleşimi kontrol edildi.
- Edge testi onay, ret, dil, RTL, form, kayıt, yeniden yükleme, silme ve sürüm değişimini doğruladı. Panel genişlikleri 360, 768 ve 1366 pikselde sınandı.

## Sonraki adımlar

1. Veri kaynağı ve tarihini parametre düzeyinde bağla. Ülke tarifeleri, teşvikler, izinler ve vergiler için doğrulama süreci kur.
2. Senaryoları karşılaştır. Talep, nakit akışı, başabaş, eğitim ve entegrasyon risklerini ayrı modelle. Puan bileşenlerini panelde açıkla.
3. Enerji kaynakları, su, atık, emisyonlar, bakım ve üretim planlamasını genişlet. Gerçek AI hizmeti henüz yok.
4. Hukuk ve dil incelemesini, gerçek cihaz ve farklı tarayıcı testlerini tamamla. Dışa aktarma eklendiğinde raporlara uyarı koy.
5. Yayın ve uzak depo işlemleri proje sahibinin onayını bekliyor.
