import { drawText, textWidth } from "./font";
import { FLOOR_Y, type Layout } from "./layout";
import { isDay, P } from "./palette";
import { line, px, rand, rect } from "./pixels";

/**
 * The factory hall. `drawFactoryStatic` is baked once per theme; the `draw*Live`
 * functions animate the parts that move (belt, portal, gate, lever, screens).
 */

const translucent = (
  ctx: CanvasRenderingContext2D,
  color: string,
  alpha: number,
  draw: () => void,
) => {
  ctx.save();
  ctx.fillStyle = color;
  ctx.globalAlpha = alpha;
  draw();
  ctx.restore();
};

/* ───────────── shell: wall, floor, window ───────────── */

const drawWall = (ctx: CanvasRenderingContext2D, l: Layout) => {
  const { x0, x1, top } = l.wall;
  const w = x1 - x0;
  rect(ctx, x0, top, w, FLOOR_Y - top, P.wall);
  rect(ctx, x0, top, w, 12, P.wallTop);
  // brickwork: staggered courses, a little irregular
  for (let y = top + 3, row = 0; y < FLOOR_Y - 4; y += 5, row++) {
    rect(ctx, x0, y, w, 1, P.wallLine);
    const off = row % 2 ? 6 : 0;
    for (let x = x0 + off; x < x1; x += 12) {
      rect(ctx, x, y - 4, 1, 4, P.wallLine);
      if (rand(x, y, 3) > 0.86) rect(ctx, x + 2, y - 3, 6, 2, P.wallLow);
    }
  }
  rect(ctx, x0, FLOOR_Y - 4, w, 4, P.trim);
  rect(ctx, x0, FLOOR_Y - 4, w, 1, P.frameHi);
  // cut-away edges
  rect(ctx, x0 - 4, top - 4, w + 8, 4, P.frame);
  rect(ctx, x0 - 4, top - 4, w + 8, 1, P.frameHi);
  rect(ctx, x0 - 4, top - 4, 4, FLOOR_Y - top + 4, P.frame);
  rect(ctx, x1, top - 4, 4, FLOOR_Y - top + 4, P.frame);
  rect(ctx, x0 - 4, top - 4, 1, FLOOR_Y - top + 4, P.frameHi);
  rect(ctx, x0 - 5, top - 5, w + 10, 1, P.ink);
  rect(ctx, x0 - 5, top - 5, 1, FLOOR_Y - top + 5, P.ink);
  rect(ctx, x1 + 4, top - 5, 1, FLOOR_Y - top + 5, P.ink);
  rect(ctx, x1 + 3, top - 4, 1, FLOOR_Y - top + 4, P.ink);
  translucent(ctx, P.ink, 1, () => {
    for (let i = 0; i < 5; i++) {
      ctx.globalAlpha = (isDay() ? 0.1 : 0.22) * (1 - i / 5);
      ctx.fillRect(x0 + i, top, 1, FLOOR_Y - top);
      ctx.fillRect(x1 - 1 - i, top, 1, FLOOR_Y - top);
      ctx.fillRect(x0, top + i, w, 1);
    }
  });
};

const drawFloor = (ctx: CanvasRenderingContext2D, l: Layout) => {
  const { x0, x1, front, bottom } = l.slab;
  const w = x1 - x0;
  translucent(ctx, "#000", 1, () => {
    for (let i = 0; i < 5; i++) {
      ctx.globalAlpha = 0.16 * (1 - i / 5);
      ctx.fillRect(x0 + 4 + i * 2, bottom + i, w - 8 - i * 4, 1);
    }
  });
  rect(ctx, x0 - 1, FLOOR_Y, w + 2, bottom - FLOOR_Y + 1, P.ink);
  rect(ctx, x0, FLOOR_Y, w, front - FLOOR_Y, P.floor);
  // concrete slabs
  for (let y = FLOOR_Y + 4; y < front; y += 4) rect(ctx, x0, y, w, 1, P.floorLine);
  for (let x = x0 + 10; x < x1; x += 20) rect(ctx, x, FLOOR_Y, 1, front - FLOOR_Y, P.floorLine);
  // hazard stripe along the line
  for (let x = l.belt.x0; x < l.belt.x1 + 26; x += 4) {
    rect(ctx, x, FLOOR_Y + 1, 2, 2, P.warn);
    rect(ctx, x + 2, FLOOR_Y + 1, 2, 2, P.ink);
  }
  rect(ctx, x0, front, w, bottom - front, P.deskFront);
  rect(ctx, x0, front, w, 1, P.deskTopHi);
  for (let x = x0 + 5; x < x1; x += 9) rect(ctx, x, front + 1, 1, bottom - front - 1, P.deskShade);
  rect(ctx, x0, bottom - 1, w, 1, P.deskShade);
};

