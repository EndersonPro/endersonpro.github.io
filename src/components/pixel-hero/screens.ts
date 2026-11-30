import { drawText, textWidth } from "./font";
import { agentColor } from "./agents";
import type { Box, Layout } from "./layout";
import { P, isDay } from "./palette";
import { px, rand, rect, span } from "./pixels";
import { AGENTS, BOOT, LIVE_AT, T, TERMINAL } from "./timeline";

const inner = (m: Box): Box => ({ x: m.x + 2, y: m.y + 2, w: m.w - 4, h: m.h - 4 });

/** 0 = off, 1 = fully on. Includes CRT-style boot and shutdown. */
export const screenPower = (t: number, boot: number) => {
	const [, off] = T.screensOn;
	if (t < boot || t > off + 0.3) return 0;
	if (t > off) return 1 - span(t, off, off + 0.3);
	return span(t, boot, boot + 0.25);
};

const TERMINAL_COLORS = {
	text: P.codeText,
	ok: P.ok,
	fn: P.codeFn,
	warn: P.warn,
	dim: P.codeDim,
};

/** CRT boot: a bright line that opens vertically into the picture. */
const crt = (ctx: CanvasRenderingContext2D, s: Box, power: number) => {
	if (power >= 1) return false;
	const half = Math.max(0, Math.round((s.h / 2) * power));
	const mid = s.y + Math.floor(s.h / 2);
	rect(ctx, s.x, mid - half, s.w, half * 2 + 1, P.screen);
	rect(ctx, s.x + 1, mid, s.w - 2, 1, P.codeText);
	return true;
};

const standby = (ctx: CanvasRenderingContext2D, s: Box, t: number, cursor: boolean) => {
	// glass reflection
	px(ctx, s.x + 2, s.y + 1, P.screenLine);
	px(ctx, s.x + 1, s.y + 2, P.screenLine);
	if (cursor && t % 1 < 0.5) rect(ctx, s.x + 2, s.y + s.h - 4, 3, 1, P.codeDim);
};

const codeStream = (ctx: CanvasRenderingContext2D, s: Box, t: number) => {
	rect(ctx, s.x, s.y, s.w, s.h, P.screen);
	// title bar with three dots
	rect(ctx, s.x, s.y, s.w, 2, P.screenLine);
	px(ctx, s.x + 1, s.y, P.accent);
	px(ctx, s.x + 3, s.y, P.warn);
	px(ctx, s.x + 5, s.y, P.ok);
	const rows = Math.floor((s.h - 3) / 3);
	const speed = 5;
	const scroll = t * speed;
	const first = Math.floor(scroll);
	const colors = [P.codeKey, P.codeFn, P.codeText, P.codeStr, P.codeDim, P.codeNum];
	for (let r = 0; r < rows; r++) {
		const n = first + r;
		const y = s.y + 3 + r * 3;
		const indent = Math.floor(rand(n, 1) * 4) * 2;
		let x = s.x + 1 + indent;
		const segs = 1 + Math.floor(rand(n, 2) * 3);
		for (let k = 0; k < segs && x < s.x + s.w - 2; k++) {
			const len = Math.min(2 + Math.floor(rand(n, k, 3) * 7), s.x + s.w - 1 - x);
			rect(ctx, x, y, len, 1, colors[Math.floor(rand(n, k, 4) * colors.length)]);
			x += len + 1;
		}
	}
	// typing caret on the newest line
	if (t % 0.5 < 0.25) rect(ctx, s.x + s.w - 3, s.y + 3 + (rows - 1) * 3, 1, 1, P.codeText);
};

const terminal = (ctx: CanvasRenderingContext2D, s: Box, t: number) => {
	rect(ctx, s.x, s.y, s.w, s.h, P.screen);
	if (t >= LIVE_AT) {
		live(ctx, s, t);
		return;
	}
	const shown = TERMINAL.filter((line) => line.at <= t).slice(-4);
	let caretX = s.x + 2;
	let caretY = s.y + 2;
	shown.forEach((line, i) => {
		const chars = Math.min(line.text.length, Math.floor((t - line.at) * 28));
		const typed = line.text.slice(0, chars);
		const y = s.y + 2 + i * 6;
		drawText(ctx, typed, s.x + 2, y, TERMINAL_COLORS[line.color]);
		caretX = s.x + 2 + textWidth(typed) + (typed ? 2 : 0);
		caretY = y;
	});
	// blinking block cursor at the end of the newest line
	if (t % 0.8 < 0.45) rect(ctx, caretX, caretY, 2, 5, P.codeText);
};

