export const GAME_WIDTH = 960;
export const GAME_HEIGHT = 640;

export const FONT_FAMILY = '"Press Start 2P", monospace';

// Muted, old-school retro palette (faded pirate / weathered map tones).
export const PALETTE = {
  skyTop: 0x3a4a63,
  skyBottom: 0x6a7486,
  seaTop: 0x356b6b,
  seaBottom: 0x1d3538,
  sun: 0xcdb783,
  wood: 0x6f4f2f,
  woodDark: 0x46301c,
  woodLight: 0x8f6a3f,
  plank: 0xb08a55,
  gold: 0xc8a24a,
  goldDark: 0x8a6c2c,
  red: 0xa8483a,
  cream: 0xe0d2aa,
  white: 0xece2cb,
  black: 0x20180f,
  parchment: 0xd8c79c,
  highlight: 0x7a9a52,
} as const;

export const COLOURS_CSS = {
  cream: "#e0d2aa",
  gold: "#c8a24a",
  red: "#a8483a",
  parchment: "#d8c79c",
  black: "#20180f",
  white: "#ece2cb",
  highlight: "#7a9a52",
} as const;

export const WORDS_PER_LEVEL = 8;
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
  fish: "fish",
  barrel: "barrel",
  flag: "flag",
  fighterA: "fighter-a",
  fighterB: "fighter-b",
  shark: "shark",
  glow: "glow",
  porthole: "porthole",
  foam: "foam",
  iconBack: "icon-back",
  iconSpeaker: "icon-speaker",
  iconMute: "icon-mute",
  iconTelescope: "icon-telescope",
  iconSword: "icon-sword",
  iconShield: "icon-shield",
} as const;

export const SCENES = {
  boot: "BootScene",
  loading: "LoadingScene",
  title: "TitleScene",
  language: "LanguageSelectScene",
  level: "LevelSelectScene",
  game: "GameScene",
  reward: "RewardScene",
  fight: "FightScene",
} as const;
