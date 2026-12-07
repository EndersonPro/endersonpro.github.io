/** Pure helpers for the pixel hero (no DOM, importable from Node tests). */

export type SceneTheme = "day" | "night";

/** Moment shown when motion is reduced: Clari just shipped, users reacting, agents celebrating. */
export const STILL_FRAME = 5.4;
/** Pixel-art cadence: 24 rendered frames per second is plenty and saves battery. */
export const FPS = 24;

/** The site is light by default and sets <html data-theme="dark"> for dark mode. */
export const themeFromAttribute = (value: string | null | undefined): SceneTheme =>
  value === "dark" ? "night" : "day";

/**
 * Picks the largest whole number of *device* pixels per art pixel that fits the
 * container width and stays under `maxCssH`, so every art pixel is an identical
 * square block. Below 1 device pixel per art pixel we fall back to smooth-free
 * downscaling rather than overflowing.
 */
export const fit = (cssW: number, maxCssH: number, dpr: number, sceneW: number, sceneH: number) => {
  const byWidth = Math.floor((cssW * dpr) / sceneW);
  const byHeight = Math.floor((maxCssH * dpr) / sceneH);
  const scale = Math.max(1, Math.min(byWidth, byHeight));
  return { cssW: (sceneW * scale) / dpr, cssH: (sceneH * scale) / dpr };
};

/** Max canvas height in CSS px for a viewport height (mirrors the CSS reservation in PixelHero.astro). */
export const maxCanvasHeight = (viewportH: number) =>
  Math.min(540, Math.max(200, viewportH * 0.62));

/** Final CSS box: never wider than the container, aspect ratio preserved. */
export const canvasBox = (
  containerW: number,
  viewportH: number,
  dpr: number,
  sceneW: number,
  sceneH: number,
) => {
  const f = fit(containerW, maxCanvasHeight(viewportH), dpr, sceneW, sceneH);
  const w = Math.min(f.cssW, containerW);
  return { w, h: f.cssH * (w / f.cssW) };
};
