## 26 Aralık 2026 · Kur ve ülke referansları

98 test ve üretim derlemesi geçti. Edge üzerinde economy, browser, time, intelligence, release ve sectors başarılı. Yerel kur uç noktası yedi USD karşılığı döndürdü. Mevzuatın doğruluğu otomatik test kapsamı dışındadır.

# V0.4 A · 26 Aralık 2026

- npm.cmd test sonucunda 95 başarılı, 0 başarısız. Sekiz ülke × beş tesis için enerji, arazi, inşaat, enflasyon, kayıt geçerliliği ve üretim ilişkisi kontrol edildi. Geçersiz tutar ve tarihler, kur çaprazlaması ve stres hesabı sınandı.
- npm.cmd run build başarılı. 3D sahne 916,58 kB ve boyut uyarısı devam ediyor.
- Edge üzerinde economy, browser, intelligence, time, release ve sectors betiklerinin her biri 0 koduyla tamamlandı. Türkiye'de metal ve cam tesisleriyle alan eşlemesi, tarihsel oranlar, rapor kuru, geçersiz arsa bedeli, 360 piksel genişlikte sekiz dil, kayıt ve devam sınandı. Türkiye panelinin ekran görüntüsü incelendi. Dört ek sektörde kısa örnekler 60–61 FPS verdi.
- Bu aşamada ses ve visual betikleri tekrar çalıştırılmadı. Fiziksel mobil cihaz ve diğer tarayıcılar sınanmadı. Ülke verilerinin kapsamı ECONOMY_SOURCES.md içindedir.

# V0.3 · C–E son doğrulama · 26 Aralık 2026

Windows, yerel Edge ve Vite önizlemesi. Son `npm.cmd run test:qa` çıkış kodu 0. Önceki geliştirme koşusunda eksik dil anahtarı TypeScript tarafından yakalandı, otomotiv anahtarı düzeltildi.

| Denetim | Sonuç |
| --- | --- |
| Node testleri | 81 başarılı, 0 hata, 0 atlanan. Beş fabrikada YZ ve robot yatırımı ayrımı, 3D öğeler, geçmiş, ortak iskonto ve kur hesabı dahil |
| TypeScript ve Vite | Başarılı. Ana JS 358,95 kB, karşılaştırma 5,44 kB, 3D 916,58 kB. 500 kB uyarısı 3D için sürüyor |
| intelligence.mjs | Yatırım oranlarının uçları, talep taslağı, paneli kapatıp açma, uygulama, kayıt kıyası, süre değişimi, geçmiş koruması, sekiz dil ve 360 piksel genişlik geçti |
| time.mjs | 23. ayda kayıt ve devam, üretim, satış ve stok kontrolü geçti |
| release.mjs ve browser.mjs | Geçişler, eski kayıtlar, depolama hataları ve temel akış geçti |
| sectors.mjs | Metal 61, gıda 60, elektronik 61, otomotiv 61 FPS. Hazır olma örnekleri sırasıyla 623, 393, 386 ve 386 ms |
| audio.mjs ve visual.mjs | Beş tesisin ses ve görsel kontrolleri geçti. Camda arazi, makine, robotik, YZ, enerji ve depo değişimleri kontrol edildi |

20 yıllık yerel örneklerde ilk 120 ay kapalıyken 12 ay daha kapatmanın sonucu iki hesap yolunda da aynıydı. 35 ölçüm medyanları fabrika başına yeniden projeksiyonla 0,65–0,81 ms, hazır satırları kullanırken 0,0002–0,0003 ms çıktı. Bu küçük işlem ölçümü ekranın toplam tepki süresi değildir. Tam 240 ayı saklayan defterler 290.181–301.658 JSON karakteriydi.

Sunucu 127.0.0.1:5173 üzerinde dinliyor. Ana sayfa, yatırım, karşılaştırma ve 3D modülleri HTTP 200 döndürdü. Testler gerçek yatırım verilerini doğrulamaz. Fiziksel mobil cihaz, diğer tarayıcılar ve uzun süreli yük testi kapsam dışındadır.

# V0.3 B · 26 Aralık 2026 · Windows / Edge

