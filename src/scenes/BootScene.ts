import Phaser from "phaser";
import { SCENES } from "../config";
import { buildTextures } from "../objects/artwork";
import { initSpeech } from "../audio/speech";

export class BootScene extends Phaser.Scene {
  constructor() {
    super(SCENES.boot);
  }

  create(): void {
    buildTextures(this);
    initSpeech();
    this.scene.start(SCENES.title);
  }
}
