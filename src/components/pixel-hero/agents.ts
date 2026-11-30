import { drawText, textWidth } from "./font";
import type { Layout } from "./layout";
import { P } from "./palette";
import { easeInOut, lerp, px, rand, rect, span, sprite } from "./pixels";
import { type AgentId, LIVE_AT, T, TOOL_CALLS } from "./timeline";

/**
 * The three coding agents, drawn as small hover-bots that live in the server rack.
 * Each has a job and a colour: code (orange), test (teal), review (violet). Their
 * flight paths are keyframed so every frame stays a pure function of time.
 */

type Key = { at: number; x: number; y: number };
type Mood = "idle" | "work" | "happy";
export type AgentState = { id: AgentId; x: number; y: number; visible: boolean; mood: Mood; dir: number; scale: number };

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
		["....a....", "....k....", ".kkkkkkk.", "kHbbbbbbk", "kbvvvvvbk", "kbvvvvvbk", "kdbbbbbdk", ".kkkkkkk."],
		{ k: P.ink, a: body, b: body, d: dark, H: P.modal, v: P.visor },
	);
	spriteCache.set(id, c);
	return c;
};

const SPAWN_DELAY: Record<AgentId, number> = { code: 5.1, test: 5.3, review: 5.5 };

/** Keyframed flight plan for each agent. Holds are two keys at the same spot. */
const plan = (id: AgentId, l: Layout): Array<Key> => {
	const home = { x: l.rack.x + 7, y: l.rack.y - 5 };
	const spawn = SPAWN_DELAY[id];
	const station = {
		code: { x: l.monL.x + l.monL.w - 2, y: l.monL.y - 7 },
		test: { x: l.monR.x + l.monR.w + 1, y: l.monR.y - 6 },
		review: { x: l.whiteboard.x + l.whiteboard.w + 6, y: l.whiteboard.y + 20 },
	}[id];
	const gather = { code: { x: l.cx - 11, y: 29 }, test: { x: l.cx + 11, y: 29 }, review: { x: l.cx, y: 24 } }[id];
	const flank1 = {
		code: { x: l.modal1.x - 9, y: l.modal1.y + 3 },
		test: { x: l.modal1.x + l.modal1.w + 9, y: l.modal1.y + 3 },
		review: { x: l.cx - 18, y: 12 },
	}[id];
	const flank2 = {
		code: { x: l.modal2.x - 9, y: l.modal2.y + 3 },
		test: { x: l.modal2.x + l.modal2.w + 9, y: l.modal2.y + 3 },
		review: { x: l.cx - 26, y: 12 },
	}[id];
	const keys: Array<Key> = [
		{ at: spawn, x: home.x, y: home.y + 6 },
		{ at: spawn + 0.18, x: home.x, y: home.y },
		{ at: spawn + 0.75, ...station },
	];
	if (id === "review") {
		// reads the spec on the whiteboard, then reviews the diff on the main screen
		keys.push({ at: 7.5, ...station }, { at: 7.85, x: l.cx, y: l.monC.y - 10 }, { at: 9.0, x: l.cx, y: l.monC.y - 10 });
	} else {
		keys.push({ at: 9.0, ...station });
	}
	keys.push(
		{ at: 9.55, ...gather },
		{ at: 9.65, ...gather },
		{ at: 10.0, ...flank1 },
		{ at: 12.6, ...flank1 },
		{ at: 13.0, ...flank2 },
		{ at: 15.2, ...flank2 },
	);
	return keys;
};

const ORBIT: [number, number] = [15.3, 16.6];