- npm.cmd test sonucunda 73 test geçti. İlk koşudaki iki sorun giderildi. Stoksuz geçmişte boş alan artık eklenmiyor. Sentetik testte brüt miktar tutarlı hale getirildi ve fire hesabına sınır eklendi.
- Beş tesiste baz kâr eşleşmesi ve enflasyon, stok, güvenlik hedefi ve depolama altında kasa mutabakatı geçti. 100.000 üretim ve 75.000 satış sonrası 25.000 mamul kaldı. Tam duruşta kalan ürünler satıldı ve 50.000 adet talep karşılanamadı. İkinci hammadde alımı olmadı.
- Edge üzerinde time, browser, release, sectors, audio ve visual betikleri geçti. Zaman ve kayıt denetiminde sipariş, 23. ay, ilk stok, sekiz dil ve 360 piksel genişlik kontrol edildi. Dört ek fabrikanın kısa örnekleri 60–61 FPS idi. Fiziksel telefon testi yapılmadı.
- Tablo düzenlemesinin ardından tip hatası düzeltildi. Son derlemede npm.cmd run build, time.mjs ve release.mjs tekrar geçti. İlk üç sütundaki ay, üretim ve satış değerleri kontrol edildi. 916 kB sahne paketi uyarısı sürüyor.
- Yerel sunucu 127.0.0.1:5173 adresinde HTTP 200 verdi ve operations.ts modülü erişilebilir durumdaydı.

# V0.3 A · 26 Aralık 2026 · Windows / Edge

- Başlangıç V0.2 kontrolü 53 test ve üretim derlemesi başarılı.
- npm.cmd test son koşuda 65 başarılı, 0 başarısız. İlk koşuda %100 vergi sonrası net kâr 4,66 × 10⁻¹⁰ kaldı. Yüzde çarpanı önce hesaplanarak düzeltildi. Sıfıra tam eşitlik testi korundu.
- Beş tesis için 1/5/10/20 yıl, ilk ay mutabakatı, amortisman sınırı, rapor kurları ve NPV ölçeklemesi geçti. Kredi ertelemesi, faiz, kapanış, çoklu ve eksik IRR, zarar, sıfır üretim, geçersiz girdi, geçmişin korunması ve sekiz dil sözlüğü test edildi.
- npm.cmd run build başarılı. Scene yaklaşık 916 kB küçültülmüş boyutuyla 500 kB uyarısını aştı.
- Derleme sonrası Edge üzerinde tests/browser.mjs, sectors.mjs, audio.mjs, release.mjs, visual.mjs ve time.mjs geçti. Görsel senaryolarda cam üretim bileşenleri ve diğer dört sektör kontrol edildi. Dört ek tesiste kısa örnekler 60–61 FPS verdi. Tüm cihazlarda performans garantisi yoktur.
- time.mjs cam tesisinde negatif krediyi, dört adımı, otomatik ilerlemeyi ve duraklatmayı denedi. 23/240 ay ve %30 vergi kaydedilip yeniden açıldı. 360 piksel genişlikte sekiz dilde tablolar açıldı. Bu akışta konsol veya sayfa hatası ve dış istek kaydedilmedi. Panel ekran görüntüsü incelendi.
- Yeni dönem akışı diğer tarayıcılarda veya fiziksel telefonda denenmedi. Otomatik kontroller finansal varsayımların piyasa doğruluğunu kanıtlamaz. Aşağıdaki bölüm V0.2 geçmişidir.

# INDUSTRY 5.5 · V0.2 yerel kabul testleri

25 Aralık 2026 · Windows, yerel Vite üretim önizlemesi, Playwright ile başsız Microsoft Edge, geçici profiller. Kullanıcının tarayıcı kayıtlarına test verisi yazılmadı. Başlangıç noktası 076a73b. Değerlendirme kapsamı yerel prototiptir.

## Sonuç özeti

| Komut | Sonuç |
|---|---|
| npm.cmd test | 53 geçti, 0 başarısız, 0 atlandı. Aşama başında 39 test vardı. |
| npm.cmd run build | TypeScript ve Vite başarılı. Ana JavaScript 321,82 kB, gzip 114,75 kB. Ertelenen 3D paketi 916,18 kB, gzip 248,54 kB. Vite boyut uyarısı sürüyor. |
| node tests/browser.mjs | Onay ve ret, sürüm değişimi, diller, RTL, ülkeler, fabrikalar, geçersiz sermaye ve kur, eski kayıt, silme, cam tesisi, kamera, WebGL alternatif planı geçti. |
| node tests/sectors.mjs | Dört tesisin hat ekleme, ekipman seçimi, hareket, gece, çatı, iç görünüm, mobil dil, EUR, kaydetme ve devam adımları geçti. |
| node tests/audio.mjs | Beş tesis, tek ses bağlamı, kullanıcı etkileşimi, ses düzeyi, sessizlik, tercih saklama, kamera, hat durumu, sekme olayının taklidi ve ses desteği olmadan kullanım geçti. |
| node tests/visual.mjs | 40 kontrollü yatırım değişikliğinde hem 3D görüntü hem yatırım göstergesi değişti. |
| node tests/release.mjs | Bellek örneklemesi, istekler, konsol, %100 duruş, kayıp senaryosu, sekiz dilde mobil finans paneli, kayıt çakışması ve hata senaryoları geçti. |
| npm.cmd audit --json | npm kayıt sistemi 0 bilinen açık bildirdi. Paket sürümleri değiştirilmedi. Bu sonuç tam güvenlik denetimi değildir. |

