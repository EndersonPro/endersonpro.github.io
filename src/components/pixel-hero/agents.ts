import { drawText, textWidth } from "./font";
import type { Layout } from "./layout";
import { P } from "./palette";
import { easeInOut, lerp, line, px, rand, rect, span, sprite } from "./pixels";
import { type AgentId, BUGGY, CALLS, cycleOf, U } from "./timeline";

/**
 * The three coding agents as hover-bots, one per station: code (orange),
 * test (teal) and review (violet). Positions are pure functions of time.
 */

type Mood = "idle" | "work" | "happy";
export type AgentState = { id: AgentId; x: number; y: number; mood: Mood; dir: number };

const COLORS: Record<AgentId, () => [string, string]> = {
  code: () => [P.agentCode, P.agentCodeDark],
  test: () => [P.agentTest, P.agentTestDark],
  review: () => [P.agentReview, P.agentReviewDark],
};

export const agentColor = (id: AgentId) => COLORS[id]()[0];

const spriteCache = new Map<AgentId, HTMLCanvasElement>();
const botSprite = (id: AgentId) => {
  const hit = spriteCache.get(id);
  if (hit) return hit;
  const [body, dark] = COLORS[id]();
  const c = sprite(
    [
      "....a....",
      "....k....",
      ".kkkkkkk.",
      "kHbbbbbbk",
      "kbvvvvvbk",
      "kbvvvvvbk",
      "kdbbbbbdk",
      ".kkkkkkk.",
    ],
    { k: P.ink, a: body, b: body, d: dark, H: P.modal, v: P.visor },
  );
  spriteCache.set(id, c);
  return c;
};

/** Where each agent is during a cycle. */
export const agentState = (id: AgentId, t: number, l: Layout): AgentState => {
  const { k, u } = cycleOf(t);
  const happy = u >= U.react[0] && u < U.react[1];
  if (id === "code") {
    const x = l.stations.code;
    const work = span(u, U.code[0] - 0.15, U.code[0]) - span(u, U.code[1] - 0.1, U.code[1]);
    return {
      id,
      x,
      y: lerp(58, 66, easeInOut(work)),
      mood: happy ? "happy" : work > 0 ? "work" : "idle",
      dir: 0,
    };
  }
  if (id === "test") {
    const x = l.stations.test;
    const buggy = BUGGY.includes(k);
    // on buggy cycles it swoops to the side to zap the bug
    const zap = buggy ? span(u, 2.75, 2.9) - span(u, 3.0, 3.15) : 0;
    const scanning = u >= U.test[0] && u < U.test[1];
    return {
      id,
      x: lerp(x - 22, x + 16, easeInOut(zap)),
      y: lerp(66, 68, easeInOut(zap)),
      mood: happy ? "happy" : scanning ? "work" : "idle",
      dir: zap > 0 ? -1 : 0,
    };
  }
  const x = l.stations.review;
  const work = span(u, U.review[0] - 0.15, U.review[0]) - span(u, U.review[1], U.review[1] + 0.15);
  return {
    id,
    x: x - 2,
    y: lerp(54, 62, easeInOut(work)),
    mood: happy ? "happy" : work > 0 ? "work" : "idle",
    dir: 0,
  };
};

export const drawBot = (ctx: CanvasRenderingContext2D, s: AgentState, t: number, seed: number) => {
  const bob = Math.round(Math.sin(t * 7 + seed * 2) * (s.mood === "happy" ? 2 : 1));
  const hop = s.mood === "happy" && Math.floor(t * 6 + seed) % 4 === 0 ? -2 : 0;
  const x = Math.round(s.x - 4);
  const y = Math.round(s.y - 4 + bob + hop);
  ctx.save();
  ctx.globalAlpha = 0.12;
  rect(ctx, x - 2, y - 1, 13, 11, agentColor(s.id));
  ctx.restore();
  ctx.drawImage(botSprite(s.id), x, y);
  if (Math.floor(t * 3 + seed) % 3 === 0) px(ctx, x + 4, y, P.modal);
  const look = Math.max(-1, Math.min(1, Math.round(s.dir)));
  const blink = (t * 1.3 + seed * 0.37) % 3 < 0.08;
  const eye = s.mood === "happy" ? P.ok : s.mood === "work" ? P.modal : P.codeFn;
  if (blink) {
    rect(ctx, x + 3, y + 5, 3, 1, eye);
  } else if (s.mood === "happy") {
    px(ctx, x + 2 + look, y + 5, eye);
    px(ctx, x + 3 + look, y + 4, eye);
    px(ctx, x + 5 + look, y + 4, eye);
    px(ctx, x + 6 + look, y + 5, eye);
  } else {
    rect(ctx, x + 3 + look, y + 4, 1, 2, eye);
    rect(ctx, x + 5 + look, y + 4, 1, 2, eye);
  }
  const f = Math.floor(t * 20 + seed) % 2;
  px(ctx, x + 2, y + 8, f ? P.warn : P.accent);
  px(ctx, x + 6, y + 8, f ? P.accent : P.warn);
  if (f) {
    px(ctx, x + 2, y + 9, P.accentDark);
    px(ctx, x + 6, y + 9, P.accentDark);
  }
};

