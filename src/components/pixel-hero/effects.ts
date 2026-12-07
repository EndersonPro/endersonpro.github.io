import { P } from "./palette";
import { line, px, rand, rect } from "./pixels";

/* ───────────── particles ───────────── */

/** Radial sparkle burst, deterministic from (seed, t). */
export const drawBurst = (
  ctx: CanvasRenderingContext2D,
  t: number,
  at: number,
  x: number,
  y: number,
  count: number,
  seed: number,
  colors: Array<string>,
  power = 1,
) => {
  const age = t - at;
  if (age < 0 || age > 1.3) return;
  for (let i = 0; i < count; i++) {
    const life = 0.55 + rand(i, seed, 1) * 0.7;
    if (age > life) continue;
    const ang =
      -Math.PI * (0.05 + rand(i, seed, 2) * 0.9) + (rand(i, seed, 7) > 0.85 ? Math.PI * 0.5 : 0);
    const sp = (30 + rand(i, seed, 3) * 55) * power;
    const px0 = x + Math.cos(ang) * sp * age;
    const py0 = y + Math.sin(ang) * sp * age + 70 * age * age;
    // dithered fade-out near end of life
    if (age / life > 0.7 && rand(i, Math.floor(t * 24), seed) > 0.5) continue;
    const c = colors[i % colors.length];
    if (rand(i, seed, 4) > 0.72) {
      // four-point sparkle
      px(ctx, px0, py0, c);
      px(ctx, px0 - 1, py0, c);
      px(ctx, px0 + 1, py0, c);
      px(ctx, px0, py0 - 1, c);
      px(ctx, px0, py0 + 1, c);
    } else {
      rect(ctx, px0, py0, 1, 1, c);
    }
  }
};

/** Falling confetti with a two-frame flip. */
export const drawConfetti = (
  ctx: CanvasRenderingContext2D,
  t: number,
  at: number,
  x: number,
  y: number,
  count: number,
  w: number,
) => {
  const age = t - at;
  if (age < 0 || age > 2.6) return;
  const colors = [P.accent, P.ok, P.codeFn, P.warn, P.codeKey, P.modal];
  for (let i = 0; i < count; i++) {
    const vx = (rand(i, 91) - 0.5) * 140;
    const vy = -60 - rand(i, 92) * 70;
    const drag = 1 - Math.min(0.85, age * 0.55);
    const cx = x + vx * age * drag + Math.sin(age * 6 + i) * 3 * age;
    const cy = y + vy * age + 62 * age * age;
    if (cx < -2 || cx > w + 2) continue;
    if (age > 2.1 && rand(i, Math.floor(t * 20), 93) > 0.5) continue;
    const flip = Math.floor(age * 10 + i) % 2 === 0;
    rect(ctx, cx, cy, flip ? 2 : 1, flip ? 1 : 2, colors[i % colors.length]);
  }
};

/** Big approval check that stamps in and floats up. */
export const drawCheckStamp = (
  ctx: CanvasRenderingContext2D,
  t: number,
  at: number,
  x: number,
  y: number,
) => {
  const age = t - at;
  if (age < 0 || age > 1.1) return;
  const rise = Math.round(age * 10);
  const pop = age < 0.12 ? 2 : age < 0.2 ? 1 : 0;
  if (age > 0.8 && Math.floor(t * 24) % 2 === 0) return;
  const cx = x;
  const cy = y - rise;
  // ring
  const r = 7 + pop;
  for (let a = 0; a < 32; a++) {
    const ang = (a / 32) * Math.PI * 2;
    px(ctx, cx + Math.round(Math.cos(ang) * r), cy + Math.round(Math.sin(ang) * r), P.ok);
  }
  line(ctx, cx - 4, cy, cx - 1, cy + 3, P.ink, 3);
  line(ctx, cx - 1, cy + 3, cx + 4, cy - 3, P.ink, 3);
  line(ctx, cx - 4, cy, cx - 1, cy + 3, P.ok, 2);
  line(ctx, cx - 1, cy + 3, cx + 4, cy - 3, P.ok, 2);
};

/* ───────────── steam ───────────── */

export const drawSteam = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  t: number,
  strong = false,
) => {
  const wisps = strong ? 4 : 3;
  for (let i = 0; i < wisps; i++) {
    const phase = (t * 0.55 + i / wisps) % 1;
    const sy = y - Math.floor(phase * (strong ? 13 : 10));
    const sx = x + Math.round(Math.sin(phase * 7 + i * 2) * 1.5);
    if (phase > 0.65 && Math.floor(t * 12 + i) % 2 === 0) continue;
    ctx.save();
    ctx.globalAlpha = 0.65 * (1 - phase);
    px(ctx, sx, sy, P.steam);
    if (phase < 0.4) px(ctx, sx, sy - 1, P.steam);
    ctx.restore();
  }
};
