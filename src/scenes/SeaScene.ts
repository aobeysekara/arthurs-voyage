import Phaser from "phaser";
import { addScanlines, buildBackground, MOODS, type Mood } from "../objects/artwork";
import { computeLayout, type Layout } from "../ui/responsive";

export abstract class SeaScene extends Phaser.Scene {
  protected layout!: Layout;
  private builtW = 0;
  private builtH = 0;

  // Scenes override to set their time-of-day; defaults to the dusk look.
  protected getMood(): Mood {
    return MOODS.dusk;
  }

  create(): void {
    this.layout = computeLayout(this);
    this.builtW = this.scale.width;
    this.builtH = this.scale.height;

    buildBackground(this, this.layout, this.getMood());
    this.buildContent();
    addScanlines(this, this.layout);
    this.cameras.main.fadeIn(280, 8, 14, 16);

    this.scale.on("resize", this.handleResize, this);
    this.events.once("shutdown", () => this.scale.off("resize", this.handleResize, this));
  }

  // Fade out, then start the next scene (which fades back in).
  protected transitionTo(key: string, data?: object): void {
    this.cameras.main.fadeOut(200, 8, 14, 16);
    this.cameras.main.once("camerafadeoutcomplete", () => this.scene.start(key, data));
  }

  private handleResize(): void {
    // Re-lay everything only when the size genuinely changed (orientation, window).
    if (this.scale.width === this.builtW && this.scale.height === this.builtH) return;
    this.scene.restart();
  }

  protected abstract buildContent(): void;
}
