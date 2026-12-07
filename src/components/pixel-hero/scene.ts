import { drawAgents, drawHearts } from "./agents";
import { type Arm, characterSprites, drawCharacter, type Pose } from "./character";
import { drawBurst, drawCheckStamp, drawConfetti, drawSteam } from "./effects";
import {
  drawBelt,
  drawBoardLife,
  drawBoothSign,
  drawCodeScreen,
  drawConsole,
  drawFactoryStatic,
  drawGate,
  drawLever,
  drawPortalLife,
  drawReviewLamp,
  drawTestBeam,
  drawWindowLife,
  leverHandle,
} from "./factory";
import { drawText, textWidth } from "./font";
import { drawAppIcon, drawBug, drawItem, type ItemStage } from "./items";
import { type Layout, makeLayout } from "./layout";
import { P, type SceneTheme, setSceneTheme } from "./palette";
import { easeBack, easeInOut, lerp, rect, span } from "./pixels";
import {
  APPS,
  type AppId,
  BUGGY,
  CYCLE,
  cycleOf,
  LOOP,
  REACTIONS,
  shippedCount,
  U,
} from "./timeline";

/* ───────────── the item on the line ───────────── */

type Item = {
  x: number;
  y: number;
  stage: ItemStage;
  scale: number;
  tilt: number;
  visible: boolean;
};

const itemAt = (u: number, l: Layout): Item => {
  const { intake, beltY, stations, gateX, portal } = l;
  const stage: ItemStage =
    u < 1.9 ? "spec" : u < 3.05 ? "module" : u < 3.75 ? "tested" : u < U.pack ? "reviewed" : "box";
  const base = { y: beltY, stage, scale: 1, tilt: 0, visible: true };
  if (u < U.drop[1]) {
    const p = span(u, U.drop[0], U.drop[1]);
    const tilt = Math.round(Math.sin(p * 9) * 2);
    return { ...base, x: intake.x, y: lerp(intake.mouthY + 4, beltY, p * p), tilt };
  }
  const segment = (from: number, to: number, a: number, b: number) =>
    lerp(from, to, easeInOut(span(u, a, b)));
  if (u < U.code[1])
    return { ...base, x: segment(intake.x, stations.code, U.toCode[0], U.toCode[1]) };
  if (u < U.test[1])
    return { ...base, x: segment(stations.code, stations.test, U.toTest[0], U.toTest[1]) };
  if (u < U.review[1])
    return { ...base, x: segment(stations.test, stations.review, U.toReview[0], U.toReview[1]) };
  if (u < U.toPortal[0])
    return { ...base, x: segment(stations.review, gateX - 8, U.toGate[0], U.toGate[1]) };
  // accelerates into the portal and shrinks away
  const p = span(u, U.toPortal[0], U.toPortal[1]);
  const x = lerp(gateX - 8, portal.x + portal.w / 2, p * p);
  const scale = 1 - span(u, U.toPortal[1] - 0.2, U.toPortal[1]);
  return { ...base, x, scale, visible: u < U.toPortal[1] };
};

/** Total distance the belt has carried items, so its texture moves with them. */
const beltOffset = (k: number, item: Item, l: Layout) => k * 300 + Math.max(0, item.x - l.intake.x);

const bugAt = (k: number, u: number, l: Layout) => {
  if (!BUGGY.includes(k) || u < 2.7 || u > 2.98) return null;
  const p = span(u, 2.7, 2.88);
  return { x: lerp(l.stations.test + 2, l.stations.test + 12, p), y: l.beltY - 1 };
};

/* ───────────── Enderson in the booth ───────────── */

const ON_DESK_L: Arm = [-10, -2, -6, -3];
const ON_DESK_R: Arm = [9, -2, 5, -3];
const UP_L: Arm = [-9, -13, -11, -19];
const UP_R: Arm = [8, -13, 10, -19];

/** Arm that reaches a world point (hand) from the hip, with a bent elbow. */
const reach = (hipX: number, hipY: number, hx: number, hy: number, side: -1 | 1): Arm => {
  const sx = side < 0 ? -6 : 5;
  const dx = hx - hipX;
  const dy = hy - hipY;
  return [
    Math.round((sx + dx) / 2 + side * 2),
    Math.round((-8 + dy) / 2 + 3),
    Math.round(dx),
    Math.round(dy),
  ];
};

