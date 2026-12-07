import clariIcon from "../../assets/img/apps/clari.webp";
import infinityIcon from "../../assets/img/apps/infinity.webp";
import pearIcon from "../../assets/img/apps/pear-music.png";
import reinsIcon from "../../assets/img/apps/reins.webp";
import { drawText } from "./font";
import { P } from "./palette";
import { line, px, rect } from "./pixels";
import type { AppId } from "./timeline";

/**
 * What travels on the belt, and the real app icons it turns into. Icons are the
 * portfolio's own artwork, downsampled to 8×8 so they read as pixel art.
 */

const SOURCES: Record<AppId, string> = {
  clari: clariIcon.src,
  reins: reinsIcon.src,
  infinity: infinityIcon.src,
  pear: pearIcon.src,
};

/** Flat fallback colours while the icons load (or if one fails). */
const FALLBACK: Record<AppId, string> = {
  clari: "#f2e6c4",
  reins: "#3fa0ff",
  infinity: "#d79a2b",
  pear: "#e6e2d6",
};

const ICON = 8;
const icons = new Map<AppId, HTMLCanvasElement>();
let loading: Promise<void> | null = null;

/** Loads and pixelates the four icons once; resolves when they are ready. */
export const loadAppIcons = () => {
  if (loading) return loading;
  loading = Promise.all(
    (Object.keys(SOURCES) as Array<AppId>).map(
      (id) =>
        new Promise<void>((resolve) => {
          const img = new Image();
          img.onload = () => {
            const c = document.createElement("canvas");
            c.width = ICON;
            c.height = ICON;
            const ctx = c.getContext("2d");
            if (ctx) {
              ctx.imageSmoothingEnabled = true;
              ctx.imageSmoothingQuality = "high";
              ctx.drawImage(img, 0, 0, ICON, ICON);
              // round the corners like an app icon
              ctx.clearRect(0, 0, 1, 1);
              ctx.clearRect(ICON - 1, 0, 1, 1);
              ctx.clearRect(0, ICON - 1, 1, 1);
              ctx.clearRect(ICON - 1, ICON - 1, 1, 1);
            }
            icons.set(id, c);
            resolve();
          };
          img.onerror = () => resolve();
          img.src = SOURCES[id];
        }),
    ),
  ).then(() => undefined);
  return loading;
};

/** Draws the app icon with its top-left at (x, y), outlined. */
export const drawAppIcon = (
  ctx: CanvasRenderingContext2D,
  app: AppId,
  x: number,
  y: number,
  scale = 1,
) => {
  const size = Math.max(2, Math.round(ICON * scale));
  const ix = Math.round(x);
  const iy = Math.round(y);
  rect(ctx, ix - 1, iy, size + 2, size, P.ink);
  rect(ctx, ix, iy - 1, size, size + 2, P.ink);
  const icon = icons.get(app);
  if (icon) ctx.drawImage(icon, ix, iy, size, size);
  else rect(ctx, ix, iy, size, size, FALLBACK[app]);
};

export type ItemStage = "spec" | "module" | "tested" | "reviewed" | "box";

/**
 * One item on the line, anchored by its bottom-centre (x, y).
 * `scale` shrinks it as it disappears into the portal.
 */
export const drawItem = (
  ctx: CanvasRenderingContext2D,
  stage: ItemStage,
  app: AppId,
  x: number,
  y: number,
  scale = 1,
  tilt = 0,
) => {
  if (scale <= 0) return;
  const cx = Math.round(x);
  const by = Math.round(y);
  if (scale < 1) {
    const s = Math.max(2, Math.round(12 * scale));
    rect(ctx, cx - Math.floor(s / 2), by - s, s, s, P.mugShade);
    return;
  }
  if (stage === "spec") {
    // a spec sheet with a folded corner, tilting as it falls
    const w = 10;
    const h = 11;
    const left = cx - 5 + tilt;
    rect(ctx, left - 1, by - h - 1, w + 2, h + 1, P.ink);
    rect(ctx, left, by - h, w, h, P.modal);
    px(ctx, left + w - 1, by - h, P.modalShade);
    px(ctx, left + w - 2, by - h, P.modalShade);
    px(ctx, left + w - 1, by - h + 1, P.modalShade);
    drawText(ctx, "MD", left + 2, by - h + 2, P.agentCodeDark);
    rect(ctx, left + 2, by - 3, 6, 1, P.modalShade);
    rect(ctx, left + 2, by - 2, 4, 1, P.modalShade);
    return;
  }
  if (stage === "box") {
    // shipping box with tape and the app icon on the front
    const w = 14;
    const h = 12;
    const left = cx - 7;
    rect(ctx, left - 1, by - h - 1, w + 2, h + 1, P.ink);
    rect(ctx, left, by - h, w, h, P.deskTopHi);
    rect(ctx, left, by - h, w, 2, P.deskTop);
    rect(ctx, left + 6, by - h, 2, 3, P.warn);
    rect(ctx, left, by - 1, w, 1, P.deskFront);
    drawAppIcon(ctx, app, left + 3, by - h + 3);
    return;
  }
  // code module: a little board with coloured code lines
  const w = 14;
  const h = 10;
  const left = cx - 7;
  rect(ctx, left - 1, by - h - 1, w + 2, h + 1, P.ink);
  rect(ctx, left, by - h, w, h, P.screen);
  rect(ctx, left, by - h, w, 1, P.agentCode);
  const lines = [
    [2, 6, P.codeKey],
    [3, 8, P.codeFn],
    [2, 5, P.codeStr],
    [4, 7, P.codeText],
  ] as const;
  lines.forEach(([ox, len, c], i) => {
    rect(ctx, left + ox, by - h + 2 + i * 2, len, 1, c);
  });
  if (stage === "tested" || stage === "reviewed") {
    // green tick
    px(ctx, left + w - 5, by - 4, P.ok);
    px(ctx, left + w - 4, by - 3, P.ok);
    px(ctx, left + w - 3, by - 4, P.ok);
    px(ctx, left + w - 2, by - 5, P.ok);
  }
  if (stage === "reviewed") {
    // violet approval seal
    rect(ctx, left + w - 5, by - h + 2, 4, 4, P.ink);
    rect(ctx, left + w - 4, by - h + 3, 2, 2, P.agentReview);
  }
};

/** A tiny bug that crawls out of the module at the test arch. */
export const drawBug = (ctx: CanvasRenderingContext2D, x: number, y: number, t: number) => {
  const leg = Math.floor(t * 16) % 2;
  const bx = Math.round(x);
  const by = Math.round(y);
  rect(ctx, bx - 2, by - 3, 5, 3, P.ink);
  rect(ctx, bx - 1, by - 3, 3, 2, P.accent);
  px(ctx, bx, by - 4, P.ink);
  line(ctx, bx - 3, by - 1 + leg, bx - 2, by - 2, P.ink);
  line(ctx, bx + 3, by - 1 + (1 - leg), bx + 2, by - 2, P.ink);
  px(ctx, bx - 1, by - 3, P.warn);
};