const bubble = (
  ctx: CanvasRenderingContext2D,
  s: AgentState,
  text: string,
  age: number,
  l: Layout,
  alert: boolean,
) => {
  const w = textWidth(text) + 6;
  const rise = Math.min(2, Math.floor(age * 12));
  const x = Math.max(1, Math.min(l.w - w - 1, Math.round(s.x - w / 2)));
  const y = Math.round(s.y - 15 - rise);
  ctx.save();
  if (age > 0.6) ctx.globalAlpha = 1 - span(age, 0.6, 0.85);
  rect(ctx, x - 1, y - 1, w + 2, 9, P.ink);
  rect(ctx, x, y, w, 7, alert ? P.accent : P.modal);
  rect(ctx, x, y + 6, w, 1, alert ? P.accentDark : P.modalShade);
  rect(ctx, x, y, 1, 7, agentColor(s.id));
  const tx = Math.round(Math.max(x + 2, Math.min(x + w - 3, s.x)));
  rect(ctx, tx - 1, y + 8, 3, 1, P.ink);
  px(ctx, tx, y + 7, alert ? P.accent : P.modal);
  px(ctx, tx, y + 9, P.ink);
  drawText(ctx, text, x + 3, y + 1, alert ? P.modal : P.modalText);
  ctx.restore();
};

/** Code bits streaming from the coder into the item under it. */
const codeBits = (
  ctx: CanvasRenderingContext2D,
  s: AgentState,
  tx: number,
  ty: number,
  t: number,
) => {
  for (let i = 0; i < 5; i++) {
    const p = (t * 2 + i / 5) % 1;
    px(
      ctx,
      lerp(s.x, tx, p) + Math.sin(p * 9 + i) * 2,
      lerp(s.y + 5, ty, p),
      i % 2 ? P.agentCode : P.codeText,
    );
  }
};

export const drawAgents = (
  ctx: CanvasRenderingContext2D,
  l: Layout,
  t: number,
  item: { x: number; y: number } | null,
  bug: { x: number; y: number } | null,
) => {
  const { k, u } = cycleOf(t);
  const states = (["code", "test", "review"] as const).map((id) => agentState(id, t, l));
  const [code, test] = states;
  if (item && u > U.code[0] && u < U.code[1]) codeBits(ctx, code, item.x, item.y - 6, t);
  // zap laser at the bug
  if (bug && u > 2.88 && u < 3.0) {
    line(ctx, test.x - 4, test.y + 2, bug.x, bug.y - 2, P.accent, 1);
    line(ctx, test.x - 4, test.y + 3, bug.x, bug.y - 1, P.warn, 1);
  }
  states.forEach((s, i) => {
    drawBot(ctx, s, t, i);
  });
  const buggy = BUGGY.includes(k);
  for (const call of CALLS) {
    if (call.buggyOnly && !buggy) continue;
    const age = u - call.at;
    if (age < 0 || age > 0.85) continue;
    const s = states.find((a) => a.id === call.agent);
    if (s) bubble(ctx, s, call.text, age, l, call.text === "BUG!");
  }
};

/** Users react to each release: hearts float up from the portal. */
export const drawHearts = (ctx: CanvasRenderingContext2D, l: Layout, t: number) => {
  const { u } = cycleOf(t);
  const start = U.toPortal[1];
  const ox = l.portal.x + Math.floor(l.portal.w / 2);
  const oy = l.portal.y - 16;
  for (let i = 0; i < 6; i++) {
    const age = u - start - i * 0.12;
    if (age < 0 || age > 1.1) continue;
    const x = Math.round(ox + Math.sin(age * 5 + i) * 4 + (rand(i, 7) - 0.5) * 10);
    const y = Math.round(oy - age * 22);
    if (age > 0.8 && Math.floor(t * 20) % 2) continue;
    const c = i % 3 === 2 ? P.warn : P.heart;
    rect(ctx, x - 2, y, 2, 1, c);
    rect(ctx, x + 1, y, 2, 1, c);
    rect(ctx, x - 2, y + 1, 5, 1, c);
    rect(ctx, x - 1, y + 2, 3, 1, c);
    px(ctx, x, y + 3, c);
  }
};
