import type { LanguageCode } from "../i18n/languages";

export type Difficulty = "easy" | "medium" | "hard";

export interface WordItem {
  id: string;
  emoji: string;
  en: string;
  es: string;
  fr: string;
}

export interface Level {
  difficulty: Difficulty;
  title: string;
  subtitle: string;
  icon: string;
}

export const LEVELS: Record<Difficulty, Level> = {
  easy: { difficulty: "easy", title: "CABIN BOY", subtitle: "Ages 3-5", icon: "⚓" },
  medium: { difficulty: "medium", title: "FIRST MATE", subtitle: "Ages 6-8", icon: "🧭" },
  hard: { difficulty: "hard", title: "CAPTAIN", subtitle: "Ages 8-10", icon: "🦜" },
};

export const LEVEL_ORDER: Difficulty[] = ["easy", "medium", "hard"];

export const WORDS: Record<Difficulty, WordItem[]> = {
  easy: [
    { id: "sea", emoji: "🌊", en: "sea", es: "mar", fr: "mer" },
    { id: "cat", emoji: "🐱", en: "cat", es: "gato", fr: "chat" },
    { id: "dog", emoji: "🐶", en: "dog", es: "perro", fr: "chien" },
    { id: "map", emoji: "🗺️", en: "map", es: "mapa", fr: "carte" },
    { id: "sun", emoji: "☀️", en: "sun", es: "sol", fr: "soleil" },
    { id: "hat", emoji: "🎩", en: "hat", es: "gorro", fr: "chapeau" },
    { id: "fish", emoji: "🐟", en: "fish", es: "pez", fr: "poisson" },
    { id: "star", emoji: "⭐", en: "star", es: "estrella", fr: "étoile" },
    { id: "rum", emoji: "🥃", en: "rum", es: "ron", fr: "rhum" },
    { id: "key", emoji: "🔑", en: "key", es: "llave", fr: "clé" },
    { id: "moon", emoji: "🌙", en: "moon", es: "luna", fr: "lune" },
    { id: "rat", emoji: "🐀", en: "rat", es: "rata", fr: "rat" },
    { id: "egg", emoji: "🥚", en: "egg", es: "huevo", fr: "oeuf" },
    { id: "cow", emoji: "🐮", en: "cow", es: "vaca", fr: "vache" },
    { id: "pig", emoji: "🐷", en: "pig", es: "cerdo", fr: "cochon" },
    { id: "duck", emoji: "🦆", en: "duck", es: "pato", fr: "canard" },
    { id: "bear", emoji: "🐻", en: "bear", es: "oso", fr: "ours" },
    { id: "bird", emoji: "🐦", en: "bird", es: "pájaro", fr: "oiseau" },
    { id: "tree", emoji: "🌳", en: "tree", es: "árbol", fr: "arbre" },
    { id: "ball", emoji: "⚽", en: "ball", es: "pelota", fr: "balle" },
  ],
  medium: [
    { id: "ship", emoji: "🚢", en: "ship", es: "barco", fr: "navire" },
    { id: "parrot", emoji: "🦜", en: "parrot", es: "loro", fr: "perroquet" },
    { id: "sword", emoji: "⚔️", en: "sword", es: "espada", fr: "épée" },
    { id: "island", emoji: "🏝️", en: "island", es: "isla", fr: "île" },
    { id: "boat", emoji: "⛵", en: "boat", es: "bote", fr: "bateau" },
    { id: "whale", emoji: "🐳", en: "whale", es: "ballena", fr: "baleine" },
    { id: "shark", emoji: "🦈", en: "shark", es: "tiburón", fr: "requin" },
    { id: "crab", emoji: "🦀", en: "crab", es: "cangrejo", fr: "crabe" },
  ],
  hard: [
    { id: "treasure", emoji: "💰", en: "treasure", es: "tesoro", fr: "trésor" },
    { id: "telescope", emoji: "🔭", en: "telescope", es: "telescopio", fr: "télescope" },
    { id: "anchor", emoji: "⚓", en: "anchor", es: "ancla", fr: "ancre" },
    { id: "compass", emoji: "🧭", en: "compass", es: "brújula", fr: "boussole" },
    { id: "captain", emoji: "🧑", en: "captain", es: "capitán", fr: "capitaine" },
    { id: "pirate", emoji: "☠️", en: "pirate", es: "pirata", fr: "pirate" },
    { id: "skeleton", emoji: "💀", en: "skeleton", es: "esqueleto", fr: "squelette" },
    { id: "mermaid", emoji: "🧜", en: "mermaid", es: "sirena", fr: "sirène" },
  ],
};

export function wordFor(item: WordItem, lang: LanguageCode): string {
  return item[lang];
}
