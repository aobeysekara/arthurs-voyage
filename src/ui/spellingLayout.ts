import type { Layout } from "./responsive";

type Stage = Pick<Layout, "cx" | "top" | "safeW" | "safeH">;

export interface Cell {
  x: number;
  y: number;
  size: number;
}

export function chartWidth(stage: Stage, extraLetters: number): number {
  return Math.min(stage.safeW * 0.71, stage.safeH * (1.18 + extraLetters * 0.12));
}

function row(cx: number, y: number, step: number, count: number): Cell[] {
  return Array.from({ length: count }, (_, i) => ({
    x: Math.round(cx + (i - (count - 1) / 2) * step),
    y: Math.round(y),
    size: Math.floor(step * 0.84),
  }));
}

export function spellingRows(stage: Stage, width: number, letters: number, total: number) {
  const { cx, top, safeH: h } = stage;
  const inner = width - 0.09 * h;
  const split = total > 7;
  const columns = split ? Math.ceil(total / 2) : total;
  const pitch = h * (split ? 0.17 : 0.24);
  const tileStep = Math.min(pitch, inner / columns);
  const slotStep = Math.min(pitch, inner / letters);
  const slots = row(cx, top + h * (split ? 0.55 : 0.585), slotStep, letters);
  const tiles = row(cx, top + h * (split ? 0.714 : 0.83), tileStep, columns);
  if (split) tiles.push(...row(cx, top + h * 0.875, tileStep, total - columns));
  return { slots, tiles };
}
