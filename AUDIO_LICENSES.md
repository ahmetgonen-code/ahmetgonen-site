# INDUSTRY 5.5 · V0.2 D · Ses kaynakları

## Kaynak ve kullanım

Bu sürümdeki seslerin tamamı bu proje için yazılmış prosedürel efektlerdir. src/soundDesign.ts mono PCM örneklerini 22.050 Hz hızında tarayıcının belleğinde üretir. Girdiler sinüs bileşenleri, belirlenimci gürültü, filtreler, darbe zarfları ve frekans değişimleridir. Müzik, vokal, mikrofon girişi, gerçek makine veya insan kaydı, haricî ses paketi ve uzaktan ses isteği bulunmaz.

| Grup | Kaynak | Lisans durumu |
|---|---|---|
| Arayüz, durum, onay, hata ve test | soundDesign.ts · effects | Proje içinde üretilmiştir. Üçüncü taraf örnek lisansı yoktur. |
| Arazi, inşaat, personel, kurulum, enerji, robot ve YZ | soundDesign.ts · effects | Proje içinde üretilmiş işitsel temsiller. Gerçek ekskavatör, şantiye veya konuşma kaydı yoktur. |
| Fırın, havalandırma, pnömatik, taşıma, cam, pres ve soğutma | soundDesign.ts · textures | Projeye özgü sentez. Haricî lisans veya abonelik gerektiren kayıt yoktur. |
| Servo, pompa, dolum, paketleme, test, kalıp, kaldırma ve kesim | soundDesign.ts · textures | Aynı yerel üretim yöntemi. Kaynak efekti yalnız önizlemede kullanılır. |

Web Audio API tarayıcı altyapısıdır. Konumlar mevcut Three.js kamera ve sahne verilerinden türetilir. Three.js ve React Three Fiber MIT lisanslıdır. Ses için yeni bağımlılık eklenmedi. Bu envanter kaynak koduna yeni bir dağıtım lisansı vermez.

## Kullanım sınırları

- Dört saniyelik döngüler önbellekte tutulur. Aynı tip ekipmanlar bir ses tamponunu paylaşır. Tekrarlanan ekipmanlar farklı başlangıç noktalarından çalar.
- 3D stereo dengesi kameranın sağ eksenine ve görüş merkezine, düzey ise uzaklık ve yakınlaştırmaya bağlıdır. Düz planda yatay konum kullanılır. Bu bir fiziksel oda, yansıma veya iş güvenliği gürültü ölçümü değildir.
- Cam fırını, tavlama, filtre, geri kazanım havalandırması, soğutma, kurutucu, reflow havalandırması ve personel alanı fanı kurulu olduklarında hazır bekleme durumunda da duyulabilir. Üretim makinelerinin çevrim sesleri ayrı açılır. Mevcut senaryoda bulunmayan bir kaynak robotu veya otomotiv CNC istasyonu varmış gibi çalıştırılmaz.
- Gerçek makine sesleri ve hareketlerin birebir zaman eşlemesi yoktur. Testte ölçülen dijital sinyal, fiziksel ses şiddeti veya gerçekçilik garantisi vermez.

## Aşama E kontrolü

Ses kaynakları, sentez tasarımı ve bağımlılıklar değiştirilmedi. Üretim miktarı sıfırken hat hareketi de sesle aynı koşulu izler. Ses kalitesi için dinleme ve iyileştirme görevi PROGRESS.md dosyasında açıktır.
