import { TextToSpeech } from "@capacitor-community/text-to-speech";
import { LANGUAGES, type LanguageCode } from "../i18n/languages";

const CHEERS = [
  ["well-done", "Well done, matey!"],
  ["thats-it", "Aye, that’s it!"],
  ["brilliant", "Brilliant, shipmate!"],
  ["ye-did-it", "Ye did it!"],
];

const TRY_AGAIN = [
  ["try-again", "Try again, matey!"],
  ["another-go", "Have another go!"],
  ["nearly", "Nearly there, shipmate!"],
];

let clip: HTMLAudioElement | undefined;
let request = 0;

export function stopSpeech(): void {
  request++;
  clip?.pause();
  clip = undefined;
  void TextToSpeech.stop().catch(() => {});
}

async function play(text: string, lang: LanguageCode, recording?: string): Promise<void> {
  stopSpeech();
  const id = request;
  if (recording) {
    try {
      clip = new Audio(`assets/voice/${recording}.wav`);
      await clip.play();
      return;
    } catch {
      if (id !== request) return;
    }
  }
  await TextToSpeech.speak({
    text, lang: LANGUAGES[lang].speechLocale, rate: 0.85, pitch: 0.8,
  }).catch(() => {});
}

export function speak(text: string, lang: LanguageCode): void {
  void play(text, lang, lang === "en" ? text.toLowerCase() : undefined);
}

function feedback(lines: string[][]): void {
  const [recording, text] = lines[Math.floor(Math.random() * lines.length)];
  void play(text, "en", recording);
}

export function speakCheer(): void {
  feedback(CHEERS);
}

export function speakTryAgain(): void {
  feedback(TRY_AGAIN);
}