export const agentState = (id: AgentId, t: number, l: Layout): AgentState => {
	const idx = id === "code" ? 0 : id === "test" ? 1 : 2;
	const keys = plan(id, l);
	const hidden: AgentState = { id, x: 0, y: 0, visible: false, mood: "idle", dir: 0, scale: 1 };
	if (t < keys[0].at || t > T.agentsHome[1]) return hidden;
	const happy =
		(t > T.modal1Close[0] && t < 12.6) || (t > LIVE_AT && t < T.agentsHome[0]) || (t > 7.3 && t < 9 && id !== "review");
	const working = t > keys[2].at && t < T.work[1];
	const mood: Mood = happy ? "happy" : working ? "work" : "idle";

	// celebration orbit around him
	if (t >= ORBIT[0] && t < ORBIT[1]) {
		const p = span(t, ORBIT[0], ORBIT[1]);
		const ang = p * Math.PI * 2 * 1.5 + (idx * Math.PI * 2) / 3;
		const enter = Math.min(1, (t - ORBIT[0]) / 0.3);
		const last = keys[keys.length - 1];
		const ox = l.cx + Math.cos(ang) * 30;
		const oy = 58 + Math.sin(ang) * 12;
		return { id, x: lerp(last.x, ox, enter), y: lerp(last.y, oy, enter), visible: true, mood: "happy", dir: -Math.sin(ang), scale: 1 };
	}
	// fly home and dive into the rack
	if (t >= ORBIT[1]) {
		const p = easeInOut(span(t, ORBIT[1], T.agentsHome[1] - 0.15));
		const ang = Math.PI * 2 * 1.5 + (idx * Math.PI * 2) / 3;
		const sx = l.cx + Math.cos(ang) * 30;
		const sy = 58 + Math.sin(ang) * 12;
		const hx = l.rack.x + 7;
		const hy = l.rack.y - 5;
		const dive = span(t, T.agentsHome[1] - 0.2, T.agentsHome[1]);
		return {
			id,
			x: lerp(sx, hx, p),
			y: lerp(sy, hy, p) - Math.sin(p * Math.PI) * 14 + dive * 8,
			visible: dive < 1,
			mood: "happy",
			dir: -1,
			scale: 1 - dive,
		};
	}
	// keyframed path with eased, slightly arcing flights
	let i = 0;
	while (i < keys.length - 2 && t > keys[i + 1].at) i++;
	const a = keys[i];
	const b = keys[i + 1];
	const p = easeInOut(span(t, a.at, b.at));
	const dist = Math.hypot(b.x - a.x, b.y - a.y);
	const x = lerp(a.x, b.x, p);
	const y = lerp(a.y, b.y, p) - Math.sin(p * Math.PI) * Math.min(12, dist * 0.12);
	return { id, x, y, visible: true, mood, dir: Math.sign(b.x - a.x) * (p > 0 && p < 1 ? 1 : 0), scale: 1 };
};

const drawBot = (ctx: CanvasRenderingContext2D, s: AgentState, t: number, seed: number) => {
	if (!s.visible) return;
	const bob = Math.round(Math.sin(t * 7 + seed * 2) * (s.mood === "happy" ? 2 : 1));
	const hop = s.mood === "happy" && Math.floor(t * 6 + seed) % 4 === 0 ? -1 : 0;
	const x = Math.round(s.x - 4);
	const y = Math.round(s.y - 4 + bob + hop);
	const img = botSprite(s.id);
	if (s.scale < 1) {
		const w = Math.max(1, Math.round(img.width * s.scale));
		const h = Math.max(1, Math.round(img.height * s.scale));
		ctx.drawImage(img, Math.round(s.x - w / 2), Math.round(s.y - h / 2), w, h);
		return;
	}
	// soft light the bot throws on the wall
	ctx.save();
	ctx.globalAlpha = 0.12;
	rect(ctx, x - 2, y - 1, 13, 11, agentColor(s.id));
	ctx.restore();
	ctx.drawImage(img, x, y);
	// antenna pulse
	if (Math.floor(t * 3 + seed) % 3 === 0) px(ctx, x + 4, y, P.modal);
	// eyes: look where they fly, blink now and then, beam when happy
	const look = Math.max(-1, Math.min(1, Math.round(s.dir)));
	const blink = (t * 1.3 + seed * 0.37) % 3 < 0.08;
	const eye = s.mood === "happy" ? P.ok : s.mood === "work" ? P.modal : P.codeFn;
	if (!blink) {
		if (s.mood === "happy") {
			// ^ ^
			px(ctx, x + 2 + look, y + 5, eye);
			px(ctx, x + 3 + look, y + 4, eye);
			px(ctx, x + 5 + look, y + 4, eye);
			px(ctx, x + 6 + look, y + 5, eye);
		} else {
			rect(ctx, x + 3 + look, y + 4, 1, 2, eye);
			rect(ctx, x + 5 + look, y + 4, 1, 2, eye);
		}
	} else {
		rect(ctx, x + 3, y + 5, 3, 1, eye);
	}
	// thrusters
	const f = Math.floor(t * 20 + seed) % 2;
	px(ctx, x + 2, y + 8, f ? P.warn : P.accent);
	px(ctx, x + 6, y + 8, f ? P.accent : P.warn);
	if (f) {
		px(ctx, x + 2, y + 9, P.accentDark);
		px(ctx, x + 6, y + 9, P.accentDark);
	}
};

