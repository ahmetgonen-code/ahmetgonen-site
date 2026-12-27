# ahmetgonen.com ve INDUSTRY 5.5 V2.2 • RC1 • 27 Aralık 2026

Yerel yayın adayı. GitHub’a gönderilmedi. Netlify kurulumu ve yayın yapılmadı.

## Kontroller
- TypeScript ve Vite derlemesi başarılı. 99 birim testi geçti. 3B sahne dosyası 917 kB (gzip 249 kB). Düşük hızlı bağlantıda ilk yükleme gecikebilir.
- 27 makale, 40 yerel hedef, üç site dili ve beş fabrika görünümü geçti. Site haritasındaki 31 sayfada açıklama, canonical, Open Graph başlık ve görsel etiketleri bulundu. Arama motoru indekslemesi sınanmadı.
- Edge üzerinde Galaxy S9+, Pixel 7 ve iPhone 13 Mini ekran profilleri, dokunma, geri bildirim ve dil testleri geçti. Fiziksel telefon ve Safari testi yapılmadı.
- Müzik masaüstünde otomatik, mobil profilde ilk dokunuşta başladı. Başlangıç seviyesi %5. Tarayıcı politikası otomatik oynatmayı engelleyebilir.
- Kur işlevi Frankfurter’dan yedi oran aldı. 27 Aralık yerel testinde EUR ve GBP tarihleri 28 Aralık, diğer beş tarih 27 Aralık geldi. Mevcut doğrulayıcı bir güne kadar ileri tarih kabul ediyor. Bunlar sağlayıcının referans verileri. Ekonomik senaryolar örnektir, yatırım tavsiyesi değildir.
- Puan ve yorum için sahte göndericiyle 7 kontrol geçti. Eksik, geçersiz ve eski kur yanıtları için ayrı kontroller yapıldı. Gerçek e-posta gönderilmedi.
- Web çıktısında SMTP ayarları, özel anahtar başlığı, Windows parola dosyası ve kullanıcı dizini izleri tarandı. Kullanılmayan JPEG yayın dizininden çıkarıldı. Üç ana sayfaya gizlilik açıklaması eklendi. Güvenlik ve hukuki uyumluluk denetimi yerine geçmez.
- Güncel kanıtlar reports/rc-*.txt, reports/unit.txt ve reports/merged-build.txt içinde.

## Yerel kullanım ve onay sonrası yayın
1. Temiz klasörde Node 24 ile npm ci, npm run build:site, node integration/functions-check.mjs ve npm run preview:site çalıştırın. Mevcut test Windows Node 26 üzerinde kurulu bağımlılıklarla yapıldı. Yerel Windows e-posta kurulumu Netlify’a taşınmaz.
2. Yayın öncesi mevcut Netlify dağıtım kimliğini ve alan adı ayarlarını kaydedin. Otomatik yayın bağlıysa GitHub güncellemesi de yayın başlatabilir. Önce proje sahibinden son onayı alın.
3. Proje kökünde netlify.toml kullanın. Sadece web klasörü statik olarak sunulur. ZIP dosyasını doğrudan statik site olarak yüklemek API işlevlerini kurmaz. Ana alan adı ahmetgonen.com olmalı. www adresini ana adrese yönlendirin.
4. Netlify üretim ortamında yalnızca Functions kapsamına IND55_MAIL_USER (alıcı ve gönderen Gmail hesabı) ve IND55_MAIL_PASSWORD (uygulama parolası) ekleyin. Parolayı kaynak koda, VITE değişkenine ya da sohbete koymayın. Yapılandırma eksikse geri bildirim 503 döner. Sunucu geçici dosya veya yeniden deneme kuyruğu tutmaz. SMTP kabulü gelen kutusuna teslim garantisi vermez.
5. Yayın sonrasında /api/industry-rates yanıtını, /api/feedback üzerinden izinli deneme mesajının teslimini, hız sınırlarını, alan adı yönlendirmelerini, müziği ve telefon görünümünü kontrol edin. Netlify ortamı, SMTP bağlantısı ve gönderim henüz doğrulanmadı.
6. Sorun varsa Netlify’da önceki başarılı dağıtımı yeniden etkinleştirin. Gerekirse GitHub V6 kaynak yedeğini ayrı bir dalda geri yükleyin. Kaynak referansı fcfaebc587934344b19c97d3503f87906f1eaf9c. Canlı sayfa kopyası ve GitHub kaynak arşivi Netlify hesap ayarlarını, sırları ya da dağıtım geçmişini içermez.

## Teknik başvurular
- https://docs.netlify.com/build/functions/api/
- https://docs.netlify.com/build/functions/environment-variables/
- https://docs.netlify.com/manage/security/secure-access-to-sites/rate-limiting/
- https://api.frankfurter.dev/v2/rates?base=USD&quotes=TRY,EUR,CNY,INR,AED,GBP,MAD
