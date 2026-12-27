# INDUSTRY 5.5 V2.1 · Yerel raporlama

Finansal kontrol panelinde rapor para biriminin altında **Raporlama ve kaydetme** bölümünü açın. İsterseniz senaryo adı, ad soyad ve şirket girin. İndirilen dosyalar tarayıcının indirme ayarlarına göre kaydedilir.

- **Yazdır** tarayıcının yazdırma penceresine A4 raporunu gönderir.
- **PDF** kapak, fabrika, finans, ekipman, 12/36/60 aylık projeksiyon ve kaynakları içerir. Sayfalar görsel tabanlıdır. Metin seçimi için Excel çıktısını kullanın.
- **Excel** altı sayfalı çalışma kitabıdır. Hücreler düzenlenebilir. Rakamlar dışa aktarma anındaki hesaplama sonuçlarıdır. Senaryoyu yeniden hesaplamak için uygulamada değiştirin ve tekrar dışa aktarın.
- **Bilgisayara kaydet** plan, sektörel kurulum, finansman koşulları, tamamlanmış aylar, kur tablosu, isteğe bağlı kimlik bilgilerini .ind55 biçiminde kaydeder. Dil, mod ve kamera gibi görünüm tercihleri bu dosyaya yazılmaz.
- **Bilgisayardan aç** finansal kontrol panelinden veya ana menüdeki Simülasyona Devam Et ekranından kullanılabilir. Hatalı biçim ve geçersiz değerler reddedilir. Tarayıcıya kayıt ayrı bir işlemdir.
- **Fabrika görselini indir** WebGL gerektirir. EXPERT modunda o anda görünen 3D kamera, diğer modlarda varsayılan görünüm kullanılır. 3D görünüm yoksa görselsiz rapor oluşturulabilir.

## Verilerin yorumlanması

Dönem toplamları birinci aydan başlar. Tamamlanmış aylar aynen korunur. Daha kısa dönem seçilmişse rapor, koşulları değiştirmeden hesaplamayı 60 aya kadar uzatır. Kasa, dönem sonu bakiyesidir. Excel seçilen süre daha uzunsa tüm ayları kapsar. Rapor para birimi seçilen senaryonun kur tablosuna göre uygulanır.

Raporlama yereldir. İsteğe bağlı kimlik bilgileri tarayıcıya kaydedilen senaryoya ve dışa aktarılan raporlara da girer. Dosyalar şifreli değildir. [Ekonomi kaynakları](ECONOMY_SOURCES.md) ve [sektör varsayımları](SECTOR_RESEARCH.md) geçerlidir. Simülasyon sonuçları yatırım tavsiyesi değildir.

## Doğrulama

Üretim derlemesi için `npm run build`, ardından `node tests/reports.mjs` çalıştırılır. Edge testi indirmeleri ayrı kitaplıklarla açar, Excel'de aylık gelirleri özetle karşılaştırır, dosya gidiş dönüşünü ve bozuk dosya reddini denetler. Yazdırma çağrısı testte yakalanır. Fiziksel çıktı alınmaz.
