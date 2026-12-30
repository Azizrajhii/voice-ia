import type { Lang } from "@/lib/api";
import { stripMarkdown } from "@/lib/markdown";

export const LOCALES: Record<Lang, string> = {
  derja: "ar-TN",
  french: "fr-FR",
  english: "en-US",
};

function pickVoice(locale: string): SpeechSynthesisVoice | undefined {
  const voices = window.speechSynthesis.getVoices();
  const base = locale.split("-")[0] ?? locale;
  // Tunisian voices are rare — fall back to any Arabic (or French) voice the OS has.
  return (
    voices.find((v) => v.lang === locale) ??
    voices.find((v) => v.lang.startsWith(base)) ??
    undefined
  );
}

/**
 * Speak a reply aloud. Arabizi Derja ("chnowa ahwelek") reads better with a French voice
 * than an Arabic one, so Latin-script Derja is voiced in French.
 */
export function speak(
  text: string,
  lang: Lang,
  options: { rate?: number; onStart?: () => void; onBoundary?: () => void; onEnd?: () => void },
) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    options.onEnd?.();
    return;
  }
  const plain = stripMarkdown(text);
  const hasArabicScript = /[؀-ۿ]/.test(plain);
  const locale = lang === "derja" && !hasArabicScript ? LOCALES.french : LOCALES[lang];

  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(plain);
  utter.lang = locale;
  utter.rate = options.rate ?? 1;
  const voice = pickVoice(locale);
  if (voice) utter.voice = voice;
  utter.onstart = () => options.onStart?.();
  utter.onboundary = () => options.onBoundary?.();
  utter.onend = () => options.onEnd?.();
  utter.onerror = () => options.onEnd?.();
  window.speechSynthesis.speak(utter);
}

export function stopSpeaking() {
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
}
