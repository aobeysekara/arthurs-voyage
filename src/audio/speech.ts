import { LANGUAGES, type LanguageCode } from "../i18n/languages";

let cachedVoices: SpeechSynthesisVoice[] = [];

function refreshVoices(): void {
  if (typeof window === "undefined" || !window.speechSynthesis) return;
  cachedVoices = window.speechSynthesis.getVoices();
}

export function initSpeech(): void {
  if (typeof window === "undefined" || !window.speechSynthesis) return;
  refreshVoices();
  window.speechSynthesis.addEventListener("voiceschanged", refreshVoices);
}

function pickVoice(locale: string): SpeechSynthesisVoice | undefined {
  const lower = locale.toLowerCase();
  const prefix = lower.split("-")[0];
  return (
    cachedVoices.find((v) => v.lang.toLowerCase() === lower) ??
    cachedVoices.find((v) => v.lang.toLowerCase().startsWith(prefix))
  );
}

export function isSpeechAvailable(): boolean {
  return typeof window !== "undefined" && !!window.speechSynthesis;
}

export function speak(text: string, lang: LanguageCode): void {
  if (!isSpeechAvailable()) return;
  const locale = LANGUAGES[lang].speechLocale;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = locale;
  utterance.rate = 0.8;
  utterance.pitch = 1.05;
  const voice = pickVoice(locale);
  if (voice) utterance.voice = voice;
  window.speechSynthesis.speak(utterance);
}

export function stopSpeaking(): void {
  if (!isSpeechAvailable()) return;
  window.speechSynthesis.cancel();
}