const drawWindow = (ctx: CanvasRenderingContext2D, l: Layout) => {
  const { x, y, w, h } = l.window;
  rect(ctx, x - 2, y - 2, w + 4, h + 4, P.ink);
  rect(ctx, x - 1, y - 1, w + 2, h + 2, P.frame);
  rect(ctx, x, y, w, h, P.sky);
  translucent(ctx, P.skyLow, 1, () => {
    for (let i = 0; i < 8; i++) {
      ctx.globalAlpha = (i + 1) / 9;
      ctx.fillRect(x, y + h - 10 + i, w, 1);
    }
  });
  rect(ctx, x, y + h - 2, w, 2, P.skyLow);
  // moon / sun
  const mx = x + w - 9;
  rect(ctx, mx + 1, y + 3, 4, 6, P.moon);
  rect(ctx, mx, y + 4, 6, 4, P.moon);
  px(ctx, mx + 4, y + 4, P.moonShade);
  // skyline
  let bx = x;
  for (let i = 0; bx < x + w; i++) {
    const bw = 4 + Math.floor(rand(i, 3) * 5);
    const bh = 5 + Math.floor(rand(i, 7) * 10);
    rect(ctx, bx, y + h - bh, Math.min(bw, x + w - bx), bh, i % 2 ? P.city : P.cityHi);
    for (let wy = y + h - bh + 2; wy < y + h - 1; wy += 3) {
      for (let wx = bx + 1; wx < Math.min(bx + bw - 1, x + w); wx += 2) {
        const r = rand(wx, wy, 11);
        if (r > (isDay() ? 0.6 : 0.78)) px(ctx, wx, wy, r > 0.93 ? P.winCool : P.winWarm);
      }
    }
    bx += bw;
  }
  // industrial grid
  for (let gx = x + 10; gx < x + w; gx += 10) rect(ctx, gx, y, 1, h, P.frame);
  rect(ctx, x, y + Math.floor(h / 2), w, 1, P.frame);
  rect(ctx, x - 3, y + h + 2, w + 6, 2, P.frameHi);
};

/* ───────────── machinery ───────────── */

const drawPipes = (ctx: CanvasRenderingContext2D, l: Layout) => {
  // overhead pipe feeding the intake tube
  const y = 9;
  rect(ctx, l.wall.x0, y - 1, l.booth.x - l.wall.x0, 5, P.ink);
  rect(ctx, l.wall.x0, y, l.booth.x - l.wall.x0, 3, P.lampMetal);
  rect(ctx, l.wall.x0, y, l.booth.x - l.wall.x0, 1, P.lampHi);
  for (let x = l.wall.x0 + 12; x < l.booth.x; x += 22) {
    rect(ctx, x, y - 2, 3, 7, P.ink);
    rect(ctx, x + 1, y - 1, 1, 5, P.lampHi);
  }
  // valve wheel
  const vx = 34;
  rect(ctx, vx - 3, y - 6, 7, 1, P.accentDark);
  rect(ctx, vx, y - 6, 1, 6, P.ink);
  // intake tube down to the hopper
  const tx = l.intake.x;
  rect(ctx, tx - 5, y, 11, l.intake.mouthY - y, P.ink);
  rect(ctx, tx - 4, y, 9, l.intake.mouthY - y, P.lampMetal);
  rect(ctx, tx - 3, y, 2, l.intake.mouthY - y, P.lampHi);
  for (let yy = y + 8; yy < l.intake.mouthY - 4; yy += 12) rect(ctx, tx - 5, yy, 11, 2, P.ink);
  // label plate
  rect(ctx, tx - 9, 36, 19, 9, P.ink);
  rect(ctx, tx - 8, 37, 17, 7, P.modal);
  drawText(ctx, "SPEC", tx - 7, 38, P.modalText);
  // hopper mouth
  const my = l.intake.mouthY;
  for (let i = 0; i < 6; i++)
    rect(ctx, tx - 6 - i, my + i, 13 + i * 2, 1, i === 0 ? P.ink : P.lampMetal);
  rect(ctx, tx - 12, my + 6, 25, 1, P.ink);
  rect(ctx, tx - 11, my + 1, 1, 5, P.ink);
  rect(ctx, tx + 11, my + 1, 1, 5, P.ink);
};

