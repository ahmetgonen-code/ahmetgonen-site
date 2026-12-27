# ahmetgonen.com • INDUSTRY 5.5 V2.2 ile birleşik site

Bu paket internet yayını yapılmadan hazırlanmıştır. Yerel ön izleme adresi http://127.0.0.1:4176/ olarak ayarlandı.

## Kurulum

Node.js 26 ile ZIP dosyasını ayrı bir klasöre çıkarın. Proje kökünde sırayla çalıştırın.

```sh
npm ci
npm run build:site
npm run preview:site
```

- **web/** birleşik statik yayın dizinidir. Kaynak kodu, testler ve kurulum araçları web köküne konulmamalıdır.
- **site-test/** üç dilde site kaynağıdır. Buradaki değişiklikler build:site ile web dizinine kopyalanır.
- **src/** simülasyon kaynağıdır. dist klasörü yalnız simülasyonun derlenmiş halidir.
- **integration/local.mjs** sadece yerel test içindir. Mevcut Windows posta ayarını bilgisayarın kendi kullanıcı klasöründen kullanır. Ayar olmadan görüşler yerel kuyrukta bekler.
- **integration/server.mjs** üretim için örnek Node hizmetidir. HTTPS ters vekili altında çalıştırın. Ana alan adı kökü de bu hizmete yönlendirilebilir. Statik barındırma tercih edilirse aşağıdaki API yollarını ayrıca bağlayın. Bu örnek bir Netlify fonksiyonu değildir.
- **reports/BIRLESIK.md** birleşik sürümün test sonuçlarını içerir. Önceki raporlar simülasyonun tek başına çalıştığı sürümlere aittir.

Site menüsünde Uygulamalar bölümüne gidin. Simülasyonu aç düğmesi ilgili dili seçer. Hakkında bölümündeki makale bağlantısı Türkçe, İngilizce ve Çince çalışır. Diğer dillerde İngilizceye gider. Uygulamanın altındaki Ahmet Gönen bağlantısı Uygulamalar bölümüne döner.

## Web sitesine bağlantı

1. Site kökünü ve /industry-5-5/ yolunu birlikte koruyun.
2. Statik kurulumda web içeriğini site köküne eşleyin. GET /api/industry-rates ve POST /api/feedback yollarını alan adı kökünde ayrıca bağlayın. Bunları SPA sayfasına yönlendirmeyin. Mevcut site aynı yolları kullanıyorsa çakışmayı kurulumdan önce çözün.
3. Alternatif olarak Node destekli sunucuda proje klasörünü web kökünün dışında tutun. npm ci ve npm run build:site sonrasında node integration/server.mjs başlatın. Bu örnek 127.0.0.1:4176 üzerinde çalışır. HTTPS ters vekili ile bu hizmeti kullanırken site kökünü ve API isteklerini yolunu değiştirmeden bu sürece yönlendirin. Örnek, Vite geliştirme sunucusuna ihtiyaç duymaz. Statik barındırmada kendiliğinden çalışmaz.
4. Sunucu ortamında IND55_ORIGIN varsayılan olarak https://ahmetgonen.com değerindedir. www kullanılırsa gerçek HTTPS kökenini sonunda eğik çizgi olmadan girin. PORT isteğe bağlıdır. IND55_MAIL_USER bildirimleri alıp gönderecek Gmail hesabıdır. IND55_MAIL_PASSWORD uygulama şifresidir. Bunları yalnızca sunucunun gizli ayarlar bölümünde tanımlayın. VITE_ ön eki kullanmayın. Sitenin mevcut genel iletişim adresi korunmuştur. Posta parolası veya şifreli kimlik bilgisi pakete dahil edilmemiştir.
5. Yerel Windows kurulumunun posta ayarları taşınmaz. Yerel araçlar işletim sistemi kullanıcı dizinindeki Industry55-Feedback altında recipient.txt ve Windows korumalı ayar kullanır. Entegrasyon sunucusu ise yalnızca ortam değişkenlerini kullanır. Posta ayarı yoksa 503 döner. Örnek sunucu kalıcı kuyruk tutmaz. Başarısız gönderimde kullanıcı tekrar deneyebilir.
6. Gerçek yayından önce alan adında HTTPS, API çakışmaları, trafik sınırı, spam önleme, veri saklama, e-posta teslimi ve fiziksel telefon testlerini tamamlayın. Statik dağıtımda kur hizmetine ulaşılamazsa mevcut tarihli yedek veri kullanılır. Tarayıcı kayıtları alan adına bağlıdır. Yerel senaryolar .ind55 dosyalarıyla taşınabilir.

Teknik varsayımlar ve sınırlamalar ECONOMY_SOURCES.md, SECTOR_RESEARCH.md, FINANCIAL_MODEL.md ve KNOWN_ISSUES.md içinde açıklanır. Bu teslim canlı yayın değildir.
