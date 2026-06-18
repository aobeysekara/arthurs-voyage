export const GAME_WIDTH = 960;
export const GAME_HEIGHT = 640;

export const FONT_FAMILY = '"Press Start 2P", monospace';

export const PALETTE = {
  skyTop: 0x1b3b6f,
  skyBottom: 0x3a6ea5,
  seaTop: 0x0f4c75,
  seaBottom: 0x0b1d3a,
  sun: 0xffd23f,
  wood: 0x8a5a2b,
  woodDark: 0x5c3a1a,
  woodLight: 0xc18a4e,
  plank: 0xd9a566,
  gold: 0xffd23f,
  goldDark: 0xc79100,
  red: 0xd7263d,
  cream: 0xf6e7c1,
  white: 0xffffff,
  black: 0x1a1208,
  parchment: 0xe9d8a6,
  highlight: 0x4ee04e,
} as const;

export const COLOURS_CSS = {
  cream: "#f6e7c1",
  gold: "#ffd23f",
  red: "#d7263d",
  parchment: "#e9d8a6",
  black: "#1a1208",
  white: "#ffffff",
  highlight: "#4ee04e",
} as const;

export const WORDS_PER_LEVEL = 5;
export const MAX_HINTS_PER_LEVEL = 3;

export const TEXTURES = {
  arthur: "arthur",
  arthurCheer: "arthur-cheer",
  tile: "tile",
  slot: "slot",
  chest: "chest",
  chestOpen: "chest-open",
  star: "star",
  coin: "coin",
  speaker: "speaker",
  telescope: "telescope",
  woodButton: "wood-button",
  ship: "ship",
  cloud: "cloud",
  gull: "gull",
  island: "island",
  parrot: "parrot",
} as const;

export const SCENES = {
  boot: "BootScene",
  title: "TitleScene",
  language: "LanguageSelectScene",
  level: "LevelSelectScene",
  game: "GameScene",
  reward: "RewardScene",
} as const;