const drawRack = (ctx: CanvasRenderingContext2D) => {
  const x = 7;
  const y = 72;
  const w = 10;
  const h = FLOOR_Y - y;
  rect(ctx, x - 1, y - 1, w + 2, h + 1, P.ink);
  rect(ctx, x, y, w, h, P.bezel);
  rect(ctx, x, y, w, 1, P.bezelHi);
  for (let i = 0; i < 3; i++) rect(ctx, x + 2, y + 3 + i * 6, w - 4, 4, P.stand);
  drawText(ctx, "AI", x + 1, y + h - 7, P.codeDim);
};

const drawPoster = (ctx: CanvasRenderingContext2D) => {
  const x = 62;
  const y = 42;
  const w = 20;
  const h = 22;
  rect(ctx, x - 1, y - 1, w + 2, h + 2, P.ink);
  rect(ctx, x, y, w, h, P.accentDark);
  rect(ctx, x, y, w, 2, P.accent);
  drawText(ctx, "SHIP", x + 3, y + 4, P.modal);
  drawText(ctx, "IT", x + 7, y + 10, P.modal);
  rect(ctx, x + 9, y + 16, 2, 4, P.modal);
  px(ctx, x + 9, y + 20, P.warn);
  px(ctx, x + 10, y + 20, P.accent);
};

const drawExtinguisher = (ctx: CanvasRenderingContext2D) => {
  const x = 36;
  const y = 84;
  rect(ctx, x - 1, y - 1, 6, 15, P.ink);
  rect(ctx, x, y, 4, 13, P.accentDark);
  rect(ctx, x, y, 1, 13, P.accent);
  rect(ctx, x + 1, y - 3, 2, 2, P.ink);
  line(ctx, x + 3, y - 2, x + 6, y + 2, P.ink);
};

/** Control booth on two pillars: glass front, roof light, the EV sign. */
const drawBoothShell = (ctx: CanvasRenderingContext2D, l: Layout) => {
  const { x, y, w, h } = l.booth;
  // pillars and a ladder down to the floor
  for (const px0 of [x + 5, x + w - 9]) {
    rect(ctx, px0 - 1, y + h, 6, FLOOR_Y - y - h, P.ink);
    rect(ctx, px0, y + h, 4, FLOOR_Y - y - h, P.stand);
    rect(ctx, px0, y + h, 1, FLOOR_Y - y - h, P.bezelHi);
  }
  const lx = x + w - 20;
  rect(ctx, lx, y + h, 1, FLOOR_Y - y - h, P.ink);
  rect(ctx, lx + 6, y + h, 1, FLOOR_Y - y - h, P.ink);
  for (let yy = y + h + 4; yy < FLOOR_Y; yy += 5) rect(ctx, lx, yy, 7, 1, P.ink);
  // body
  rect(ctx, x - 1, y - 1, w + 2, h + 2, P.ink);
  rect(ctx, x, y, w, h, P.bezel);
  rect(ctx, x, y, w, 1, P.bezelHi);
  // interior back wall, lit by a warm ceiling lamp so his face reads
  rect(ctx, x + 4, y + 7, w - 8, h - 13, P.boothInside);
  for (let xx = x + 12; xx < x + w - 6; xx += 12) rect(ctx, xx, y + 7, 1, h - 13, P.boothLine);
  const lampX = x + Math.floor(w / 2) - 4;
  rect(ctx, lampX - 3, y + 7, 7, 2, P.ink);
  rect(ctx, lampX - 2, y + 9, 5, 1, P.bulb);
  translucent(ctx, P.warmLight, isDay() ? 0.08 : 0.12, () => {
    for (let j = 0; j < h - 16; j++)
      ctx.fillRect(lampX - 3 - Math.floor(j * 0.6), y + 10 + j, 7 + Math.floor(j * 1.2), 1);
  });
  // floor plate
  rect(ctx, x, y + h - 4, w, 4, P.stand);
  rect(ctx, x, y + h - 4, w, 1, P.bezelHi);
  // roof with brand plate
  rect(ctx, x - 3, y - 3, w + 6, 4, P.ink);
  rect(ctx, x - 2, y - 2, w + 4, 2, P.lampMetal);
};

