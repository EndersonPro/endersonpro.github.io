import { drawText, textWidth } from "./font";
import type { Box } from "./layout";
import { P } from "./palette";
import { easeBack, line, px, rand, rect, span, sprite } from "./pixels";

/* ───────────── modals ───────────── */

export type ModalSpec = {
	box: Box;
	title: string;
	body: string;
	/** Primary button label and look. */
	button: { label: string; w: number; h: number; tone: "ok" | "ship" };
	secondary?: string;
	openAt: number;
	pressAt: number;
	closeAt: number;
	closeEnd: number;
};

const modalCache = new Map<string, HTMLCanvasElement>();

const renderModal = (m: ModalSpec, pressed: boolean, approved: boolean) => {
	const key = `${m.title}|${pressed}|${approved}`;
	const hit = modalCache.get(key);
	if (hit) return hit;
	const { w, h } = m.box;
	const c = document.createElement("canvas");
	c.width = w + 2;
	c.height = h + 3;
	const ctx = c.getContext("2d");
	if (!ctx) return c;
	// drop shadow + frame
	rect(ctx, 2, 3, w, h, "rgba(5,4,12,0.55)");
	rect(ctx, 0, 0, w, h, P.ink);
	rect(ctx, 1, 1, w - 2, h - 2, P.modal);
	rect(ctx, 1, h - 3, w - 2, 2, P.modalShade);
	// title bar
	rect(ctx, 1, 1, w - 2, 7, P.modalTitle);
	px(ctx, 3, 4, P.accent);
	px(ctx, 5, 4, P.warn);
	px(ctx, 7, 4, P.ok);
	drawText(ctx, m.title, w - 3 - textWidth(m.title), 2, P.codeDim);
	// body text
	drawText(ctx, m.body, Math.floor((w - textWidth(m.body)) / 2), 11, P.modalText);
	// buttons
	const b = m.button;
	const bx = m.secondary ? w - b.w - 5 : Math.floor((w - b.w) / 2);
	const by = h - b.h - 4;
	if (m.secondary) {
		const sw = textWidth(m.secondary) + 6;
		rect(ctx, 5, by, sw, b.h, P.modalShade);
		rect(ctx, 6, by + 1, sw - 2, b.h - 2, P.modal);
		drawText(ctx, m.secondary, 8, by + Math.floor((b.h - 5) / 2), P.codeDim);
	}
	const face = b.tone === "ok" ? P.ok : P.accent;
	const shade = b.tone === "ok" ? P.okDark : P.accentDark;
	const press = pressed ? 1 : 0;
	rect(ctx, bx, by + 1, b.w, b.h, P.ink);
	rect(ctx, bx, by + press, b.w, b.h - press, P.ink);
	rect(ctx, bx + 1, by + 1 + press, b.w - 2, b.h - 2 - press, approved ? P.ok : face);
	if (!pressed) rect(ctx, bx + 1, by + b.h - 2, b.w - 2, 1, shade);
	rect(ctx, bx + 1, by + 1 + press, b.w - 2, 1, b.tone === "ok" ? "#9df2bc" : P.accentHi);
	const label = approved ? "DONE" : b.label;
	drawText(
		ctx,
		label,
		bx + Math.floor((b.w - textWidth(label)) / 2),
		by + Math.floor((b.h - 5) / 2) + press,
		b.tone === "ok" || approved ? P.modalText : P.modal,
	);
	modalCache.set(key, c);
	return c;
};

/** Top-left of the primary button inside the modal box (for landing jumps). */
export const buttonTop = (m: ModalSpec) => {
	const b = m.button;
	const bx = m.secondary ? m.box.w - b.w - 5 : Math.floor((m.box.w - b.w) / 2);
	return { x: m.box.x + bx + Math.floor(b.w / 2), y: m.box.y + m.box.h - b.h - 4 };
};