/* ───────────── work effects ───────────── */

/** Code bits streaming from the coder into its monitor. */
const codeBits = (ctx: CanvasRenderingContext2D, s: AgentState, l: Layout, t: number) => {
	const tx = l.monL.x + l.monL.w / 2;
	const ty = l.monL.y + l.monL.h / 2;
	for (let i = 0; i < 5; i++) {
		const p = (t * 1.6 + i / 5) % 1;
		const x = lerp(s.x - 2, tx, p) + Math.sin(p * 9 + i) * 2;
		const y = lerp(s.y + 4, ty, p);
		px(ctx, x, y, i % 2 ? P.agentCode : P.codeText);
	}
};

/** The reviewer's scan beam sweeping over the main screen. */
const reviewBeam = (ctx: CanvasRenderingContext2D, s: AgentState, l: Layout, t: number) => {
	const m = l.monC;
	const sweep = m.y + 2 + Math.floor(((t * 14) % (m.h - 4)) | 0);
	ctx.save();
	ctx.fillStyle = P.agentReview;
	for (let y = s.y + 5; y < m.y + m.h - 2; y++) {
		const p = (y - s.y) / (m.y + m.h - s.y);
		const half = Math.round(2 + p * (m.w / 2 - 4));
		ctx.globalAlpha = 0.09;
		ctx.fillRect(Math.round(s.x - half), y, half * 2, 1);
	}
	ctx.globalAlpha = 0.7;
	ctx.fillRect(m.x + 3, sweep, m.w - 6, 1);
	ctx.restore();
};

/** Green ticks popping on the test monitor as specs pass. */
const testTicks = (ctx: CanvasRenderingContext2D, l: Layout, t: number) => {
	const m = l.monR;
	for (let i = 0; i < 3; i++) {
		const at = 6.6 + i * 0.3;
		if (t < at || t > at + 0.5) continue;
		const x = m.x + 6 + i * 8;
		const y = m.y - 3 - Math.floor((t - at) * 10);
		px(ctx, x, y + 1, P.ok);
		px(ctx, x + 1, y + 2, P.ok);
		px(ctx, x + 2, y + 1, P.ok);
		px(ctx, x + 3, y, P.ok);
	}
};

/* ───────────── bubbles, PR card, dispatch, hearts ───────────── */

const bubble = (ctx: CanvasRenderingContext2D, s: AgentState, text: string, age: number, l: Layout) => {
	const w = textWidth(text) + 6;
	const rise = Math.min(2, Math.floor(age * 12));
	let x = Math.round(s.x - w / 2);
	x = Math.max(1, Math.min(l.w - w - 1, x));
	const y = Math.round(s.y - 14 - rise);
	ctx.save();
	if (age > 0.9) ctx.globalAlpha = 1 - span(age, 0.9, 1.2);
	rect(ctx, x - 1, y - 1, w + 2, 9, P.ink);
	rect(ctx, x, y, w, 7, P.modal);
	rect(ctx, x, y + 6, w, 1, P.modalShade);
	rect(ctx, x, y, 1, 7, agentColor(s.id));
	// tail pointing at the bot
	const tx = Math.round(Math.max(x + 2, Math.min(x + w - 3, s.x)));
	rect(ctx, tx - 1, y + 8, 3, 1, P.ink);
	px(ctx, tx, y + 7, P.modal);
	px(ctx, tx, y + 9, P.ink);
	drawText(ctx, text, x + 3, y + 1, P.modalText);
	ctx.restore();
};

