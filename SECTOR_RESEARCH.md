# INDUSTRY 5.5 · V0.2 C · Sektör araştırması

İnceleme tarihi 25 Aralık 2026. Amaç temsilî akışları seçmek ve parametrelerin anlamını belgelemek. Kaynaklar sayısal modelin doğrulandığı anlamına gelmez. Belge yılları yayın veya sürüm yılıdır. Tarihsiz üretici sayfaları için yalnız inceleme tarihi kullanılabilir.

## Kaynaklar ve erişim düzeyi

| Konu | İncelenen kaynak ve erişim | Modeldeki karşılığı ve sınırı |
|---|---|---|
| Metal | [TRUMPF, Bending](https://www.trumpf.com/en_INT/solutions/applications/bending/), üretici sayfası | Sacın zımba ve kalıpla bükülmesi. Seçilen kuvvet ve çevrim bir makine spesifikasyonu değildir. |
| Metal ve çevre | [JRC131649, 2022](https://publications.jrc.ec.europa.eu/repository/handle/JRC131649), dizin özeti. [AB 2022/2110 kapsamı](https://eur-lex.europa.eu/legal-content/EN/TXT/PDF/?uri=CELEX%3A32022D2110) | Haddeleme ve kaplama gibi işlemlerin sınırlarını satın alınan sacı kesip büken bu atölyeye aktarmadım. |
| Süt | [JRC118627, 2019](https://publications.jrc.ec.europa.eu/repository/handle/JRC118627), dizin özeti. [AB 2019/2031](https://eur-lex.europa.eu/eli/dec_impl/2019/2031/oj/eng), kararın kapsamı | Su ve enerji ayrı izlenir. İki JRC kaydı da açıldığında geçici hizmet kesintisi verdi. BREF tam metinleri veya tesis eşikleri doğrulanmadı. |
| Süt hijyeni | [Codex CXC 57-2004](https://www.fao.org/fao-who-codexalimentarius/sh-proxy/tr/?lnk=1&url=https%253A%252F%252Fworkspace.fao.org%252Fsites%252Fcodex%252FStandards%252FCXC%2B57-2004%252FCXC_057e.pdf), erişilebilen PDF bölümü. [Tetra Pak, Dairy Processing Handbook](https://dairyprocessinghandbook.tetrapak.com/chapter/pasteurized-and-esl-dairy-products), üretici bölümü | Kabul, ısıl işlem, dolum, soğuk depolama, temizlik ve laboratuvar ayrıldı. Hijyen yatırımı maliyet girdisidir. Süre, sıcaklık, ürün güvenliği veya raf ömrü hesabı yok. |
| Kart montajı | [Yamaha dizgi makinesi kataloğu](https://global.yamaha-motor.com/business/smt/mounter/0003.html), katalog özeti ve [optik kontrol sayfası](https://global.yamaha-motor.com/business/smt/inspectionsystem/) | Bileşen/saat ile kart/saat ayrımı ve optik kontrol. İlan edilen azami hızlar doğrudan kullanılmadı. |
| Elektronik kalite | [IPC-A-610J](https://www.ipc.org/TOC/IPC-A-610J_TOC.pdf), yalnız kamuya açık ön sayfalar. [IEC 61340-5-1:2024](https://webstore.iec.ch/en/publication/74748), katalog kapsamı | Montaj kabulü ve elektrostatik kontrol değerlendirme başlıkları. Optik kontrol, elektriksel test ve kabul farklı kavramlardır. Ücretli maddeler ve kabul sınırları incelenmedi. |
| JEDEC | [JEDEC](https://www.jedec.org/), J-STD-033 erişim denemesi robots.txt engeline takıldı | Nem duyarlılığı, saklama ve parça maruziyet süreleri modele eklenmedi. |
| Otomotiv | [ARBURG, 16 in one stroke](https://www.arburg.com/en/us/smart-manufacturing/success-stories/detail/16-in-one-stroke/), üretici örneği. [IATF 16949, Kasım 2025 SSS](https://www.iatfglobaloversight.org/wp/wp-content/uploads/2025/11/IATF-16949-FAQs_November-2025.pdf), kamuya açık SSS | Enjeksiyon, taşıma ve kontrol örneği. Üretici örneği farklı bir parçayı anlatır. Klips geometrisi, kalıp verileri ve sertifika uygunluğu doğrulanmadı. IATF standardının tamamı incelenmedi. |
| Enerji | [ISO 50001:2018](https://www.iso.org/standard/50001?browse=ics), kamuya açık tanıtım | Enerji ve üretim ayrı izlenir. Standarttan tüketim katsayısı alınmadı. Tam metin ve belgelendirme değerlendirmesi yok. |

## Senaryolar ve parametre kayıtları

Aşağıdaki tabloların bütün başlangıç değerlerinin kaynağı yerel senaryo tasarımıdır (src/sector.ts ve src/model.ts). Veri tarihi yoktur. Durum **doğrulanmamış örnek**. 25 Aralık 2026 model inceleme tarihidir. Girdi sınırları yazılım kontrolüdür. Gerçek güvenli çalışma sınırlarını temsil etmez. Sektör alanları için specs birimi, setup başlangıcı, edits kullanıcı düzenleme zamanını ISO biçiminde tutar. Kullanıcı girdileri doğrulanmaz. Eski ortak alanlarda tek tek düzenleme geçmişi yoktur.

| Ürün ve süreç | Başlangıç girdileri | Hat başına teorik hız |
|---|---|---|
| Bükümlü braket, satın alınmış sac → CNC lazer → abkant → ölçüm | 40 s kesim, 36 s büküm, 120 tf pres, %70 hurda geri kazanımı | min(3600/40, 3600/36) = 90 adet/h. Pres kuvveti yatırımı etkiler. Kaynak ve talaşlı imalat gerekmez. |
| 1 L pastörize süt, kabul → pastörizatör → dolum → soğuk depo | 1100 L/h, 4 s/şişe, 2 L su/L ürün, 0,10 USD/L soğuk zincir, 40.000 USD hijyen | min(1100, 3600/4) = 900 şişe/h. Yalnız bu ürün için litre ile adet eşlenir. |
| Kontrol kartı, pasta baskı → dizgi → yeniden akış → optik kontrol → işlev testi | 80 bileşen/kart, 15.000 bileşen/h, 14 s kart çıkış aralığı, 16 s test | min(15000/80, 3600/14, 3600/16) = 187,5 kart/h. Çıkış aralığı fırında kalma süresi değildir. Test kapasitesi hat başına, arka test alanı ortak gösterilir. |
| Trim klipsi, granül kurutma → enjeksiyon → yolluk ayırma → ölçüm | 40 kg/h, 0,05 kg brüt besleme/adet, 4 göz, 48 s/çevrim, 80.000 USD kalıp | min(40/0,05, 3600×4/48) = 300 adet/h. Kalıp üretimi ayrı tedarik kabul edilir. |

| Sektör | Alan m² | Hedef adet/ay | Kadro/vardiya | kWh/brüt adet | Malzeme ve satış USD/adet | Referans ekipman USD |
|---|---:|---:|---:|---:|---:|---:|
| Metal | 2200 | 12000 | 32 | 18 | 24 / 42 | 850000 |
| Süt | 1800 | 95000 | 45 | 1,4 | 2,4 / 4 | 650000 |
| Elektronik | 1500 | 25000 | 62 | 4 | 23 / 35 | 1300000 |
| Otomotiv | 3100 | 18000 | 48 | 12 | 24 / 40 | 1600000 |

Önceki sürümden gelen ekonomik değerler özellikle küçük klips gibi ürünlerde gerçek pazar ölçeğine uymayabilir. Teklif veya fizibilite verisi olarak kullanmayın.

## Ortak varsayımlar ve sınırlamalar

- Başlangıçta 1 hat, %4 temel kayıp, %4 yıllık bakım, %75 kalite, %60 eğitim, %75 operatör. Ücret aylık yerel birimdir. Destek personeli taban ücretin 1,15 katını alır. Kadro aynı zamanda gözetim ve vardiya yeterliliğini etkiler. Tüm meslekler ayrı modellenmedi.
- Arazi varsayılanı kapalı alanın iki katı artı 600 m². Asgari kapalı alan 300 m² artı hat başına sırasıyla 580, 440, 380, 650 m². Üç hat sınırı görsel tasarıma ait. Özdeş paralel hatlar için her ay 22 gün ve 8 saat/vardiya. Hattın en düşük hızı × saat × hat sayısı × personel ve teknoloji kullanım oranı brüt kapasiteyi verir. Hedef ve fire uygulanır. Bütün uygun ürünler satılmış kabul edilir.
- Yatırım arazi, bina, yardımcı ekipman bütçesi, hatlar, eğitim, otomasyon, kalite, yapay zekâ, robot ve güneş sistemlerinin toplamıdır. Hat başına referans bedelin %60'ı ve sektörel ekler kullanılır. Bakım, ekipman ve teknoloji bedelinin yıllık yüzdesinin 1/12'sidir. Hurda geri kazanımında geri alınan miktarın yarısı malzeme giderinden düşülür. Su 0,002 USD/L. Soğuk zincir lojistiğe dahildir.
- Aylık enerji brüt adet × enerji yoğunluğu × teknoloji çarpanı + 0,25 kWh/m². Güneş katkısı 15 kWh/m²/ay × alan × yatırım oranı × ülke katsayısı. Karbon yalnız şebeke elektriği için 0,4 kg CO₂/kWh. Yakıt, gömülü emisyonlar ve yaşam döngüsü yoktur.
- Endeksler deneysel ve eşit ağırlıklıdır. Sürdürülebilirlik güneş payı, verim, sektörel kaynak kullanımı, eğitim ve birim şebeke enerjisini içerir. Elektronik ve klipste kaynak kullanımı, asgari alanın kapalı alana oranıdır. İş birliği kadro yeterliliği, eğitim, eğitimle ağırlıklandırılmış yapay zekâ, robot gözetimi ve hedefe erişimi içerir.
- Görseller ölçekli uygulama planı değildir. Animasyon çevrimleri temsilîdir. Çakışma testleri yatay istasyon alanlarını kontrol eder. Güvenlik mesafesi, hareket zarfı ve proses doğrulaması kapsam dışıdır.

## Aşama E eki · 25 Aralık 2026

E aşamasında yeni piyasa veya teknik veri alınmadı. Aylık yazılım gideri için YZ yatırımının %0,5'i, bakım ve duruş için %6, ücret üstü ek yük için %0 başlangıç değeri kullanıldı. Üçü de kullanıcı tarafından düzenlenebilen örnek varsayımlardır. İlk eğitim gideri CAPEX toplamından ayrılmıştır. Yeni finans ve kapasite formülleri [finansal modelde](FINANCIAL_MODEL.md) yer alır.