export const drawModal = (ctx: CanvasRenderingContext2D, m: ModalSpec, t: number) => {
	if (t < m.openAt || t > m.closeEnd) return;
	const pressed = t >= m.pressAt && t < m.pressAt + 0.22;
	const approved = t >= m.pressAt + 0.22;
	const img = renderModal(m, pressed, approved);
	// pop in with overshoot, collapse into a line on close
	let sx = 1;
	let sy = 1;
	const open = span(t, m.openAt, m.openAt + 0.32);
	if (open < 1) {
		const e = easeBack(open);
		sx = 0.6 + 0.4 * e;
		sy = e;
	}
	if (t > m.closeAt) {
		const c = span(t, m.closeAt, m.closeEnd);
		sx = 1 + 0.12 * c;
		sy = Math.max(0.04, 1 - c);
	}
	// squash when the character lands on the button
	if (pressed) sy *= 0.94;
	const w = Math.max(2, Math.round(img.width * sx));
	const h = Math.max(1, Math.round(img.height * sy));
	const cx = m.box.x + Math.floor(m.box.w / 2);
	const cy = m.box.y + Math.floor(m.box.h / 2);
	ctx.drawImage(img, Math.round(cx - w / 2), Math.round(cy - h / 2), w, h);
};

/* ───────────── tool-call toasts ───────────── */

const checkSmall = () =>
	sprite(["....g", "...g.", "g.g..", ".g..."], {
		g: P.ok,
	});
let checkSmallCache: HTMLCanvasElement | null = null;

export const drawToast = (ctx: CanvasRenderingContext2D, x: number, y: number, text: string, t: number, at: number) => {
	const age = t - at;
	if (age < 0 || age > 1.6) return;
	const slide = Math.round((1 - Math.min(1, age / 0.15)) * -8);
	const w = textWidth(text) + 11;
	const fade = age > 1.3 ? span(age, 1.3, 1.6) : 0;
	ctx.save();
	if (fade > 0) ctx.globalAlpha = 1 - fade;
	rect(ctx, x + slide - 1, y - 1, w + 2, 9, P.ink);
	rect(ctx, x + slide, y, w, 7, "#121a36");
	rect(ctx, x + slide, y, 1, 7, P.codeFn);
	if (!checkSmallCache) checkSmallCache = checkSmall();
	const done = age > 0.35;
	if (done) ctx.drawImage(checkSmallCache, x + slide + 3, y + 1);
	else px(ctx, x + slide + 4 + (Math.floor(age * 12) % 3), y + 3, P.codeFn);
	drawText(ctx, text, x + slide + 9, y + 1, done ? P.codeText : P.codeDim);
	ctx.restore();
};

/* ───────────── particles ───────────── */

/** Radial sparkle burst, deterministic from (seed, t). */
export const drawBurst = (
	ctx: CanvasRenderingContext2D,
	t: number,
	at: number,
	x: number,
	y: number,
	count: number,
	seed: number,
	colors: Array<string>,
	power = 1,
) => {
	const age = t - at;
	if (age < 0 || age > 1.3) return;
	for (let i = 0; i < count; i++) {
		const life = 0.55 + rand(i, seed, 1) * 0.7;
		if (age > life) continue;
		const ang = -Math.PI * (0.05 + rand(i, seed, 2) * 0.9) + (rand(i, seed, 7) > 0.85 ? Math.PI * 0.5 : 0);
		const sp = (30 + rand(i, seed, 3) * 55) * power;
		const px0 = x + Math.cos(ang) * sp * age;
		const py0 = y + Math.sin(ang) * sp * age + 70 * age * age;
		// dithered fade-out near end of life
		if (age / life > 0.7 && rand(i, Math.floor(t * 24), seed) > 0.5) continue;
		const c = colors[i % colors.length];
		if (rand(i, seed, 4) > 0.72) {
			// four-point sparkle
			px(ctx, px0, py0, c);
			px(ctx, px0 - 1, py0, c);
			px(ctx, px0 + 1, py0, c);
			px(ctx, px0, py0 - 1, c);
			px(ctx, px0, py0 + 1, c);
		} else {
			rect(ctx, px0, py0, 1, 1, c);
		}
	}
};

