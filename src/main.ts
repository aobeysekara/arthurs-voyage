/// <reference types="vite/client" />
import Phaser from "phaser";
import { GAME_HEIGHT, GAME_WIDTH, PALETTE } from "./config";
import { BootScene } from "./scenes/BootScene";
import { LoadingScene } from "./scenes/LoadingScene";
import { TitleScene } from "./scenes/TitleScene";
import { LanguageSelectScene } from "./scenes/LanguageSelectScene";
import { LevelSelectScene } from "./scenes/LevelSelectScene";
import { GameScene } from "./scenes/GameScene";
import { RewardScene } from "./scenes/RewardScene";
import { FightScene } from "./scenes/FightScene";

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: "game",
  width: GAME_WIDTH,
  height: GAME_HEIGHT,
  backgroundColor: PALETTE.seaBottom,
  scale: {
    mode: Phaser.Scale.RESIZE,
    width: GAME_WIDTH,
    height: GAME_HEIGHT,
  },
  scene: [
    BootScene,
    LoadingScene,
    TitleScene,
    LanguageSelectScene,
    LevelSelectScene,
    GameScene,
    RewardScene,
    FightScene,
  ],
});

if (import.meta.env.DEV) {
  (window as unknown as { __game: Phaser.Game }).__game = game;
}
