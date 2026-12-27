# INDUSTRY 5.5 V2 yerel test sürümü

Kararlı temel `master` dalındaki `0ff28b6` kaydıdır. V2 çalışması `development/v2` dalındadır. Yerel sunucu için `npm run dev -- --host 127.0.0.1` kullanılır.

## Kullanım

Yeni Simülasyon ile ülke seçiminden itibaren mod değiştirilebilir. Başlangıç modu EXPERT'tır. Mod seçimi yalnız görünümü belirler. Gizlenen alanların değerleri hesaplamaya katılır. Sayfa yenilenmeden önce senaryoyu kontrol panelinden kaydedin.

| Mod | Kapsam |
| --- | --- |
| EXPRESS | Sermaye, aylık hedef, pazar dağılımı, rapor kuru ve temel finansal sonuçlar |
| PROFESSIONAL | Ayrıca ülke maliyetleri, personel, vardiya, teknoloji oranları, yatırımlar ve dönem analizi |
| EXPERT | Ayrıca 3D tesis, makineler, sektörel ayarlar ve ayrıntılı hesaplama varsayımları |

Nasıl Yapılır bölümünde Türkiye cam ambalaj örneği ve CAPEX, OPEX, ROI açıklamaları bulunur. Örnek adımları elle uygulanır. Seçilen ülkeye ait ücret ve kurumlar vergisi bağlantıları kurulum ekranındaki kılavuzda yer alır.

## Veriler ve doğrulama

[Ekonomi kaynakları](ECONOMY_SOURCES.md) ve [sektör araştırması](SECTOR_RESEARCH.md) önceki sürümden korunmuştur. Ücret ve vergi referansları elle güncellenir. Tahmini makine bedelleri, satış fiyatları ve üretim varsayımları teklif veya yatırım tavsiyesi değildir.

`npm test` ile 98 test geçti. `npm run build` sonrasında `node tests/modes.mjs` ile Edge üzerinde 360 × 800 görünümde sekiz dil, cam ambalaj için modlar arası veri koruma ve finansal gösterge eşitliği kontrol edildi. Fiziksel mobil cihaz testi yapılmadı. 3D sahne paketi derlemede 500 kB uyarı eşiğini aşıyor.