type Booth = { pose: Pose; lever: number; mugOnConsole: boolean };

const boothActor = (t: number, l: Layout): Booth => {
  const { k, u } = cycleOf(t);
  const { x: sx, y: sy } = l.seat;
  const reaction = REACTIONS[k];
  const pull = span(u, U.pull[0], U.pull[1]);
  const lever = u < U.pull[0] ? 0 : u < 5.2 ? easeInOut(pull) : 1 - easeInOut(span(u, 5.2, 5.55));
  const base: Pose = {
    view: "front",
    x: sx,
    y: sy,
    legs: { kind: "none" },
    armL: ON_DESK_L,
    armR: ON_DESK_R,
  };

  // working: typing, following the item with his eyes, the odd sip of coffee
  if (u < U.stand[0] || u >= U.react[1]) {
    const f = Math.floor(t * 8) % 2;
    const sipping = k % 2 === 0 && u > 0.15 && u < 0.85;
    const look: Pose["headTurn"] =
      u > 1.15 && u < 2.1 ? "left" : u > 3.45 && u < 3.95 ? "right" : undefined;
    if (sipping) {
      return {
        pose: { ...base, armR: [9, -6, 4, -15], mugIn: "R", headTurn: undefined, headDy: -1 },
        lever,
        mugOnConsole: false,
      };
    }
    return {
      pose: {
        ...base,
        headTurn: look,
        armL: [ON_DESK_L[0], ON_DESK_L[1], ON_DESK_L[2], ON_DESK_L[3] - f],
        armR: [ON_DESK_R[0], ON_DESK_R[1], ON_DESK_R[2], ON_DESK_R[3] - (1 - f)],
      },
      lever,
      mugOnConsole: true,
    };
  }
  // the release prompt: he stands, grabs the lever with both hands and hangs on it
  if (u < U.react[0]) {
    const rise = easeInOut(span(u, U.stand[0], U.stand[1]));
    const lean = easeInOut(span(u, U.grab[0], U.grab[1]));
    const hipX = Math.round(sx + lean * 8);
    const hang = Math.round(pull * 4);
    const hipY = Math.round(sy - rise * 3 + hang);
    const handle = leverHandle(l, lever);
    const holding = u >= U.grab[0] + 0.12;
    const armR = holding ? reach(hipX, hipY, handle.ex, handle.ey, 1) : base.armR;
    const armL = holding ? reach(hipX, hipY, handle.ex - 2, handle.ey + 1, -1) : base.armL;
    return {
      pose: {
        ...base,
        x: hipX,
        y: hipY,
        armL,
        armR,
        headTurn: lean > 0.3 ? "right" : undefined,
        grin: pull >= 1,
      },
      lever,
      mugOnConsole: true,
    };
  }
  // celebrate, a different way for each app
  const r = span(u, U.react[0], U.react[1]);
  const settle = Math.round(lerp(8, 0, easeInOut(span(u, U.react[0], U.react[0] + 0.2))));
  const beat = Math.floor(t * 6) % 2;
  const hipX = sx + settle;
  if (reaction === "cheer") {
    return {
      pose: { ...base, x: hipX, y: sy - beat, armL: UP_L, armR: UP_R, grin: true },
      lever,
      mugOnConsole: true,
    };
  }
  if (reaction === "fist") {
    const pump: Arm = beat ? [9, -12, 9, -19] : [9, -8, 8, -13];
    return { pose: { ...base, x: hipX, armR: pump, grin: true }, lever, mugOnConsole: true };
  }
  if (reaction === "sip") {
    const up = r > 0.2 && r < 0.85;
    return {
      pose: {
        ...base,
        x: hipX,
        armR: up ? [9, -6, 4, -15] : [9, -5, 7, -10],
        mugIn: "R",
        headDy: up ? -1 : 0,
        grin: !up,
      },
      lever,
      mugOnConsole: false,
    };
  }
  // dance: alternating arms and a sway
  const sway = beat ? 1 : -1;
  return {
    pose: {
      ...base,
      x: hipX + sway,
      armL: beat ? UP_L : ON_DESK_L,
      armR: beat ? ON_DESK_R : UP_R,
      grin: true,
    },
    lever,
    mugOnConsole: true,
  };
};