/** Belt frame and legs; the moving surface is drawn live. */
const drawBeltFrame = (ctx: CanvasRenderingContext2D, l: Layout) => {
  const { x0, x1, top } = l.belt;
  for (let x = x0 + 6; x < x1; x += 26) {
    rect(ctx, x - 1, top + 6, 4, FLOOR_Y - top - 6, P.ink);
    rect(ctx, x, top + 6, 2, FLOOR_Y - top - 6, P.stand);
  }
  rect(ctx, x0 - 3, top - 1, x1 - x0 + 6, 9, P.ink);
  rect(ctx, x0 - 2, top + 4, x1 - x0 + 4, 3, P.bezel);
  rect(ctx, x0 - 2, top + 4, x1 - x0 + 4, 1, P.bezelHi);
};

/** Stations: code terminal, test arch, review lamp; plus the release gate post. */
const drawStations = (ctx: CanvasRenderingContext2D, l: Layout) => {
  const top = l.belt.top;
  // code terminal on a pole
  const cx = l.stations.code - 14;
  rect(ctx, cx + 4, top - 14, 2, 14, P.ink);
  rect(ctx, cx - 1, top - 26, 12, 12, P.ink);
  rect(ctx, cx, top - 25, 10, 10, P.bezel);
  // test arch
  const tx = l.stations.test;
  rect(ctx, tx - 13, top - 22, 4, 22, P.ink);
  rect(ctx, tx + 9, top - 22, 4, 22, P.ink);
  rect(ctx, tx - 13, top - 24, 26, 4, P.ink);
  rect(ctx, tx - 12, top - 21, 2, 21, P.agentTestDark);
  rect(ctx, tx + 10, top - 21, 2, 21, P.agentTestDark);
  rect(ctx, tx - 12, top - 23, 24, 2, P.agentTestDark);
  rect(ctx, tx - 12, top - 23, 24, 1, P.agentTest);
  // review lamp: arm + magnifier
  const rx = l.stations.review + 13;
  rect(ctx, rx, top - 18, 2, 18, P.ink);
  line(ctx, rx + 1, top - 18, rx - 8, top - 24, P.ink, 2);
  rect(ctx, rx - 13, top - 27, 9, 6, P.ink);
  rect(ctx, rx - 12, top - 26, 7, 4, P.agentReviewDark);
  // gate post
  const gx = l.gateX;
  rect(ctx, gx + 3, top - 14, 5, 14, P.ink);
  rect(ctx, gx + 4, top - 13, 3, 13, P.warn);
  for (let yy = top - 12; yy < top; yy += 4) rect(ctx, gx + 4, yy, 3, 2, P.ink);
};

const drawPortalFrame = (ctx: CanvasRenderingContext2D, l: Layout) => {
  const { x, y, w, h } = l.portal;
  rect(ctx, x - 2, y - 2, w + 4, h + 2, P.ink);
  rect(ctx, x - 1, y - 1, w + 2, h + 1, P.lampMetal);
  rect(ctx, x - 1, y - 1, w + 2, 1, P.lampHi);
  rect(ctx, x + 2, y + 2, w - 4, h - 2, P.ink);
  // sign
  const sw = textWidth("STORE") + 6;
  const sx = x + Math.floor((w - sw) / 2);
  rect(ctx, sx - 1, y - 11, sw + 2, 9, P.ink);
  rect(ctx, sx, y - 10, sw, 7, P.okDark);
  drawText(ctx, "STORE", sx + 3, y - 9, P.modal);
};

