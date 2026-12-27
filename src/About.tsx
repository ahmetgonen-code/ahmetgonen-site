import { useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { messages, type Language } from "./messages";

// Project brief V0.2, section 3. Replace the summary with the approved full text when supplied.
const content = {
  tr: {
    intro:
      "INDUSTRY 5.5, fabrika yatırımlarını planlamanıza ve üretim kararlarının finansal sonuçlarını karşılaştırmanıza yardımcı olan bir simülasyondur.",
    more: "Yazının devamını oku",
    less: "Daha az göster",
    vision:
      "İnsan zekâsı, yapay zekâ, robotik otomasyon, ekonomik verimlilik ve sürdürülebilir üretim temel vizyonumuzdur.",
  },
  en: {
    intro:
      "INDUSTRY 5.5 is a simulation that helps you plan factory investments and compare the financial impact of production decisions.",
    more: "Read more",
    less: "Show less",
    vision:
      "Our vision brings together human intelligence, artificial intelligence, robotic automation, economic efficiency and sustainable production.",
  },
  zh: {
    intro:
      "INDUSTRY 5.5 是一个模拟平台，帮助您规划工厂投资，比较不同生产决策对财务表现的影响。",
    more: "阅读全文",
    less: "收起",
    vision:
      "我们的愿景是将人类智慧、人工智能和机器人自动化相结合，提高经济效益，推动可持续生产。",
  },
};
export function About({ lang, notice }: { lang: Language; notice: ReactNode }) {
  const [open, setOpen] = useState(false);
  const t = messages[lang];
  const articleLang = lang === "tr" || lang === "zh" ? lang : "en";
  const article = (
    <a
      className="vision-article"
      href={"/articles/industry-5-5-vizyonu-" + articleLang + ".html"}
    >
      {
        {
          tr: "Vizyon makalesini oku",
          en: "Read the vision article",
          zh: "阅读愿景文章",
        }[articleLang]
      }{" "}
      ↗
    </a>
  );
  if (lang !== "tr" && lang !== "en" && lang !== "zh")
    return (
      <>
        <h3>{t.title} · V2</h3>
        <p>{t.slogan}</p>
        {article}
        {notice}
      </>
    );
  const c = content[lang];
  return (
    <div className="about-copy">
      <p>{c.intro}</p>
      <div id="about-vision" aria-hidden={!open} className="about-reveal">
        <div>
          <p>{c.vision}</p>
          {notice}
        </div>
      </div>
      <button
        type="button"
        aria-controls="about-vision"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        {open ? c.less : c.more}
        <ChevronDown size={18} aria-hidden="true" />
      </button>
      {article}
    </div>
  );
}
