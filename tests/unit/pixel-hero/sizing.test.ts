import assert from "node:assert/strict";
import { test } from "node:test";
import {
  canvasBox,
  fit,
  maxCanvasHeight,
  STILL_FRAME,
  themeFromAttribute,
} from "../../../src/components/pixel-hero/sizing.ts";

const W = 256;
const H = 124;

test("theme: light by default, dark attribute means night", () => {
  assert.equal(themeFromAttribute(undefined), "day");
  assert.equal(themeFromAttribute(null), "day");
  assert.equal(themeFromAttribute("light"), "day");
  assert.equal(themeFromAttribute("dark"), "night");
});

test("still frame is the Clari-shipped moment", () => {
  assert.equal(STILL_FRAME, 5.4);
});

test("fit: whole device pixels per art pixel, limited by width", () => {
  // 1200 css px wide, tall limit generous, dpr 1 -> floor(1200/256) = 4
  assert.deepEqual(fit(1200, 1000, 1, W, H), { cssW: 1024, cssH: 496 });
});

test("fit: limited by height", () => {
  // height 250 / 124 -> 2
  assert.deepEqual(fit(1200, 250, 1, W, H), { cssW: 512, cssH: 248 });
});

test("fit: device pixel ratio divides the css size", () => {
  assert.deepEqual(fit(400, 1000, 2, W, H), { cssW: 384, cssH: 186 });
});

test("fit: never below one device pixel per art pixel", () => {
  assert.deepEqual(fit(100, 50, 1, W, H), { cssW: 256, cssH: 124 });
});

test("maxCanvasHeight clamps between 200 and 540", () => {
  assert.equal(maxCanvasHeight(100), 200);
  assert.equal(maxCanvasHeight(800), 496);
  assert.equal(maxCanvasHeight(2000), 540);
});

test("canvasBox: never wider than the container, aspect ratio kept", () => {
  const box = canvasBox(200, 800, 1, W, H);
  assert.equal(box.w, 200);
  assert.ok(Math.abs(box.h / box.w - H / W) < 1e-9);
});

test("canvasBox: exact fit keeps whole-pixel size", () => {
  assert.deepEqual(canvasBox(1280, 900, 1, W, H), { w: 1024, h: 496 });
});