/** Falling confetti with a two-frame flip. */
export const drawConfetti = (ctx: CanvasRenderingContext2D, t: number, at: number, x: number, y: number, count: number, w: number) => {
	const age = t - at;
	if (age < 0 || age > 2.6) return;
	const colors = [P.accent, P.ok, P.codeFn, P.warn, P.codeKey, P.modal];
	for (let i = 0; i < count; i++) {
		const vx = (rand(i, 91) - 0.5) * 140;
		const vy = -60 - rand(i, 92) * 70;
		const drag = 1 - Math.min(0.85, age * 0.55);
		const cx = x + vx * age * drag + Math.sin(age * 6 + i) * 3 * age;
		const cy = y + vy * age + 62 * age * age;
		if (cx < -2 || cx > w + 2) continue;
		if (age > 2.1 && rand(i, Math.floor(t * 20), 93) > 0.5) continue;
		const flip = Math.floor(age * 10 + i) % 2 === 0;
		rect(ctx, cx, cy, flip ? 2 : 1, flip ? 1 : 2, colors[i % colors.length]);
	}
};

/** Big approval check that stamps in and floats up. */
export const drawCheckStamp = (ctx: CanvasRenderingContext2D, t: number, at: number, x: number, y: number) => {
	const age = t - at;
	if (age < 0 || age > 1.1) return;
	const rise = Math.round(age * 10);
	const pop = age < 0.12 ? 2 : age < 0.2 ? 1 : 0;
	if (age > 0.8 && Math.floor(t * 24) % 2 === 0) return;
	const cx = x;
	const cy = y - rise;
	// ring
	const r = 7 + pop;
	for (let a = 0; a < 32; a++) {
		const ang = (a / 32) * Math.PI * 2;
		px(ctx, cx + Math.round(Math.cos(ang) * r), cy + Math.round(Math.sin(ang) * r), P.ok);
	}
	line(ctx, cx - 4, cy, cx - 1, cy + 3, P.ink, 3);
	line(ctx, cx - 1, cy + 3, cx + 4, cy - 3, P.ink, 3);
	line(ctx, cx - 4, cy, cx - 1, cy + 3, P.ok, 2);
	line(ctx, cx - 1, cy + 3, cx + 4, cy - 3, P.ok, 2);
};

/* ───────────── rocket + steam ───────────── */

let rocketCache: HTMLCanvasElement | null = null;
const rocket = () => {
	if (!rocketCache) {
		rocketCache = sprite(["..k..", ".kHk.", ".kmk.", "kmwmk", "kmmmk", "kmmmk", "kk.kk", "k...k"], {
			k: P.ink,
			m: P.modal,
			H: P.accentHi,
			w: P.codeFn,
		});
	}
	return rocketCache;
};

export const drawRocket = (ctx: CanvasRenderingContext2D, t: number, at: number, x: number, y: number) => {
	const age = t - at;
	if (age < 0 || age > 1.6) return;
	const lift = age < 0.25 ? 0 : (age - 0.25) ** 2 * 70;
	const shake = age < 0.25 ? (Math.floor(t * 30) % 2 ? 1 : 0) : 0;
	const rx = Math.round(x + shake + lift * 0.35);
	const ry = Math.round(y - lift);
	// exhaust trail
	for (let i = 0; i < 10; i++) {
		const tail = i * 2 + (Math.floor(t * 20) % 2);
		const c = i < 2 ? P.bulb : i < 5 ? P.warn : P.accent;
		if (age < 0.25 && i > 3) break;
		if (rand(i, Math.floor(t * 20), 71) > 0.8) continue;
		px(ctx, rx + 2 + Math.round((rand(i, 72) - 0.5) * 2) - Math.round(i * 0.35), ry + 9 + tail, c);
	}
	ctx.drawImage(rocket(), rx, ry);
};

export const drawSteam = (ctx: CanvasRenderingContext2D, x: number, y: number, t: number, strong = false) => {
	const wisps = strong ? 4 : 3;
	for (let i = 0; i < wisps; i++) {
		const phase = (t * 0.55 + i / wisps) % 1;
		const sy = y - Math.floor(phase * (strong ? 13 : 10));
		const sx = x + Math.round(Math.sin(phase * 7 + i * 2) * 1.5);
		if (phase > 0.65 && Math.floor(t * 12 + i) % 2 === 0) continue;
		ctx.save();
		ctx.globalAlpha = 0.65 * (1 - phase);
		px(ctx, sx, sy, P.steam);
		if (phase < 0.4) px(ctx, sx, sy - 1, P.steam);
		ctx.restore();
	}
};