const live = (ctx: CanvasRenderingContext2D, s: Box, t: number) => {
	const pulse = Math.floor((t - LIVE_AT) * 4) % 2 === 0;
	const word = "LIVE";
	const w = textWidth(word) * 2;
	const x = s.x + Math.floor((s.w - w) / 2);
	const y = s.y + 6;
	ctx.save();
	ctx.translate(x, y);
	ctx.scale(2, 2);
	drawText(ctx, word, 0, 0, P.ok);
	ctx.restore();
	rect(ctx, x - 5, y + 3, 3, 3, pulse ? P.ok : P.okDark);
	drawText(ctx, "V1.0", s.x + Math.floor((s.w - textWidth("V1.0")) / 2), y + 13, P.codeDim);
	// uptime bar sweeping
	const bar = Math.floor(((t - LIVE_AT) * 20) % (s.w - 6));
	rect(ctx, s.x + 3, s.y + s.h - 3, s.w - 6, 1, P.screenLine);
	rect(ctx, s.x + 3, s.y + s.h - 3, bar, 1, P.okDark);
};

const agentsPanel = (ctx: CanvasRenderingContext2D, s: Box, t: number) => {
	rect(ctx, s.x, s.y, s.w, s.h, P.screen);
	drawText(ctx, "AGENT", s.x + 1, s.y + 1, P.codeDim);
	AGENTS.forEach((a, i) => {
		const y = s.y + 7 + i * 4;
		const p = span(t, a.start, a.end);
		const done = p >= 1;
		const running = t >= a.start && !done;
		// each row wears its agent's colour, matching the bot in the room
		const color = agentColor(a.agent);
		const dot = done ? P.ok : running ? (Math.floor(t * 8) % 2 ? color : P.codeDim) : color;
		rect(ctx, s.x + 1, y, 2, 2, dot);
		const barW = s.w - 6;
		rect(ctx, s.x + 4, y, barW, 2, P.screenLine);
		rect(ctx, s.x + 4, y, Math.round(barW * p), 2, done ? P.okDark : color);
		if (done) px(ctx, s.x + 4 + barW - 1, y, P.ok);
	});
};

export const drawScreens = (ctx: CanvasRenderingContext2D, l: Layout, t: number) => {
	const screens: Array<[Box, number, (c: CanvasRenderingContext2D, s: Box, t: number) => void]> = [
		[l.monL, BOOT.L, codeStream],
		[l.monR, BOOT.R, agentsPanel],
		[l.monC, BOOT.C, terminal],
	];
	screens.forEach(([m, boot, draw]) => {
		const s = inner(m);
		const power = screenPower(t, boot);
		if (power <= 0) {
			standby(ctx, s, t, m === l.monC);
			// standby LED
			px(ctx, m.x + m.w - 3, m.y + m.h - 1, P.accentDark);
			return;
		}
		px(ctx, m.x + m.w - 3, m.y + m.h - 1, P.ok);
		if (crt(ctx, s, power)) return;
		ctx.save();
		ctx.beginPath();
		ctx.rect(s.x, s.y, s.w, s.h);
		ctx.clip();
		draw(ctx, s, t);
		ctx.restore();
		// subtle scanlines
		ctx.save();
		ctx.globalAlpha = 0.18;
		for (let y = s.y + 1; y < s.y + s.h; y += 2) rect(ctx, s.x, y, s.w, 1, P.ink);
		ctx.restore();
	});
};

/** Cool monitor light washing over the wall and desk. */
export const drawMonitorGlow = (ctx: CanvasRenderingContext2D, l: Layout, t: number) => {
	const g = Math.max(screenPower(t, BOOT.L), screenPower(t, BOOT.C), screenPower(t, BOOT.R));
	if (g <= 0) return;
	const flash = t >= LIVE_AT && t < LIVE_AT + 0.6 ? 1 - span(t, LIVE_AT, LIVE_AT + 0.6) : 0;
	ctx.save();
	// soft halo: concentric dithered rings fading outwards from each screen
	const halo = (m: Box, color: string, strength: number) => {
		ctx.fillStyle = color;
		for (let r = 1; r <= 5; r++) {
			ctx.globalAlpha = Math.min(0.5, strength * g * (isDay() ? 0.018 : 0.035));
			const x = m.x - r - 1;
			const y = m.y - r - 1;
			const w = m.w + r * 2 + 2;
			const h = m.h + r * 2 + 2;
			// stacked translucent frames build a smooth falloff with hard pixel edges
			ctx.fillRect(x + 1, y, w - 2, 1);
			ctx.fillRect(x + 1, y + h - 1, w - 2, 1);
			ctx.fillRect(x, y + 1, 1, h - 2);
			ctx.fillRect(x + w - 1, y + 1, 1, h - 2);
			ctx.fillRect(x + 1, y + 1, w - 2, h - 2);
		}
	};
	const live = t >= LIVE_AT && t < T.screensOn[1];
	halo(l.monL, P.coolLight, 0.8);
	halo(l.monR, live ? P.ok : P.coolLight, 0.8);
	halo(l.monC, live ? P.ok : P.coolLight, 1 + flash * 2);
	// light pooling on the desk top
	ctx.globalAlpha = 0.22 * g;
	rect(ctx, l.monL.x, l.desk.top, l.monR.x + l.monR.w - l.monL.x, 1, live ? P.ok : P.coolLight);
	ctx.restore();
};
