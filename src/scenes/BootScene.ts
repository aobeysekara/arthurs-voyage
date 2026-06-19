import Phaser from "phaser";
import { SCENES } from "../config";
import { buildTextures } from "../objects/artwork";

export class BootScene extends Phaser.Scene {
  constructor() {
    super(SCENES.boot);
  }

  create(): void {
    buildTextures(this);
    this.scene.start(SCENES.loading);
  }
}
