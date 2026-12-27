# V0.4 A · Ülke ekonomisi ve kur kaynakları

26 Aralık 2026 · Ücret ve kurumlar vergisi referansları elle kontrol edildi. Mevzuat değişiklikleri otomatik alınmaz. Eski senaryolar kendi değerlerini korur.

## Kur

Yerel sunucu açılışta uygulamadan gelen istek üzerine ve “Kurları güncelle” ile [Frankfurter v2](https://frankfurter.dev/) üzerinden USD bazlı referans kurlarını alır. Sunucu önbelleği 5 dakikadır. Ağ hatasında son kayıt veya tarihli paket verisi kullanılır. Her kurun tarihini ayrıntılarda kontrol edin. Bunlar banka işlem fiyatı değildir.

## Ücret ve kurumlar vergisi

| Ülke | Ücret kaynağı | Aylık eşik (yerel para) | Vergi referansı |
|---|---|---:|---|
| TR | [33030 ÇSGB · TRY/mo · 01/2026](https://csgb.gov.tr/Media/gm2fekds/asgari-%C3%BCcret-2026.pdf#page=1) | 33030 | [25% GİB · KVK 32](https://cdn.gib.gov.tr/api/gibportal-file/file/getFileResources?objectKey=arsiv%2Fyardim-kaynaklar%2Fyararli-bilgiler%2Fkurumlar-vergisi-oranlari.pdf#page=1) |
| DE | [13.9 Bundesregierung · EUR/h · 01/2026](https://www.bundesregierung.de/breg-de/service/fragen-und-anworten/mindestlohn-steigt-2391010) | 2409.33 | [15.825% GTAI · KSt 15% + SolZ · + GewSt](https://www.gtai.de/en/invest/investment-guide/corporate-taxation-in-germany) |
| US | [7.25 DOL · USD/h · Federal](https://www.dol.gov/general/topic/wages/minimumwage) | 1256.67 | [21% IRS · Federal](https://www.irs.gov/instructions/i1120) |
| CN | [2740 Shanghai · CNY/mo · 07/2025](https://www.shanghai.gov.cn/gwk/search/content/t0035_1434097) | 2740 | [25% STA · Art. 4](https://www.chinatax.gov.cn/eng/c102962/c102967/c102997/c103003/c5245840/content.html) |
| IN | [18456 Delhi · Unskilled · INR/mo · 04/2025](https://labour.delhi.gov.in/labour/current-minimum-wage-rate) | 18456 | [25.168% §115BAA · 22% × 1.10 × 1.04](https://wm.incometaxindia.gov.in/w/tax-rates-and-computation) |
| AE | [6000 MoHRE · Emiratis · Private · AED/mo · 01/2026](https://mohre.gov.ae/en/media-center/news/31/12/2025/mohre-raises-minimum-wage-for-emiratis-in-the-private-sector-to-aed-6000-per-month-effective-1) | 6000 | [9% MoF · 0% ≤ AED 375,000](https://mof.gov.ae/en/news/ministry-of-finance-confirms-applicable-taxable-income-threshold-for-corporate-tax-abu-dhabi-uae/) |
| GB | [12.71 GOV.UK · GBP/h · 21+ · 04/2026](https://www.gov.uk/national-minimum-wage-rates) | 2203.07 | [25% GOV.UK · 19–25% · £50k–250k](https://www.gov.uk/government/publications/rates-and-allowances-corporation-tax/rates-and-allowances-corporation-tax) |
| MA | [17.92 SMIG · Industrie · MAD/h · 01/2026](https://easy-rh.ma/assets/docs/officiels/decret-2-25-983-salaire-minimum-2026.pdf#page=2) | 3422.72 | [20% PwC · 35% ≥ MAD 100M](https://taxsummaries.pwc.com/morocco/corporate/taxes-on-corporate-income) |

Saatlik ücretler Almanya, ABD ve Birleşik Krallık için haftada 40 saat × 52 / 12, Fas için ayda 191 saat varsayımıyla çevrildi. Ücret eşiği örnek çalışan maaşından ayrıdır. Türkiye tutarı brüttür. Çin için Şanghay, Hindistan için Delhi vasıfsız işçi tarifesi kullanıldı. Bu iki 2025 tarihli yayından daha yeni tutarlar doğrulanamadı. BAE referansı yalnız özel sektörde çalışan BAE vatandaşlarını kapsar.

Pozitif aylık kâr 12 ile çarpılarak BAE, Birleşik Krallık ve Fas eşikleri yaklaşık uygulanır. Birleşik Krallık ara dilim indirimi üst sınıra kalan farkın 3/200'üdür. Almanya belediye ticaret vergisi ve ABD eyalet vergileri hariçtir. Hindistan için isteğe bağlı 115BAA rejimi seçildi. KDV, bordro kesintileri ve özel teşvikler kapsam dışıdır. Elle oran girildiğinde sabit oran kullanılır.

## Tüketici enflasyonu

Yıllık değişim, yüzde. Dünya Bankası FP.CPI.TOTL.ZG serisinin görüntülenebilen 2025 değerleri ve ABD için BLS yıllık ortalama CPI-U tablosu kullanıldı. Kaynak ekranlarının yuvarlama hassasiyeti farklıdır. Sanayi maliyet endeksi veya gelecek yıl tahmini değildir.

| Ülke | 2025 | Kaynak |
|---|---:|---|
| Türkiye | 34,9 | [Dünya Bankası](https://data.worldbank.org/indicator/FP.CPI.TOTL.ZG?locations=TR&subcat=11) |
| Almanya | 2,17 | [Dünya Bankası](https://data.worldbank.org/indicator/FP.CPI.TOTL.ZG?locations=DE&start=2018) |
| ABD | 2,699 | [BLS CPI-U](https://www.bls.gov/pir/spm/spm_chart_4_2025_data.htm) |
| Çin | 0,1 | [Dünya Bankası](https://data.worldbank.org/indicator/FP.CPI.TOTL.ZG?locations=CN) |
| Hindistan | 2,4 | [Dünya Bankası](https://data.worldbank.org/indicator/FP.CPI.TOTL.ZG?locations=IN&view=map) |
| BAE | 1,3 | [Dünya Bankası](https://data.worldbank.org/indicator/FP.CPI.TOTL.ZG?locations=AE) |
| Birleşik Krallık | 3,88 | [Dünya Bankası](https://data.worldbank.org/indicator/FP.CPI.TOTL.ZG?locations=GB) |
| Fas | 0,7 | [Dünya Bankası](https://data.worldbank.org/indicator/FP.CPI.TOTL.ZG?locations=MA) |

## Elektrik ve örnek maliyetler

- [ABD EIA](https://www.eia.gov/EnergyExplained/electricity/prices-and-factors-affecting-prices.php) 2025 yıllık sanayi perakende ortalaması 8,62 cent/kWh, yani 0,0862 USD/kWh. Tesis sözleşmesi değildir.
- Diğer elektrik fiyatları, arsa, inşaat ve ortalama maaş örnektir.
