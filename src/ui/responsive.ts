import Phaser from "phaser";

export interface Layout {
  w: number;
  h: number;
  left: number;
  top: number;
  right: number;
  bottom: number;
  cx: number;
  cy: number;
  safeW: number;
  safeH: number;
  s: number;
}

interface Insets {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

function readSafeInsets(): Insets {
  if (typeof document === "undefined") return { top: 0, right: 0, bottom: 0, left: 0 };
  const probe = document.getElementById("safe-probe");
  if (!probe) return { top: 0, right: 0, bottom: 0, left: 0 };
  const s = getComputedStyle(probe);
  return {
    top: parseFloat(s.paddingTop) || 0,
    right: parseFloat(s.paddingRight) || 0,
    bottom: parseFloat(s.paddingBottom) || 0,
    left: parseFloat(s.paddingLeft) || 0,
  };
}

export function computeLayout(scene: Phaser.Scene): Layout {
  const w = scene.scale.width;
  const h = scene.scale.height;
  const ins = readSafeInsets();
  // A small uniform margin so nothing hugs the very edge.
  const m = Math.round(Math.min(w, h) * 0.03);
  // Use a symmetric horizontal inset (the notch/Dynamic Island sits on one side
  // in landscape, and can be either side) so content stays centred and clear of it.
  const insX = Math.max(ins.left, ins.right);
  const left = insX + m;
  const top = ins.top + m;
  const right = w - insX - m;
  const bottom = h - ins.bottom - m;
  const safeW = Math.max(1, right - left);
  const safeH = Math.max(1, bottom - top);
  // UI density scale: tuned so a phone in landscape gives chunky, tappable controls.
  const s = Phaser.Math.Clamp(safeH / 430, 0.72, 1.7);
  return {
    w,
    h,
    left,
    top,
    right,
    bottom,
    cx: (left + right) / 2,
    cy: (top + bottom) / 2,
    safeW,
    safeH,
    s,
  };
}
