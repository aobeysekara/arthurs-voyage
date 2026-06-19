import { TextToSpeech } from "@capacitor-community/text-to-speech";
import { LANGUAGES, type LanguageCode } from "../i18n/languages";

interface SpeakOptions {
  pitch?: number;
  rate?: number;
}

function utter(text: string, locale: string, pitch: number, rate: number): void {
  void (async () => {
    try {
      await TextToSpeech.stop();
      await TextToSpeech.speak({ text, lang: locale, rate, pitch });
    } catch {
      // Speech is best-effort: interruptions and missing voices are non-fatal.
    }
  })();
}

export function speak(text: string, lang: LanguageCode, opts: SpeakOptions = {}): void {
  // A deeper, slightly slower delivery for a salty pirate flavour, while staying clear.
  utter(text, LANGUAGES[lang].speechLocale, opts.pitch ?? 0.8, opts.rate ?? 0.85);
}

const CHEERS = [
  "Arr! Well done, matey!",
  "Yo ho! Ye spelled it right!",
  "Shiver me timbers, ye did it!",
  "Aye, a fine bit o' spellin'!",
];

const TRY_AGAIN = [
  "Arr, try again, matey!",
  "Blimey, give it another go!",
  "Avast! Have another try!",
];

function pick(list: string[]): string {
  return list[Math.floor(Math.random() * list.length)];
}

// Gruff English pirate voice (deepest pitch the engines allow) for cheers and nudges.
function speakPirate(phrase: string): void {
  utter(phrase, "en-GB", 0.5, 0.8);
}

export function speakCheer(): void {
  speakPirate(pick(CHEERS));
}

export function speakTryAgain(): void {
  speakPirate(pick(TRY_AGAIN));
}
