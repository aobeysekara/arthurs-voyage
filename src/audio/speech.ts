import { TextToSpeech } from "@capacitor-community/text-to-speech";
import { LANGUAGES, type LanguageCode } from "../i18n/languages";

export function speak(text: string, lang: LanguageCode): void {
  const locale = LANGUAGES[lang].speechLocale;
  void (async () => {
    try {
      await TextToSpeech.stop();
      await TextToSpeech.speak({ text, lang: locale, rate: 0.9, pitch: 1.05 });
    } catch {
      // Speech is best-effort: interruptions and missing voices are non-fatal.
    }
  })();
}
