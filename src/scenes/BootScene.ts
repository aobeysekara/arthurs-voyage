/// <reference types="vite/client" />
import Phaser from "phaser";
import { SCENES } from "../config";
import { buildTextures } from "../objects/artwork";
import { loadPirate, registerPirateAnims } from "../sprites/pirate";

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
    const jump = import.meta.env.DEV ? new URLSearchParams(location.search).get("scene") : null;
    this.scene.start(jump || SCENES.loading);
  }
}