/* ───────────── release prompt on the booth glass ───────────── */

const drawPrompt = (ctx: CanvasRenderingContext2D, l: Layout, app: AppId, u: number) => {
  const open = u >= U.modal && u < 5.35;
  if (!open) return;
  const { x, y, w, h } = l.modal;
  const pop = easeBack(span(u, U.modal, U.modal + 0.25));
  const close = span(u, 5.15, 5.35);
  const sh = Math.max(1, Math.round(h * pop * (1 - close)));
  const top = y + Math.round((h - sh) / 2);
  rect(ctx, x - 1, top - 1, w + 2, sh + 2, P.ink);
  rect(ctx, x, top, w, sh, P.modal);
  if (sh < h - 2) return;
  rect(ctx, x, y, w, 3, P.modalTitle);
  drawAppIcon(ctx, app, x + Math.floor((w - 8) / 2), y + 4);
  const shipped = u >= U.ship;
  const label = shipped ? "LIVE" : "SHIP?";
  const blink = !shipped && Math.floor(u * 6) % 2 === 0;
  drawText(
    ctx,
    label,
    x + Math.floor((w - textWidth(label)) / 2),
    y + 13,
    shipped ? P.okDark : blink ? P.accentDark : P.modalText,
  );
};

/* ───────────── public API ───────────── */

export type Scene = {
  render: (t: number) => void;
  /** Night room for the dark site theme, daylight for the light one. */
  setTheme: (theme: SceneTheme) => void;
  readonly width: number;
  readonly height: number;
};