## Finans ve teknik ayrıntılar

Bağımsız referansta ilk nakit ihtiyacı 39.500, CAPEX 39.000, başlangıç eğitimi 500. Aylık 3.000 satış, 2.000 nakit OPEX ve 200 amortismanla 1.000 vergi öncesi nakit, 800 kâr, %20 vergiyle 640 net kâr ve 840 vergi sonrası nakit elde edildi. Basit geri ödeme 39,5 ay. Pozitif faaliyet nakdiyle birlikte muhasebe zararı bulunan senaryoda süre gösterilmedi.

Beş sektör × sekiz ülke × sekiz rapor para birimi = 320 hesaplama birleşimi. Toplam kontrolü, yatırım geri dönüş oranı, gidiş-dönüş dönüşümü, kapasite sınırları, duruş, enerji ve teknoloji maliyeti sınandı. Bunlar 320 bağımsız tarayıcı oturumu değildir. 64 kur çifti ayrıca test edildi. Eksik, negatif, sıfır, sonsuz ve geçersiz kur reddedildi.

| Tesis | Görüntü ve finans karşılaştırması | Ek kontrol |
|---|---|---|
| Cam | 14 girdi. Arazi, bina, fırın, baca adedi ve sistemi, IS, tavlama, hat, robot, güneş, depo, filtre, ısı kazanımı, YZ | Vardiya ve baca değişiminden bağımsız nominal kapasite, darboğaz ve kütle dengesi |
| Metal | 7 girdi. Arazi, bina, hat, robot, güneş, YZ, geri kazanım | Kesim ve büküm süresi |
| Süt | 7 girdi. Ortak altı girdi ve hijyen | Pastörizasyon, dolum, su, soğuk zincir maliyetleri |
| Elektronik | Ortak 6 girdi | Bileşen sayısı, dizgi, lehim çıkışı ve test süresi |
| Otomotiv | Ortak 6 girdi | Granül besleme, göz sayısı ve enjeksiyon çevrimi |

İlk izometrik görüntüde ortak baca kanalı değişimi ayırt edilemedi ve kontrol başarısız oldu. Kuş bakışına geçince aynı değişiklik doğrulandı. İzometrik açıdaki görünürlük sınırlaması devam ediyor. Test görüntü ve bütçe değişimini ölçer, fiziksel doğruluğu kanıtlamaz. İlk finans testi çalıştırmasında Node dosya uzantısı eksikliği giderildi ve tamamı tekrar geçti.

## Performans ve güvenilirlik

- Dört hareketli sektör için 1366 × 900 Edge testinde seçimden canvas görünümüne metal 614 ms, süt 397 ms, elektronik 470 ms, otomotiv 479 ms. İki hatlı kısa ölçümde ana çizim tamponu yaklaşık 61 kez/s temizlendi. Bu ekran FPS garantisi değildir. Cam için ayrı FPS ölçülmedi.
- On açma/kapatma çevriminde JS öbek kullanımı ilk 4 MiB, tesis açıkken 12–21 MiB, son menüde 14 MiB. Son menüde canvas kalmadı. Yüklenmiş modül ve ses tamponları bellekte kalabilir. Uzun süreli sızıntı veya GPU belleği hakkında kesin hüküm verilmez.
- İzlenen sürüm testinde 4 farklı yerel URL, dış istek yok, HTTP 4xx/5xx, konsol hatası ve sayfa istisnası yok. Yerel geliştirme sunucusunun canlı yenileme istekleri bu ölçüme dahil değildir.
- Kayıt üstüne yazma denemesinde bozuk JSON, null, hatalı kur tarihi, başka sekme değişimi ve yapay kota hatası kontrol edildi. Eski veriler korunabildi. Tarayıcı verisi temizliği, disk hasarı ve tam eşzamanlı yazma garantisi yok.
- Sekiz dilin anahtarları ve metin varlığı kontrol edildi. Altı eski başlık güncellendi. 360 piksel genişlikte finans paneli ve desteklenen akışlarda yatay taşma sınandı. Ana dil ve hukuk kontrolü yapılmadı.
- Test sesi dijital tepe değeri yüksek seviyede yaklaşık 0,123, düşükte 0,019 oldu. Beş tesiste iç görünümde yakınlık kazancı arttı. Fiziksel dinleme yapılmadı. Kalite onayı bekleniyor.

Kritik bir yerel prototip engeli bulunmadı. Gerçek yatırım kararı veya kamusal yayına uygunluk onayı verilmedi. [Açık konular](KNOWN_ISSUES.md) ayrıca okunmalıdır.
