import { loadAppIcons } from "./items";
import type { SceneTheme } from "./palette";
import { createScene } from "./scene";

type Sheet = { times: number[]; w: number; zoom: number; bg: string; theme: SceneTheme };

/**
 * Dev-only contact sheet: `?heroSheet=1.5,7.7,11.5&heroW=290&heroZoom=2` renders those
 * moments side by side so the whole loop can be reviewed in one screenshot. Only imported
 * behind `import.meta.env.DEV`, so it is tree-shaken from production builds.
 */
export const mountSheet = ({ times, w, zoom, bg, theme }: Sheet) => {
  const root = document.createElement("div");
  root.style.cssText = `position:fixed;inset:0;z-index:9999;overflow:auto;display:flex;flex-wrap:wrap;align-content:flex-start;gap:12px;padding:12px;background:${bg};color:#888`;
  for (const t of times) {
    const cell = document.createElement("div");
    cell.style.cssText = "display:grid;gap:4px";
    const canvas = document.createElement("canvas");
    const label = document.createElement("code");
    label.textContent = `t = ${t}`;
    cell.append(canvas, label);
    root.append(cell);
    const scene = createScene(canvas, theme);
    canvas.style.cssText = `width:${w * zoom}px;image-rendering:pixelated`;
    scene.render(t);
    loadAppIcons().then(() => scene.render(t));
  }
  document.body.append(root);
};