const drawBoard = (ctx: CanvasRenderingContext2D, l: Layout) => {
  const { x, y, w, h } = l.board;
  rect(ctx, x - 1, y - 1, w + 2, h + 2, P.ink);
  rect(ctx, x, y, w, h, P.bezel);
  rect(ctx, x + 2, y + 2, w - 4, h - 4, P.screenOff);
  drawText(ctx, "SHIPPED", x + 4, y + 4, P.codeDim);
  // shelf for shipped app icons
  const s = l.shelf;
  rect(ctx, s.x - 2, s.y + 9, s.slot * 4 + 2, 2, P.deskTopHi);
  rect(ctx, s.x - 2, s.y + 11, s.slot * 4 + 2, 1, P.deskShade);
  for (let i = 0; i < 4; i++) {
    rect(ctx, s.x + i * s.slot + 1, s.y + 1, 9, 8, P.wallLine);
  }
};

const drawPendant = (ctx: CanvasRenderingContext2D, x: number) => {
  rect(ctx, x, 6, 1, 14, P.ink);
  rect(ctx, x - 4, 20, 9, 3, P.ink);
  rect(ctx, x - 3, 20, 7, 1, P.lampHi);
  rect(ctx, x - 2, 23, 5, 1, isDay() ? P.lampHi : P.bulb);
  if (!isDay()) {
    translucent(ctx, P.warmLight, 0.06, () => {
      for (let j = 0; j < 34; j++)
        ctx.fillRect(x - 3 - Math.floor(j * 0.45), 24 + j, 7 + Math.floor(j * 0.9), 1);
    });
  }
};

export const drawFactoryStatic = (ctx: CanvasRenderingContext2D, l: Layout) => {
  drawWall(ctx, l);
  drawFloor(ctx, l);
  drawWindow(ctx, l);
  drawPendant(ctx, l.stations.code);
  drawPoster(ctx);
  drawExtinguisher(ctx);
  drawRack(ctx);
  drawPipes(ctx, l);
  drawBoard(ctx, l);
  drawPortalFrame(ctx, l);
  drawBoothShell(ctx, l);
  drawBeltFrame(ctx, l);
  drawStations(ctx, l);
};

/* ───────────── live parts ───────────── */

/** Belt surface; `offset` follows the item so the rubber moves with it. */
export const drawBelt = (ctx: CanvasRenderingContext2D, l: Layout, offset: number) => {
  const { x0, x1, top } = l.belt;
  rect(ctx, x0 - 2, top, x1 - x0 + 4, 4, P.chairDark);
  rect(ctx, x0 - 2, top, x1 - x0 + 4, 1, P.chairHi);
  const o = ((Math.round(offset) % 6) + 6) % 6;
  for (let x = x0 - 2 + o; x < x1 + 2; x += 6) rect(ctx, x, top + 1, 1, 3, P.ink);
  // end rollers turning
  for (const rx of [x0 - 1, x1 + 1]) {
    rect(ctx, rx - 2, top, 4, 4, P.lampMetal);
    px(ctx, rx - 1 + (o % 2), top + 1 + (o % 2), P.lampHi);
  }
};

export const drawWindowLife = (ctx: CanvasRenderingContext2D, l: Layout, t: number) => {
  const { x, y, w, h } = l.window;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  if (isDay()) {
    for (let i = 0; i < 2; i++) {
      const cx = x - 12 + ((t * (2 + i) + i * 23) % (w + 24));
      const cy = y + 3 + i * 6;
      rect(ctx, cx, cy + 1, 10, 2, P.star);
      rect(ctx, cx + 2, cy, 5, 1, P.star);
    }
  } else {
    for (let i = 0; i < 6; i++) {
      const sx = x + 1 + Math.floor(rand(i, 41) * (w - 12));
      const sy = y + 1 + Math.floor(rand(i, 43) * 8);
      if ((t * 0.7 + rand(i, 47) * 3) % 3 < 2.4) px(ctx, sx, sy, P.star);
    }
  }
  ctx.restore();
};

