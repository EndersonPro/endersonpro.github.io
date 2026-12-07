/**
 * Low-level pixel helpers. Every coordinate is in logical (unscaled) pixels and
 * every shape snaps to whole pixels so the upscaled result stays crisp.
 */

export type Legend = Record<string, string>;

/** Builds a sprite from rows of legend characters; "." is transparent. */
export const sprite = (rows: Array<string>, legend: Legend): HTMLCanvasElement => {
  const w = rows[0].length;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = rows.length;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;
  rows.forEach((row, y) => {
    if (import.meta.env.DEV && row.length !== w) {
      throw new Error(`sprite row ${y} is ${row.length} wide, expected ${w}: "${row}"`);
    }
    [...row].forEach((ch, x) => {
      if (ch === ".") return;
      const color = legend[ch];
      if (!color) {
        if (import.meta.env.DEV) throw new Error(`sprite legend has no colour for "${ch}"`);
        return;
      }
      ctx.fillStyle = color;
      ctx.fillRect(x, y, 1, 1);
    });
  });
  return canvas;
};

/** Mirrors left-half rows into a symmetric sprite (odd centre column not duplicated when `odd`). */
export const mirrored = (half: Array<string>, odd = false) =>
  half.map(
    (row) =>
      row +
      [...row]
        .reverse()
        .join("")
        .slice(odd ? 1 : 0),
  );

export const flipX = (source: HTMLCanvasElement): HTMLCanvasElement => {
  const canvas = document.createElement("canvas");
  canvas.width = source.width;
  canvas.height = source.height;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.translate(source.width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(source, 0, 0);
  }
  return canvas;
};

export const rect = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
) => {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
};

export const px = (ctx: CanvasRenderingContext2D, x: number, y: number, color: string) => {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), 1, 1);
};

/** Bresenham line, `size`×`size` brush. */
export const line = (
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  color: string,
  size = 1,
) => {
  let ax = Math.round(x0);
  let ay = Math.round(y0);
  const bx = Math.round(x1);
  const by = Math.round(y1);
  const dx = Math.abs(bx - ax);
  const dy = -Math.abs(by - ay);
  const sx = ax < bx ? 1 : -1;
  const sy = ay < by ? 1 : -1;
  let err = dx + dy;
  ctx.fillStyle = color;
  const off = Math.floor(size / 2);
  for (;;) {
    ctx.fillRect(ax - off, ay - off, size, size);
    if (ax === bx && ay === by) break;
    const e2 = 2 * err;
    if (e2 >= dy) {
      err += dy;
      ax += sx;
    }
    if (e2 <= dx) {
      err += dx;
      ay += sy;
    }
  }
};

/** Checkerboard dither fill: `a` on even cells, `b` on odd cells (b may be null = skip). */
export const dither = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  a: string | null,
  b: string | null,
) => {
  for (let j = 0; j < h; j++) {
    for (let i = 0; i < w; i++) {
      const c = (i + j + x + y) % 2 === 0 ? a : b;
      if (c) px(ctx, x + i, y + j, c);
    }
  }
};

/** Deterministic hash → [0, 1). Keeps every frame a pure function of time. */
export const rand = (a: number, b = 0, c = 0) => {
  let h = (a * 374761393 + b * 668265263 + c * 2147483647) | 0;
  h = (h ^ (h >>> 13)) * 1274126177;
  h ^= h >>> 16;
  return ((h >>> 0) % 100000) / 100000;
};

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** 0→1 progress of `t` between `a` and `b`. */
export const span = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
export const easeOut = (t: number) => 1 - (1 - t) * (1 - t);
export const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
/** Overshooting ease for pop-in modals. */
export const easeBack = (t: number) => {
  const c1 = 1.9;
  const c3 = c1 + 1;
  return 1 + c3 * (t - 1) ** 3 + c1 * (t - 1) ** 2;
};