export const createScene = (
  canvas: HTMLCanvasElement,
  initialTheme: SceneTheme = "night",
): Scene => {
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("2D canvas unavailable");
  const l = makeLayout();
  canvas.width = l.w;
  canvas.height = l.h;
  const room = document.createElement("canvas");
  room.width = l.w;
  room.height = l.h;
  const rctx = room.getContext("2d");
  let theme = initialTheme;
  const bake = () => {
    setSceneTheme(theme);
    if (!rctx) return;
    rctx.imageSmoothingEnabled = false;
    rctx.clearRect(0, 0, l.w, l.h);
    drawFactoryStatic(rctx, l);
  };
  bake();

  const render = (time: number) => {
    const t = ((time % LOOP) + LOOP) % LOOP;
    setSceneTheme(theme);
    const { k, u, app } = cycleOf(t);
    const cycleStart = k * CYCLE;
    const item = itemAt(u, l);
    const bug = bugAt(k, u, l);
    const booth = boothActor(t, l);
    const gate =
      u < U.pull[0] + 0.05
        ? 0
        : u < 5.3
          ? easeInOut(span(u, U.pull[0] + 0.05, U.ship + 0.05))
          : 1 - span(u, 5.3, 5.6);
    const flare =
      u > U.toPortal[1] - 0.15 && u < U.toPortal[1] + 0.35
        ? 1 - span(u, U.toPortal[1], U.toPortal[1] + 0.35)
        : 0;
    const shake = u >= U.pull[1] && u < U.pull[1] + 0.12 ? (Math.floor(t * 40) % 2 ? 1 : -1) : 0;

    ctx.imageSmoothingEnabled = false;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, l.w, l.h);
    ctx.translate(0, shake);
    ctx.drawImage(room, 0, 0);

    drawWindowLife(ctx, l, t);
    drawBoothSign(ctx, l, t);
    drawBoardLife(ctx, l, shippedCount(t), u >= U.toPortal[1] && u < U.toPortal[1] + 0.25 ? 1 : 0);
    // shipped icons on the shelf (the current one lands at the end of its flight)
    const landed = k + (u >= U.shelf[1] ? 1 : 0);
    for (let i = 0; i < landed; i++)
      drawAppIcon(ctx, APPS[i], l.shelf.x + i * l.shelf.slot + 1, l.shelf.y + 1);

    // station machinery
    drawCodeScreen(ctx, l, t, u > U.code[0] && u < U.code[1] + 0.3);
    drawPortalLife(ctx, l, t, flare);
    drawBelt(ctx, l, beltOffset(k, item, l));

    // the product
    if (item.visible) drawItem(ctx, item.stage, app, item.x, item.y, item.scale, item.tilt);
    if (bug) drawBug(ctx, bug.x, bug.y, t);
    drawTestBeam(ctx, l, t, u > U.test[0] && u < U.test[1] ? 1 : 0, bug !== null);
    drawReviewLamp(ctx, l, u > U.review[0] - 0.1 && u < U.review[1] + 0.1 ? 1 : 0);
    drawGate(ctx, l, gate);

    // transformation puffs at each station
    drawBurst(
      ctx,
      t,
      cycleStart + 1.9,
      l.stations.code,
      l.beltY - 6,
      10,
      21,
      [P.agentCode, P.modal, P.warn],
      0.5,
    );
    drawBurst(
      ctx,
      t,
      cycleStart + 3.05,
      l.stations.test,
      l.beltY - 6,
      10,
      22,
      [P.ok, P.agentTest, P.modal],
      0.5,
    );
    drawBurst(
      ctx,
      t,
      cycleStart + U.pack,
      l.stations.review,
      l.beltY - 6,
      12,
      23,
      [P.agentReview, P.deskTopHi, P.modal],
      0.5,
    );
    if (bug === null && BUGGY.includes(k)) {
      drawBurst(
        ctx,
        t,
        cycleStart + 2.97,
        l.stations.test + 12,
        l.beltY - 3,
        12,
        24,
        [P.accent, P.warn, P.modal],
        0.5,
      );
    }

    // Enderson in the booth
    const { pose, lever, mugOnConsole } = booth;
    const mugX = l.seat.x - 17;
    const mugY = l.console.y - 6;
    drawCharacter(ctx, pose);
    drawConsole(ctx, l, t);
    if (mugOnConsole) {
      ctx.drawImage(characterSprites().mug, mugX, mugY);
      drawSteam(ctx, mugX + 2, mugY - 1, t);
    } else if (pose.mugIn) {
      drawSteam(ctx, pose.x + 4, pose.y - 22, t, true);
    }
    drawLever(ctx, l, lever);
    drawPrompt(ctx, l, app, u);

    // the agents at their stations
    drawAgents(ctx, l, t, item.visible ? item : null, bug);

    // release feedback
    const handle = leverHandle(l, 1);
    drawBurst(
      ctx,
      t,
      cycleStart + U.pull[1],
      handle.ex,
      handle.ey,
      14,
      31,
      [P.warn, P.accent, P.modal],
      0.6,
    );
    drawBurst(
      ctx,
      t,
      cycleStart + U.ship + 0.05,
      l.gateX,
      l.beltY - 14,
      18,
      32,
      [P.ok, P.modal, P.warn],
      0.8,
    );
    drawCheckStamp(
      ctx,
      t,
      cycleStart + U.toPortal[1],
      l.portal.x + Math.floor(l.portal.w / 2),
      l.portal.y + 14,
    );
    drawConfetti(ctx, t, cycleStart + U.toPortal[1], l.portal.x + 6, l.portal.y, 26, l.w);
    drawHearts(ctx, l, t);
    // icon flies from the portal up to its slot on the shelf
    if (u >= U.shelf[0] && u < U.shelf[1]) {
      const p = easeInOut(span(u, U.shelf[0], U.shelf[1]));
      const fx = lerp(l.portal.x + 9, l.shelf.x + k * l.shelf.slot + 1, p);
      const fy = lerp(l.portal.y + 10, l.shelf.y + 1, p) - Math.sin(p * Math.PI) * 16;
      drawAppIcon(ctx, app, fx, fy);
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  };

  const setTheme = (next: SceneTheme) => {
    if (next === theme) return;
    theme = next;
    bake();
  };

  return { render, setTheme, width: l.w, height: l.h };
};