/** Swirling portal; flares when something ships. */
export const drawPortalLife = (
  ctx: CanvasRenderingContext2D,
  l: Layout,
  t: number,
  flare: number,
) => {
  const { x, y, w, h } = l.portal;
  const ix = x + 2;
  const iy = y + 2;
  const iw = w - 4;
  const ih = h - 2;
  const colors = [P.okDark, P.ok, P.codeFn, P.agentReview];
  for (let i = 0; i < 5; i++) {
    const phase = (t * 1.4 + i / 5) % 1;
    const inset = Math.floor(phase * (iw / 2 - 1));
    const c = colors[i % colors.length];
    ctx.save();
    ctx.globalAlpha = 0.35 + 0.65 * (1 - phase);
    rect(ctx, ix + inset, iy + inset, iw - inset * 2, 1, c);
    rect(ctx, ix + inset, iy + ih - 1 - inset, iw - inset * 2, 1, c);
    rect(ctx, ix + inset, iy + inset, 1, ih - inset * 2, c);
    rect(ctx, ix + iw - 1 - inset, iy + inset, 1, ih - inset * 2, c);
    ctx.restore();
  }
  if (flare > 0) {
    translucent(ctx, P.modal, flare * 0.8, () => ctx.fillRect(ix, iy, iw, ih));
    translucent(ctx, P.ok, flare * 0.25, () => ctx.fillRect(x - 8, y - 4, w + 16, h + 4));
  }
  // beacon on top of the sign
  const on = flare > 0 ? Math.floor(t * 12) % 2 === 0 : Math.floor(t * 1.5) % 2 === 0;
  const bx = x + Math.floor(w / 2) - 1;
  rect(ctx, bx - 1, y - 15, 4, 4, P.ink);
  rect(ctx, bx, y - 14, 2, 2, on ? P.accent : P.accentDark);
  if (on && !isDay()) translucent(ctx, P.accent, 0.15, () => ctx.fillRect(bx - 4, y - 18, 10, 9));
};

const DIGITS_SCALE = 2;
export const drawBoardLife = (
  ctx: CanvasRenderingContext2D,
  l: Layout,
  count: number,
  bump: number,
) => {
  const { x, y, w } = l.board;
  const text = String(count);
  ctx.save();
  ctx.translate(x + w - 8 - textWidth(text) * DIGITS_SCALE, y + 6 - (bump > 0 ? 1 : 0));
  ctx.scale(DIGITS_SCALE, DIGITS_SCALE);
  drawText(ctx, text, 0, 0, bump > 0 ? P.modal : P.ok);
  ctx.restore();
  // little progress ticks: one per app in the loop
  for (let i = 0; i < 4; i++)
    rect(ctx, x + 4 + i * 6, y + 13, 4, 2, i < count ? P.ok : P.screenLine);
};

/** Release gate arm: 0 = closed across the belt, 1 = raised. */
export const drawGate = (ctx: CanvasRenderingContext2D, l: Layout, open: number) => {
  const px0 = l.gateX + 5;
  const py0 = l.belt.top - 12;
  const ang = Math.PI - open * (Math.PI / 2) * 0.95;
  const len = 16;
  const ex = px0 + Math.cos(ang) * len;
  const ey = py0 - Math.sin(ang) * len;
  line(ctx, px0, py0, ex, ey, P.ink, 4);
  line(ctx, px0, py0, ex, ey, P.modal, 2);
  // red bands on the arm
  for (let i = 4; i < len; i += 5) {
    px(ctx, px0 + Math.cos(ang) * i, py0 - Math.sin(ang) * i, P.accent);
  }
  rect(ctx, px0 - 2, py0 - 2, 4, 4, P.ink);
  px(ctx, px0 - 1, py0 - 1, P.accent);
};

/** Code terminal screen next to the code station. */
export const drawCodeScreen = (
  ctx: CanvasRenderingContext2D,
  l: Layout,
  t: number,
  active: boolean,
) => {
  const x = l.stations.code - 14;
  const y = l.belt.top - 25;
  rect(ctx, x + 1, y + 1, 8, 8, P.screen);
  if (!active) {
    if (t % 1 < 0.5) rect(ctx, x + 2, y + 7, 2, 1, P.codeDim);
    return;
  }
  const colors = [P.agentCode, P.codeFn, P.codeText, P.codeKey];
  const first = Math.floor(t * 6);
  for (let r = 0; r < 4; r++) {
    const n = first + r;
    const len = 2 + Math.floor(rand(n, 2) * 5);
    rect(ctx, x + 2 + (n % 2), y + 2 + r * 2, len, 1, colors[n % colors.length]);
  }
};

