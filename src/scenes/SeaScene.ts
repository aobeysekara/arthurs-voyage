import Phaser from "phaser";
import { addScanlines, buildBackground } from "../objects/artwork";
import { computeLayout, type Layout } from "../ui/responsive";

export abstract class SeaScene extends Phaser.Scene {
  protected layout!: Layout;
  private builtW = 0;
  private builtH = 0;

  create(): void {
    this.layout = computeLayout(this);
    this.builtW = this.scale.width;
    this.builtH = this.scale.height;

    buildBackground(this, this.layout);
    this.buildContent();
    addScanlines(this, this.layout);

    this.scale.on("resize", this.handleResize, this);
    this.events.once("shutdown", () => this.scale.off("resize", this.handleResize, this));
  }

  private handleResize(): void {
    // Re-lay everything only when the size genuinely changed (orientation, window).
    if (this.scale.width === this.builtW && this.scale.height === this.builtH) return;
    this.scene.restart();
  }

  protected abstract buildContent(): void;
}
