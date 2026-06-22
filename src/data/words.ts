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
    { id: "box", emoji: "📦", en: "box", es: "caja", fr: "boîte" },
    { id: "bee", emoji: "🐝", en: "bee", es: "abeja", fr: "abeille" },
    { id: "fox", emoji: "🦊", en: "fox", es: "zorro", fr: "renard" },
    { id: "owl", emoji: "🦉", en: "owl", es: "búho", fr: "hibou" },
    { id: "ant", emoji: "🐜", en: "ant", es: "hormiga", fr: "fourmi" },
    { id: "leaf", emoji: "🍃", en: "leaf", es: "hoja", fr: "feuille" },
    { id: "milk", emoji: "🥛", en: "milk", es: "leche", fr: "lait" },
    { id: "cake", emoji: "🍰", en: "cake", es: "pastel", fr: "gâteau" },
    { id: "gift", emoji: "🎁", en: "gift", es: "regalo", fr: "cadeau" },
    { id: "drum", emoji: "🥁", en: "drum", es: "tambor", fr: "tambour" },
    { id: "bell", emoji: "🔔", en: "bell", es: "campana", fr: "cloche" },
    { id: "frog", emoji: "🐸", en: "frog", es: "rana", fr: "grenouille" },
    { id: "hand", emoji: "✋", en: "hand", es: "mano", fr: "main" },
    { id: "shell", emoji: "🐚", en: "shell", es: "concha", fr: "coquille" },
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
    { id: "snake", emoji: "🐍", en: "snake", es: "serpiente", fr: "serpent" },
    { id: "tiger", emoji: "🐯", en: "tiger", es: "tigre", fr: "tigre" },
    { id: "horse", emoji: "🐴", en: "horse", es: "caballo", fr: "cheval" },
    { id: "mouse", emoji: "🐭", en: "mouse", es: "ratón", fr: "souris" },
    { id: "apple", emoji: "🍎", en: "apple", es: "manzana", fr: "pomme" },
    { id: "bread", emoji: "🍞", en: "bread", es: "pan", fr: "pain" },
    { id: "cloud", emoji: "☁️", en: "cloud", es: "nube", fr: "nuage" },
    { id: "house", emoji: "🏠", en: "house", es: "casa", fr: "maison" },
    { id: "flower", emoji: "🌸", en: "flower", es: "flor", fr: "fleur" },
    { id: "castle", emoji: "🏰", en: "castle", es: "castillo", fr: "château" },
    { id: "rocket", emoji: "🚀", en: "rocket", es: "cohete", fr: "fusée" },
    { id: "guitar", emoji: "🎸", en: "guitar", es: "guitarra", fr: "guitare" },
    { id: "monkey", emoji: "🐒", en: "monkey", es: "mono", fr: "singe" },
    { id: "rabbit", emoji: "🐰", en: "rabbit", es: "conejo", fr: "lapin" },
    { id: "cherry", emoji: "🍒", en: "cherry", es: "cereza", fr: "cerise" },
    { id: "lemon", emoji: "🍋", en: "lemon", es: "limón", fr: "citron" },
    { id: "spider", emoji: "🕷️", en: "spider", es: "araña", fr: "araignée" },
    { id: "ghost", emoji: "👻", en: "ghost", es: "fantasma", fr: "fantôme" },
    { id: "pencil", emoji: "✏️", en: "pencil", es: "lápiz", fr: "crayon" },
    { id: "bridge", emoji: "🌉", en: "bridge", es: "puente", fr: "pont" },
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
    { id: "dolphin", emoji: "🐬", en: "dolphin", es: "delfín", fr: "dauphin" },
    { id: "octopus", emoji: "🐙", en: "octopus", es: "pulpo", fr: "poulpe" },
    { id: "elephant", emoji: "🐘", en: "elephant", es: "elefante", fr: "éléphant" },
    { id: "dinosaur", emoji: "🦕", en: "dinosaur", es: "dinosaurio", fr: "dinosaure" },
    { id: "butterfly", emoji: "🦋", en: "butterfly", es: "mariposa", fr: "papillon" },
    { id: "crocodile", emoji: "🐊", en: "crocodile", es: "cocodrilo", fr: "crocodile" },
    { id: "mountain", emoji: "⛰️", en: "mountain", es: "montaña", fr: "montagne" },
    { id: "volcano", emoji: "🌋", en: "volcano", es: "volcán", fr: "volcan" },
    { id: "penguin", emoji: "🐧", en: "penguin", es: "pingüino", fr: "pingouin" },
    { id: "kangaroo", emoji: "🦘", en: "kangaroo", es: "canguro", fr: "kangourou" },
    { id: "umbrella", emoji: "☂️", en: "umbrella", es: "paraguas", fr: "parapluie" },
    { id: "giraffe", emoji: "🦒", en: "giraffe", es: "jirafa", fr: "girafe" },
    { id: "diamond", emoji: "💎", en: "diamond", es: "diamante", fr: "diamant" },
    { id: "pumpkin", emoji: "🎃", en: "pumpkin", es: "calabaza", fr: "citrouille" },
    { id: "strawberry", emoji: "🍓", en: "strawberry", es: "fresa", fr: "fraise" },
    { id: "pineapple", emoji: "🍍", en: "pineapple", es: "piña", fr: "ananas" },
    { id: "helicopter", emoji: "🚁", en: "helicopter", es: "helicóptero", fr: "hélicoptère" },
    { id: "computer", emoji: "💻", en: "computer", es: "computadora", fr: "ordinateur" },
  ],
};

export function wordFor(item: WordItem, lang: LanguageCode): string {
  return item[lang];
}
