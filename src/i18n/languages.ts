export type LanguageCode = "en" | "es" | "fr";

export interface Language {
  code: LanguageCode;
  label: string;
  flag: string;
  speechLocale: string;
}

export const LANGUAGES: Record<LanguageCode, Language> = {
  en: { code: "en", label: "English", flag: "🇬🇧", speechLocale: "en-GB" },
  es: { code: "es", label: "Español", flag: "🇪🇸", speechLocale: "es-ES" },
  fr: { code: "fr", label: "Français", flag: "🇫🇷", speechLocale: "fr-FR" },
};

export const LANGUAGE_ORDER: LanguageCode[] = ["en", "es", "fr"];

export const UI_STRINGS = {
  title: "ARTHUR'S VOYAGE",
  subtitle: "Learn to Spell!",
  start: "START",
  chooseLanguage: "CHOOSE A LANGUAGE",
  chooseLevel: "CHOOSE YOUR VOYAGE",
  spellTheWord: "SPELL THE WORD!",
  correct: "WELL DONE!",
  tryAgain: "TRY AGAIN, MATEY!",
  levelComplete: "VOYAGE COMPLETE!",
  next: "NEXT",
  back: "BACK",
  playAgain: "PLAY AGAIN",
} as const;