/** Test arch scanning beam. */
export const drawTestBeam = (
  ctx: CanvasRenderingContext2D,
  l: Layout,
  t: number,
  power: number,
  alarm: boolean,
) => {
  if (power <= 0) return;
  const x = l.stations.test;
  const top = l.belt.top;
  const c = alarm ? P.accent : P.agentTest;
  translucent(ctx, c, 0.18 * power, () => ctx.fillRect(x - 10, top - 20, 20, 20));
  const sy = top - 20 + Math.floor((t * 40) % 20);
  translucent(ctx, c, 0.9 * power, () => ctx.fillRect(x - 10, sy, 20, 1));
};

/** Review magnifier glow. */
export const drawReviewLamp = (ctx: CanvasRenderingContext2D, l: Layout, power: number) => {
  const rx = l.stations.review + 13;
  const top = l.belt.top;
  rect(ctx, rx - 12, top - 26, 7, 4, power > 0 ? P.agentReview : P.agentReviewDark);
  if (power > 0) {
    translucent(ctx, P.agentReview, 0.14 * power, () => {
      for (let j = 0; j < 20; j++)
        ctx.fillRect(rx - 11 - Math.floor(j * 0.35), top - 21 + j, 5 + Math.floor(j * 0.7), 1);
    });
  }
};

/** Booth console front (drawn over his lap) and the lever. */
export const drawConsole = (ctx: CanvasRenderingContext2D, l: Layout, t: number) => {
  const { x, w } = l.booth;
  const y = l.console.y;
  rect(ctx, x + 3, y - 1, w - 6, 9, P.ink);
  rect(ctx, x + 4, y, w - 8, 7, P.lampMetal);
  rect(ctx, x + 4, y, w - 8, 1, P.lampHi);
  // buttons + tiny status lights
  for (let i = 0; i < 6; i++) {
    const on = Math.floor(t * 3 + i) % 4 !== 0;
    px(ctx, x + 8 + i * 4, y + 3, on ? [P.ok, P.warn, P.codeFn][i % 3] : P.ink);
  }
  // glass reflections over the booth window
  ctx.save();
  ctx.globalAlpha = isDay() ? 0.25 : 0.12;
  line(ctx, x + 10, l.booth.y + 8, x + 2, l.booth.y + 18, P.modal, 2);
  line(ctx, x + w - 12, l.booth.y + 8, x + w - 22, l.booth.y + 22, P.modal, 1);
  ctx.restore();
};

/** Handle position for a lever angle: 0 = up (ready), 1 = pulled all the way down. */
export const leverHandle = (l: Layout, pulled: number) => {
  const ang = -Math.PI / 2 + pulled * (Math.PI * 0.62);
  return {
    ex: Math.round(l.lever.x + Math.cos(ang) * 13),
    ey: Math.round(l.lever.y + Math.sin(ang) * 13),
  };
};

export const drawLever = (ctx: CanvasRenderingContext2D, l: Layout, pulled: number) => {
  const { x, y } = l.lever;
  const { ex, ey } = leverHandle(l, pulled);
  rect(ctx, x - 3, y - 1, 7, 3, P.ink);
  line(ctx, x, y, ex, ey, P.ink, 3);
  line(ctx, x, y, ex, ey, P.lampHi, 1);
  rect(ctx, ex - 2, ey - 2, 5, 5, P.ink);
  rect(ctx, ex - 1, ey - 1, 3, 3, P.accent);
  px(ctx, ex - 1, ey - 1, P.accentHi);
  return { ex, ey };
};

/** EV sign on the booth roof. */
export const drawBoothSign = (ctx: CanvasRenderingContext2D, l: Layout, t: number) => {
  const x = l.booth.x + Math.floor(l.booth.w / 2) - 13;
  const y = l.booth.y + 1;
  const off = t % 9 > 5.1 && t % 9 < 5.2;
  const color = off ? P.accentDark : P.accentHi;
  const tube = (cells: Array<string>, ox: number) =>
    cells.forEach((row, j) => {
      [...row].forEach((c, i) => {
        if (c === "#") rect(ctx, x + ox + i * 2, y + j, 2, 1, color);
      });
    });
  tube(["####", "#...", "###.", "#...", "####"], 0);
  tube(["#...#", "#...#", ".#.#.", ".#.#.", "..#.."], 10);
  rect(ctx, x + 22, y + 4, 2, 1, color);
  if (!off && !isDay()) translucent(ctx, P.accent, 0.12, () => ctx.fillRect(x - 3, y - 2, 30, 9));
};
