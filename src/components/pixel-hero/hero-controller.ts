import { readFrozenTime, readSheetParams } from "./dev-params";
import { loadAppIcons } from "./items";
import { SCENE_H, SCENE_W } from "./layout";
import { createScene } from "./scene";
import { canvasBox, FPS, STILL_FRAME, themeFromAttribute } from "./sizing";

/** Wires one server-rendered `.pixel-hero` figure: sizing, theme, motion, pause, visibility. */
export const initPixelHero = (root: HTMLElement) => {
  const wrap = root.querySelector<HTMLElement>(".pixel-hero__stage");
  const canvas = root.querySelector<HTMLCanvasElement>(".pixel-hero__canvas");
  const dot = root.querySelector<HTMLElement>(".pixel-hero__dot");
  const caption = root.querySelector<HTMLElement>(".pixel-hero__caption");
  const toggle = root.querySelector<HTMLButtonElement>(".pixel-hero__toggle");
  if (!wrap || !canvas) return;

  const frozen = readFrozenTime();
  const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const scene = createScene(canvas, themeFromAttribute(document.documentElement.dataset.theme));

  let reduced = motionQuery.matches;
  let paused = false;
  let onScreen = true;
  let tabVisible = document.visibilityState === "visible";
  let time = 0;
  let raf = 0;
  let started = false;

  const still = () => reduced || frozen !== null;
  const frame = () => frozen ?? (reduced ? STILL_FRAME : time);
  const draw = () => scene.render(frame());

  const syncUi = () => {
    const theme = themeFromAttribute(document.documentElement.dataset.theme);
    if (caption) {
      const text = theme === "day" ? root.dataset.captionDay : root.dataset.captionNight;
      if (text && caption.textContent !== text) caption.textContent = text;
    }
    dot?.classList.toggle("is-on", !(still() || paused));
    if (toggle) {
      toggle.hidden = still();
      toggle.setAttribute("aria-pressed", String(paused));
      const label = paused ? root.dataset.labelPlay : root.dataset.labelPause;
      if (label && toggle.textContent !== label) toggle.textContent = label;
    }
  };

  const layout = () => {
    const box = canvasBox(
      wrap.clientWidth,
      window.innerHeight,
      window.devicePixelRatio || 1,
      SCENE_W,
      SCENE_H,
    );
    canvas.style.width = `${box.w}px`;
    canvas.style.height = `${box.h}px`;
    draw();
  };

  // theme follows <html data-theme>
  new MutationObserver(() => {
    scene.setTheme(themeFromAttribute(document.documentElement.dataset.theme));
    syncUi();
    draw();
  }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

  // pixel-perfect sizing
  new ResizeObserver(layout).observe(wrap);
  window.addEventListener("resize", layout);

  // keep in sync with the OS setting
  motionQuery.addEventListener("change", () => {
    reduced = motionQuery.matches;
    syncUi();
    draw();
    update();
  });

  // only animate while on screen and the tab is visible
  new IntersectionObserver(
    ([entry]) => {
      onScreen = entry?.isIntersecting ?? true;
      update();
    },
    { threshold: 0.05 },
  ).observe(wrap);
  document.addEventListener("visibilitychange", () => {
    tabVisible = document.visibilityState === "visible";
    update();
  });

  toggle?.addEventListener("click", () => {
    paused = !paused;
    syncUi();
    update();
  });

  const stop = () => {
    cancelAnimationFrame(raf);
    raf = 0;
  };
  const run = () => {
    let last = performance.now();
    let acc = 0;
    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      time += dt;
      acc += dt;
      if (acc >= 1 / FPS) {
        acc %= 1 / FPS;
        scene.render(Math.floor(time * FPS) / FPS);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
  };
  // Start/stop the loop from the current state; nothing runs before the page is idle.
  function update() {
    stop();
    if (started && !still() && !paused && onScreen && tabVisible) run();
  }

  // first frame immediately; icons arrive asynchronously, so redraw once they are ready
  syncUi();
  layout();
  loadAppIcons().then(draw);

  // animation starts after the page is idle to keep main-thread blocking low
  const begin = () => {
    started = true;
    update();
  };
  if ("requestIdleCallback" in window) window.requestIdleCallback(begin, { timeout: 2000 });
  else setTimeout(begin, 200);
};

/** Mounts every hero on the page (or the dev contact sheet). */
export const mountPixelHeroes = () => {
  if (import.meta.env.DEV) {
    const sheet = readSheetParams();
    if (sheet) {
      import("./dev-sheet").then((m) => m.mountSheet(sheet));
      return;
    }
  }
  for (const el of document.querySelectorAll<HTMLElement>(".pixel-hero")) initPixelHero(el);
};
