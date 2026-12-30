export function duelSpacing(width: number, height: number) {
  const scale = Math.min(height / 410, width / 840);
  const radius = 42 * scale;
  const attackInset = 45 * scale;
  const guardInset = 144 * scale;
  return {
    scale, radius, attackInset, guardInset,
    limit: width / 2 - guardInset - radius - 108 * scale,
    gap: 210 * scale,
  };
}

export function approach(remaining: number, scale: number, dt: number): number {
  const halfGap = Math.max(0, remaining / 2);
  return Math.min(190 * scale * dt, halfGap * (1 - Math.exp(-9 * dt)));
}
