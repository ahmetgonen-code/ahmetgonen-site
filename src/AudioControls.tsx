import { useState, useEffect } from "react";
import { words } from "./words";
import { sectorWords } from "./sectorWords";
import type { Texture } from "./soundDesign";
import { useSyncExternalStore } from "react";
import { Volume2, VolumeX, RotateCcw, AudioLines } from "lucide-react";
import { audio } from "./audio";
import { defaults } from "./soundPlan";
import { messages, type Language } from "./messages";
const rows = {
  sample:
    "Sentezlenmiş ses örnekleri|Synthesized sound previews|合成声音预览|Synthetische Hörproben|Extraits de synthèse|Muestras sintéticas|عينات صوت اصطناعية|合成音の試聴",
  weld: "Robotik kaynak|Robotic welding|机器人焊接|Roboterschweißen|Soudage robotisé|Soldadura robotizada|لحام آلي|ロボット溶接",
  sound: "Ses|Sound|声音|Ton|Son|Sonido|الصوت|サウンド",
  master:
    "Ana ses|Master|主音量|Gesamtlautstärke|Volume général|Volumen general|الصوت الرئيسي|全体音量",
  ui: "Arayüz|Interface|界面|Oberfläche|Interface|Interfaz|الواجهة|操作音",
  ambient:
    "Fabrika ortamı|Factory ambience|工厂环境|Werksumgebung|Ambiance industrielle|Ambiente industrial|بيئة المصنع|工場環境音",
  machine: "Makineler|Machines|机器|Maschinen|Machines|Máquinas|الآلات|機械",
  construction:
    "İnşaat ve kurulum|Construction and installation|施工与安装|Bau und Montage|Construction et installation|Construcción e instalación|البناء والتركيب|建設と設置",
  alerts:
    "Bildirim ve uyarılar|Notifications and alerts|通知与警报|Hinweise und Warnungen|Notifications et alertes|Avisos y alertas|الإشعارات والتنبيهات|通知と警告",
  test: "Ses testi|Test sound|测试声音|Ton testen|Tester le son|Probar sonido|اختبار الصوت|音声テスト",
  reset:
    "Varsayılanlara dön|Restore defaults|恢复默认|Zurücksetzen|Réinitialiser|Restablecer|استعادة الإعدادات|初期設定に戻す",
  failed:
    "Ses başlatılamadı|Audio unavailable|音频不可用|Ton nicht verfügbar|Audio indisponible|Audio no disponible|الصوت غير متاح|音声を利用できません",
  run: "Üretim sesi|Production sound|生产声音|Produktionsgeräusche|Son de production|Sonido de producción|صوت الإنتاج|生産音",
};
export function audioWords(lang: Language) {
  const i = ["tr", "en", "zh", "de", "fr", "es", "ar", "ja"].indexOf(lang);
  return Object.fromEntries(
    Object.entries(rows).map(([k, v]) => [k, v.split("|")[i]]),
  ) as Record<keyof typeof rows, string>;
}
function useAudio() {
  return useSyncExternalStore(audio.subscribe, audio.snapshot);
}
export function Speaker({ lang }: { lang: Language }) {
  const { prefs, failed } = useAudio(),
    w = audioWords(lang);
  return (
    <button
      type="button"
      data-sound-control=""
      className="speaker"
      title={failed ? w.failed : w.sound}
      disabled={failed && typeof AudioContext === "undefined"}
      aria-label={w.sound}
      aria-pressed={prefs.enabled && !failed}
      onClick={() => {
        audio.set({ enabled: !prefs.enabled || failed });
        if (audio.snapshot().prefs.enabled) audio.play("click");
      }}
    >
      {prefs.enabled && !failed ? <Volume2 /> : <VolumeX />}
    </button>
  );
}
export function Mixer({ lang }: { lang: Language }) {
  const { prefs, failed, storage } = useAudio(),
    w = audioWords(lang);
  const [sample, choose] = useState<Texture>("furnace");
  const labels = { ...words(lang), ...sectorWords(lang) };
  const samples = {
    furnace: labels.furnace,
    press: labels.press,
    fill: labels.filler,
    place: labels.placer,
    mould: labels.injection,
    spindle: "CNC",
    weld: w.weld,
  };
  useEffect(() => () => audio.stopPreview(), []);
  return (
    <section className="mixer" data-sound-control="">
      <div className="row">
        <h3>{w.sound}</h3>
        <Speaker lang={lang} />
      </div>
      {(
        [
          "master",
          "ui",
          "ambient",
          "machine",
          "construction",
          "alerts",
        ] as const
      ).map((k) => (
        <label key={k}>
          {w[k]}
          <input
            type="range"
            name={"audio-" + k}
            min="0"
            max="100"
            value={prefs[k]}
            onChange={(e) => audio.set({ [k]: +e.target.value })}
          />
          <output>{prefs[k].toLocaleString(lang)}%</output>
        </label>
      ))}
      <div className="actions">
        <button
          type="button"
          disabled={!prefs.enabled || !prefs.master || !prefs.alerts || failed}
          onClick={() => audio.play("test")}
        >
          <AudioLines />
          {w.test}
        </button>
        <button type="button" onClick={() => audio.set(defaults)}>
          <RotateCcw />
          {w.reset}
        </button>
      </div>
      <div className="preview">
        <label>
          {w.sample}
          <select
            value={sample}
            onChange={(e) => {
              audio.stopPreview();
              choose(e.target.value as Texture);
            }}
          >
            {Object.entries(samples).map(([k, name]) => (
              <option key={k} value={k}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <button
          type="button"
          disabled={!prefs.enabled || !prefs.machine || !prefs.master || failed}
          onClick={() => audio.preview(sample)}
        >
          <Volume2 />
          {w.machine} · 4 s
        </button>
      </div>
      {failed && <p role="status">{w.failed}</p>}
      {storage && <p role="alert">{messages[lang].storage}</p>}
    </section>
  );
}
