import { useState, useRef, useEffect } from "react";
import { Star, Send, CheckCircle, ChevronDown } from "lucide-react";
import type { Language } from "./messages";

const copy: Record<Language, [string, string, string, string, string, string]> =
  {
    tr: [
      "Uygulamayı nasıl buldunuz?",
      "Deneyiminizi geliştirmek için neyi değiştirebiliriz? (İsteğe bağlı)",
      "Görüşümü gönder",
      "Puanınız ve yorumunuz kaydedilir ve proje sahibine e-postayla iletilir. Kişisel bilgi paylaşmayın.",
      "Teşekkürler, görüşünüz kaydedildi.",
      "Kaydedilemedi. Lütfen tekrar deneyin.",
    ],
    en: [
      "How was your experience?",
      "What could we improve? (Optional)",
      "Send feedback",
      "Your rating and comment are saved and emailed to the project owner. Do not include personal data.",
      "Thank you. Your feedback was saved.",
      "Could not save. Please try again.",
    ],
    zh: [
      "您觉得这款应用怎么样？",
      "我们可以如何改进？（选填）",
      "提交反馈",
      "评分和评论将被保存并通过电子邮件发送给项目负责人。请勿填写个人信息。",
      "谢谢，您的反馈已保存。",
      "保存失败，请重试。",
    ],
    de: [
      "Wie gefällt Ihnen die Anwendung?",
      "Was können wir verbessern? (Optional)",
      "Feedback senden",
      "Bewertung und Kommentar werden gespeichert und per E-Mail an die Projektleitung gesendet. Keine persönlichen Daten angeben.",
      "Vielen Dank. Ihr Feedback wurde gespeichert.",
      "Speichern fehlgeschlagen. Bitte erneut versuchen.",
    ],
    fr: [
      "Comment trouvez-vous l’application ?",
      "Que pouvons-nous améliorer ? (Facultatif)",
      "Envoyer mon avis",
      "Votre note et votre commentaire sont enregistrés et envoyés par e-mail au responsable du projet. Évitez les données personnelles.",
      "Merci, votre avis a été enregistré.",
      "Échec de l’enregistrement. Veuillez réessayer.",
    ],
    es: [
      "¿Qué te pareció la aplicación?",
      "¿Qué podríamos mejorar? (Opcional)",
      "Enviar opinión",
      "Tu puntuación y comentario se guardan y se envían por correo al responsable del proyecto. No incluyas datos personales.",
      "Gracias, se guardó tu opinión.",
      "No se pudo guardar. Inténtalo de nuevo.",
    ],
    ar: [
      "ما رأيك في التطبيق؟",
      "كيف نحسن تجربتك؟ (اختياري)",
      "إرسال الرأي",
      "يُحفظ تقييمك وتعليقك ويُرسلان بالبريد الإلكتروني إلى صاحب المشروع. لا تكتب معلومات شخصية.",
      "شكرًا، تم حفظ رأيك.",
      "تعذّر الحفظ. حاول مرة أخرى.",
    ],
    ja: [
      "使い心地はいかがでしたか？",
      "改善点をお聞かせください（任意）",
      "意見を送信",
      "評価とコメントは保存され、プロジェクト責任者にメールで送られます。個人情報は入力しないでください。",
      "ご意見を保存しました。ありがとうございます。",
      "保存できませんでした。もう一度お試しください。",
    ],
  };

const labels: Record<Language, string> = {
  tr: "Bizi değerlendir",
  en: "Rate us",
  zh: "给我们评分",
  de: "Bewerten Sie uns",
  fr: "Donnez votre avis",
  es: "Valóranos",
  ar: "قيّمنا",
  ja: "評価する",
};
export function Feedback({ lang }: { lang: Language }) {
  const [rating, rate] = useState(0),
    [comment, edit] = useState(""),
    [status, set] = useState<"ready" | "sending" | "sent" | "error">("ready");
  const [title, prompt, send, note, thanks, retry] = copy[lang];
  const [open, toggle] = useState(false);
  const panel = useRef<HTMLFormElement>(null);
  const showComment = rating > 0;
  useEffect(() => {
    if (open)
      panel.current?.scrollIntoView({
        block: "nearest",
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "instant"
          : "smooth",
      });
  }, [open, showComment]);
  const busy = status === "sending";
  return (
    <>
      <button
        className="rate-toggle"
        type="button"
        aria-controls="rating-panel"
        aria-expanded={open}
        onClick={() => toggle(!open)}
      >
        <Star fill="currentColor" aria-hidden="true" />
        {labels[lang]}
        <ChevronDown aria-hidden="true" />
      </button>
      <form
        ref={panel}
        hidden={!open}
        id="rating-panel"
        className="feedback"
        onSubmit={async (e) => {
          e.preventDefault();
          if (!rating || busy || status === "sent") return;
          set("sending");
          try {
            const response = await fetch("/api/feedback", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ rating, comment: comment.trim() }),
              signal: AbortSignal.timeout(10000),
            });
            if (!response.ok || (await response.json()).saved !== true)
              throw Error();
            edit("");
            set("sent");
          } catch {
            set("error");
          }
        }}
      >
        {status === "sent" ? (
          <div role="status">
            <CheckCircle />
            {thanks}
          </div>
        ) : (
          <>
            <fieldset disabled={busy}>
              <legend>{title}</legend>
              <div className="rating">
                {[1, 2, 3, 4, 5].map((n) => (
                  <label key={n}>
                    <input
                      type="radio"
                      name="rating"
                      value={n}
                      checked={rating === n}
                      aria-label={n + " / 5"}
                      onChange={() => rate(n)}
                    />
                    <Star
                      aria-hidden="true"
                      fill={n <= rating ? "currentColor" : "none"}
                      className={n <= rating ? "lit" : ""}
                    />
                  </label>
                ))}
              </div>
            </fieldset>
            {rating > 0 && (
              <div className="opinion">
                <label>
                  {prompt}
                  <textarea
                    disabled={busy}
                    rows={3}
                    maxLength={1000}
                    value={comment}
                    onChange={(e) => edit(e.target.value)}
                  />
                </label>
                <p>{note}</p>
                <button className="primary" disabled={busy} type="submit">
                  <Send />
                  {busy ? "…" : send}
                </button>
                {status === "error" && <p role="alert">{retry}</p>}
              </div>
            )}
          </>
        )}
      </form>
    </>
  );
}
