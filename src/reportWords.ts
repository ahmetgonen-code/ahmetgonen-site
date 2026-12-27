import { languages, type Language } from "./messages";
const labels = {
  title:
    "Raporlama ve kaydetme|Reports and files|报告和文件|Berichte und Dateien|Rapports et fichiers|Informes y archivos|التقارير والملفات|レポートとファイル",
  scenario:
    "Senaryo adı|Scenario name|场景名称|Szenarioname|Nom du scénario|Nombre del escenario|اسم السيناريو|シナリオ名",
  person:
    "Ad soyad|Full name|姓名|Name|Nom complet|Nombre completo|الاسم الكامل|氏名",
  company: "Şirket|Company|公司|Unternehmen|Entreprise|Empresa|الشركة|会社名",
  print: "Yazdır|Print|打印|Drucken|Imprimer|Imprimir|طباعة|印刷",
  save: "Cihaza kaydet|Save to device|保存到设备|Auf Gerät speichern|Enregistrer sur cet appareil|Guardar en el dispositivo|حفظ على الجهاز|端末に保存",
  open: "Dosyadan aç|Open from file|从文件打开|Aus Datei öffnen|Ouvrir un fichier|Abrir archivo|فتح من ملف|ファイルから開く",
  image:
    "Fabrika görselini indir|Download factory image|下载工厂图片|Werksbild herunterladen|Télécharger l’image de l’usine|Descargar imagen de fábrica|تحميل صورة المصنع|工場画像を保存",
  error:
    "Dosya işlemi tamamlanamadı.|File operation failed.|文件操作失败。|Dateivorgang fehlgeschlagen.|Opération impossible.|Error de archivo.|تعذر إتمام العملية.|ファイル操作に失敗しました。",
  replace:
    "Açık senaryonun yerine dosya yüklensin mi? Kaydedilmemiş değişiklikler kaybolur.|Replace the current scenario? Unsaved changes will be lost.|替换当前场景？未保存的更改将丢失。|Aktuelles Szenario ersetzen? Ungespeicherte Änderungen gehen verloren.|Remplacer ce scénario ? Les modifications non enregistrées seront perdues.|¿Reemplazar el escenario? Se perderán los cambios sin guardar.|استبدال السيناريو؟ ستفقد التغييرات غير المحفوظة.|現在のシナリオを置き換えますか？未保存の変更は失われます。",
  sources:
    "Referanslar|References|参考资料|Quellen|Références|Referencias|المراجع|参考資料",
  local:
    "Dosyalar cihazınızda oluşturulur. Girdiğiniz kişisel bilgiler dosyalara eklenir.|Files are created locally and include the personal details you enter.|文件在本地生成，包含您填写的个人信息。|Dateien werden lokal mit Ihren Angaben erstellt.|Les fichiers sont créés localement avec vos coordonnées.|Los archivos se crean localmente con sus datos.|تُنشأ الملفات محليًا وتشمل بياناتك المدخلة.|ファイルは端末内で作成され、入力した個人情報を含みます。",
  noImage:
    "3D görüntü alınamadı|3D image unavailable|无法获取三维图像|3D-Bild fehlt|Image 3D indisponible|Imagen 3D no disponible|الصورة غير متاحة|3D画像なし",
  total:
    "Dönem toplamı|Period total|期间合计|Zeitraumsumme|Total de la période|Total del período|إجمالي الفترة|期間合計",
};
export function reportWords(lang: Language) {
  const i = Object.keys(languages).indexOf(lang);
  return Object.fromEntries(
    Object.entries(labels).map(([k, v]) => [k, v.split("|")[i]]),
  ) as Record<keyof typeof labels, string>;
}