let cardCache: HTMLCanvasElement | null = null;
const prCard = () => {
	if (!cardCache) {
		const c = document.createElement("canvas");
		c.width = 15;
		c.height = 11;
		const ctx = c.getContext("2d");
		if (ctx) {
			rect(ctx, 0, 0, 15, 11, P.ink);
			rect(ctx, 1, 1, 13, 9, P.modal);
			rect(ctx, 1, 1, 13, 2, P.ok);
			drawText(ctx, "PR", 4, 4, P.modalText);
		}
		cardCache = c;
	}
	return cardCache;
};

export const drawAgents = (ctx: CanvasRenderingContext2D, l: Layout, t: number) => {
	const states = (["code", "test", "review"] as const).map((id) => agentState(id, t, l));
	const [code, , review] = states;

	// work effects behind the bots
	if (code.visible && code.mood !== "idle" && t < T.work[1] && t > 6.0) codeBits(ctx, code, l, t);
	if (review.visible && t > 7.85 && t < T.work[1]) reviewBeam(ctx, review, l, t);
	testTicks(ctx, l, t);

	// the three of them carry the finished PR to the middle
	if (t >= T.converge[0] + 0.3 && t < T.modal1 + 0.05) {
		const grow = span(t, T.converge[0] + 0.3, T.converge[1]);
		const card = prCard();
		const w = Math.max(3, Math.round(card.width * (0.4 + 0.6 * grow)));
		const h = Math.max(2, Math.round(card.height * (0.4 + 0.6 * grow)));
		ctx.drawImage(card, Math.round(l.cx - w / 2), Math.round(31 - h / 2), w, h);
	}

	states.forEach((s, i) => drawBot(ctx, s, t, i));

	// tool-call bubbles above whoever is calling
	for (const call of TOOL_CALLS) {
		const age = t - call.at;
		if (age < 0 || age > 1.2) continue;
		const s = states.find((a) => a.id === call.agent);
		if (s?.visible) bubble(ctx, s, call.text, age, l);
	}
};

/** He snaps his fingers at the rack: LEDs flare and the agents launch. */
export const drawDispatchFlash = (ctx: CanvasRenderingContext2D, l: Layout, t: number) => {
	const age = t - T.dispatch[0];
	if (age < 0 || age > 0.7) return;
	const r = l.rack;
	ctx.save();
	ctx.globalAlpha = 0.35 * (1 - age / 0.7);
	rect(ctx, r.x - 2, r.y - 2, r.w + 4, r.h + 2, P.codeFn);
	ctx.restore();
	for (let i = 0; i < 5; i++) {
		for (let j = 0; j < 3; j++) px(ctx, r.x + 4 + j * 3, r.y + 5 + i * 7, P.modal);
	}
};

/** Users react once the release is live: hearts float up from the phone. */
export const drawHearts = (ctx: CanvasRenderingContext2D, l: Layout, t: number) => {
	if (t < LIVE_AT + 0.4 || t > T.agentsHome[1] + 0.6) return;
	for (let i = 0; i < 9; i++) {
		const at = LIVE_AT + 0.4 + i * 0.2;
		const age = t - at;
		if (age < 0 || age > 1.4) continue;
		const x = Math.round(l.phone.x + 3 + Math.sin(age * 5 + i) * 3 + (rand(i, 7) - 0.5) * 6);
		const y = Math.round(l.phone.y - 3 - age * 18);
		if (age > 1.0 && Math.floor(t * 20) % 2) continue;
		const c = i % 3 === 2 ? P.warn : P.heart;
		rect(ctx, x - 2, y, 2, 1, c);
		rect(ctx, x + 1, y, 2, 1, c);
		rect(ctx, x - 2, y + 1, 5, 1, c);
		rect(ctx, x - 1, y + 2, 3, 1, c);
		px(ctx, x, y + 3, c);
	}
};
