/// <reference types="vite/client" />
import Phaser from "phaser";
import { SCENES } from "../config";
import { buildTextures } from "../objects/artwork";
import { loadPirate, registerPirateAnims } from "../sprites/pirate";
import { gameState } from "../state/gameState";

export class BootScene extends Phaser.Scene {
  constructor() {
    super(SCENES.boot);
  }

  preload(): void {
    loadPirate(this);
  }

  create(): void {
    buildTextures(this);
    registerPirateAnims(this);
    const params = import.meta.env.DEV ? new URLSearchParams(location.search) : null;
    const diff = params?.get("diff");
    if (diff === "easy" || diff === "medium" || diff === "hard") gameState.difficulty = diff;
    this.scene.start(params?.get("scene") || SCENES.loading);
  }
}
