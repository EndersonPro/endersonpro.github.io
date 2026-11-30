import { FLOOR_Y, type Layout } from "./layout";
import { P } from "./palette";
import { line, px, rand, rect, sprite } from "./pixels";
import { T, TOOL_CALLS } from "./timeline";

/**
 * Set dressing that gives the room its density: things a developer who ships
 * with agents would actually have around. Static parts are baked into the room
 * layer; the few live bits (clock, RGB, phone) are drawn every frame.
 */

const BOARD = "#d5d8e6";
const BOARD_SHADE = "#b4b8cc";
const ALU = "#8a90aa";
const MARKER_BLUE = "#2f6fb8";
const MARKER_GREEN = "#2f9d5c";
const MARKER_RED = "#c23d3d";

/** Whiteboard with a hexagonal-architecture sketch: core, ports and adapters. */
export const drawWhiteboard = (ctx: CanvasRenderingContext2D, l: Layout) => {
	const { x, y, w, h } = l.whiteboard;
	rect(ctx, x - 1, y - 1, w + 2, h + 2, P.ink);
	rect(ctx, x, y, w, h, ALU);
	rect(ctx, x + 1, y + 1, w - 2, h - 4, BOARD);
	rect(ctx, x + 1, y + h - 5, w - 2, 1, BOARD_SHADE);
	// hexagon (domain core)
	const hx = x + 23;
	const hy = y + 12;
	const pts: Array<[number, number]> = [
		[hx - 6, hy],
		[hx - 3, hy - 5],
		[hx + 3, hy - 5],
		[hx + 6, hy],
		[hx + 3, hy + 5],
		[hx - 3, hy + 5],
	];
	pts.forEach(([ax, ay], i) => {
		const [bx, by] = pts[(i + 1) % pts.length];
		line(ctx, ax, ay, bx, by, MARKER_BLUE);
	});
	rect(ctx, hx - 1, hy - 1, 3, 3, MARKER_RED);
	// adapters left and right, wired to the core
	const box = (bx: number, by: number, c: string) => {
		rect(ctx, bx, by, 7, 5, c);
		rect(ctx, bx + 1, by + 1, 5, 3, BOARD);
		rect(ctx, bx + 2, by + 2, 3, 1, c);
	};
	box(x + 3, y + 4, MARKER_GREEN);
	box(x + 3, y + 15, MARKER_GREEN);
	box(x + 36, y + 4, MARKER_GREEN);
	box(x + 36, y + 15, MARKER_GREEN);
	line(ctx, x + 10, y + 6, hx - 4, hy - 3, P.ink);
	line(ctx, x + 10, y + 17, hx - 4, hy + 3, P.ink);
	line(ctx, x + 35, y + 6, hx + 4, hy - 3, P.ink);
	line(ctx, x + 35, y + 17, hx + 4, hy + 3, P.ink);
	// scribbled notes
	rect(ctx, x + 3, y + 22, 9, 1, MARKER_RED);
	rect(ctx, x + 14, y + 22, 5, 1, P.ink);
	rect(ctx, x + 30, y + 22, 12, 1, MARKER_BLUE);
	// tray with markers and eraser
	rect(ctx, x + 2, y + h - 3, w - 4, 1, P.ink);
	rect(ctx, x + 5, y + h - 4, 4, 1, MARKER_RED);
	rect(ctx, x + 10, y + h - 4, 4, 1, MARKER_BLUE);
	rect(ctx, x + 15, y + h - 4, 4, 1, MARKER_GREEN);
	rect(ctx, x + w - 10, y + h - 5, 6, 2, P.deskFront);
};

export const drawClockFace = (ctx: CanvasRenderingContext2D, l: Layout) => {
	const { x, y } = l.clock;
	const face = sprite(
		[
			"....kkkkk....",
			"..kkmmmmmkk..",
			".kmwwwkwwwmk.",
			".kwwwwwwwwwk.",
			"kmwwwwwwwwwsk",
			"kmwwwwwwwwwsk",
			"kmkwwwwwwwksk",
			"kmwwwwwwwwwsk",
			"kmwwwwwwwwwsk",
			".kwwwwwwwwsk.",
			".kmwwwkwwssk.",
			"..kkssssskk..",
			"....kkkkk....",
		],
		{ k: P.ink, m: P.lampHi, w: P.modal, s: P.modalShade },
	);
	ctx.drawImage(face, x - 6, y - 6);
};

/** Hour hand parked near 2 a.m.; the minute hand sweeps once per loop. */
export const drawClockHands = (ctx: CanvasRenderingContext2D, l: Layout, t: number) => {
	const { x, y } = l.clock;
	const minute = (t / 18) * Math.PI * 2 - Math.PI / 2;
	const hour = (2 / 12) * Math.PI * 2 - Math.PI / 2 + t * 0.01;
	line(ctx, x, y, x + Math.round(Math.cos(hour) * 2), y + Math.round(Math.sin(hour) * 2), P.ink);
	line(ctx, x, y, x + Math.round(Math.cos(minute) * 4), y + Math.round(Math.sin(minute) * 4), P.modalTitle);
	px(ctx, x, y, P.accent);
};

export const drawFrames = (ctx: CanvasRenderingContext2D, l: Layout) => {
	const [a, b] = l.frames;
	// landscape: night mountains under a moon
	rect(ctx, a.x - 1, a.y - 1, a.w + 2, a.h + 2, P.ink);
	rect(ctx, a.x, a.y, a.w, a.h, P.deskTop);
	rect(ctx, a.x + 1, a.y + 1, a.w - 2, a.h - 2, P.skyLow);
	line(ctx, a.x + 1, a.y + a.h - 3, a.x + 5, a.y + 3, P.codeKey);
	line(ctx, a.x + 5, a.y + 3, a.x + 8, a.y + 6, P.codeKey);
	line(ctx, a.x + 8, a.y + 6, a.x + a.w - 2, a.y + 4, P.codeKey);
	rect(ctx, a.x + 1, a.y + a.h - 2, a.w - 2, 1, P.leafDark);
	px(ctx, a.x + a.w - 3, a.y + 2, P.moon);
	// bauhaus print: orange sun over a blue block
	rect(ctx, b.x - 1, b.y - 1, b.w + 2, b.h + 2, P.ink);
	rect(ctx, b.x, b.y, b.w, b.h, P.modal);
	rect(ctx, b.x + 1, b.y + b.h - 5, b.w - 2, 4, MARKER_BLUE);
	rect(ctx, b.x + 3, b.y + 2, 3, 4, P.accent);
	rect(ctx, b.x + 2, b.y + 3, 5, 2, P.accent);
};

export const drawHangingPlant = (ctx: CanvasRenderingContext2D, l: Layout) => {
	const { x, y } = l.hangingPlant;
	line(ctx, x - 3, y, x - 4, y + 12, P.deskShade);
	line(ctx, x + 3, y, x + 4, y + 12, P.deskShade);
	rect(ctx, x - 5, y + 12, 11, 6, P.ink);
	rect(ctx, x - 4, y + 13, 9, 1, P.potHi);
	rect(ctx, x - 4, y + 14, 9, 3, P.pot);
	// trailing vines
	const vines = [
		{ dx: -4, len: 22 },
		{ dx: -1, len: 14 },
		{ dx: 2, len: 26 },
		{ dx: 5, len: 17 },
	];
	vines.forEach(({ dx, len }, i) => {
		for (let j = 0; j < len; j++) {
			const vx = x + dx + Math.round(Math.sin(j * 0.45 + i) * 1.2);
			const vy = y + 15 + j;
			px(ctx, vx, vy, j % 3 === 0 ? P.leafHi : P.leaf);
			if (j % 4 === 1) px(ctx, vx + (i % 2 ? 1 : -1), vy, P.leafHi);
		}
	});
	rect(ctx, x - 5, y + 11, 11, 2, P.leaf);
	px(ctx, x - 3, y + 10, P.leafHi);
	px(ctx, x + 2, y + 10, P.leafHi);
};

export const drawBookcase = (ctx: CanvasRenderingContext2D, l: Layout) => {
	const { x, y, w, h } = l.bookcase;
	rect(ctx, x - 1, y - 1, w + 2, h + 1, P.ink);
	rect(ctx, x, y, w, h, P.deskFront);
	rect(ctx, x, y, w, 1, P.deskTopHi);
	const shelves = [y + 2, y + 12];
	const colors = [P.codeKey, P.accentDark, P.okDark, P.warn, MARKER_BLUE, P.modalShade, P.codeFn];
	shelves.forEach((sy, si) => {
		rect(ctx, x + 1, sy, w - 2, 9, P.deskShade);
		let bx = x + 2;
		let i = si * 3;
		while (bx < x + w - 4) {
			const bh = 5 + Math.floor(rand(i, 17) * 3);
			const bw = 2 + (i % 3 === 0 ? 1 : 0);
			rect(ctx, bx, sy + 9 - bh, bw, bh, colors[i % colors.length]);
			px(ctx, bx, sy + 9 - bh + 1, P.ink);
			bx += bw + (i % 4 === 3 ? 2 : 0);
			i++;
		}
		rect(ctx, x + 1, sy + 9, w - 2, 1, P.deskTop);
	});
	// vinyl leaning on the lower shelf
	rect(ctx, x + w - 6, y + 14, 4, 7, P.ink);
	px(ctx, x + w - 4, y + 17, P.accent);
	// on top: a small speaker and a cactus
	rect(ctx, x + 2, y - 7, 6, 7, P.ink);
	rect(ctx, x + 3, y - 6, 4, 5, P.stand);
	rect(ctx, x + 4, y - 5, 2, 2, P.bezelHi);
	px(ctx, x + 5, y - 2, P.bezelHi);
	rect(ctx, x + 13, y - 4, 5, 4, P.ink);
	rect(ctx, x + 14, y - 3, 3, 3, P.pot);
	rect(ctx, x + 15, y - 9, 1, 5, P.leafHi);
	px(ctx, x + 14, y - 7, P.leaf);
	px(ctx, x + 16, y - 6, P.leaf);
	px(ctx, x + 15, y - 10, P.accentHi);
};

export const drawBackpack = (ctx: CanvasRenderingContext2D) => {
	const x = 53;
	const y = FLOOR_Y - 12;
	rect(ctx, x, y + 1, 10, 12, P.ink);
	rect(ctx, x + 1, y, 8, 1, P.ink);
	rect(ctx, x + 1, y + 1, 8, 11, "#2c4a5a");
	rect(ctx, x + 1, y + 1, 8, 4, "#3b6275");
	rect(ctx, x + 1, y + 5, 8, 1, P.ink);
	rect(ctx, x + 3, y + 7, 4, 3, "#24404e");
	px(ctx, x + 7, y + 6, P.accent);
	px(ctx, x + 7, y + 7, P.accent);
	// strap flopped on the floor
	line(ctx, x + 9, y + 3, x + 12, y + 11, P.ink, 2);
};

export const drawBin = (ctx: CanvasRenderingContext2D, l: Layout) => {
	const x = l.cx + 22;
	const y = FLOOR_Y - 9;
	// crumpled drafts poking out
	rect(ctx, x + 1, y - 2, 3, 3, P.modal);
	rect(ctx, x + 4, y - 1, 2, 2, P.modalShade);
	rect(ctx, x, y, 8, 10, P.ink);
	rect(ctx, x + 1, y + 1, 6, 8, P.lampMetal);
	for (let j = 2; j < 9; j += 2) for (let i = 1; i < 7; i += 2) px(ctx, x + i + (j % 4 === 0 ? 1 : 0), y + j, P.ink);
	rect(ctx, x, y, 8, 1, P.lampHi);
};

export const drawCables = (ctx: CanvasRenderingContext2D, l: Layout) => {
	// a lazy loop of cables hanging from the back of the desk to the tower
	const top = l.desk.top + 5;
	const pts = (x0: number, x1: number, sag: number, color: string) => {
		for (let x = x0; x <= x1; x++) {
			const p = (x - x0) / (x1 - x0);
			px(ctx, x, top + Math.round(Math.sin(p * Math.PI) * sag), color);
		}
	};
	pts(l.cx - 48, l.cx - 20, 9, P.ink);
	pts(l.cx - 48, l.cx + 8, 12, P.chairDark);
	pts(l.cx - 20, l.cx + 46, 7, P.ink);
};

export const drawTowerBody = (ctx: CanvasRenderingContext2D, l: Layout) => {
	const { x, y, w, h } = l.tower;
	rect(ctx, x - 1, y - 1, w + 2, h + 1, P.ink);
	rect(ctx, x, y, w, h, P.bezel);
	rect(ctx, x, y, w, 1, P.bezelHi);
	// glass side panel
	rect(ctx, x + 2, y + 2, w - 4, h - 5, "#0b0d18");
	// vents + power button
	for (let i = 0; i < w - 4; i += 2) px(ctx, x + 2 + i, y + h - 2, P.stand);
	px(ctx, x + w - 2, y + 1, P.ok);
	// feet
	rect(ctx, x + 1, FLOOR_Y, 2, 1, P.ink);
	rect(ctx, x + w - 3, FLOOR_Y, 2, 1, P.ink);
};

const RGB = [P.accent, P.warn, P.ok, P.codeFn, P.codeKey];

/** Two case fans cycling through the brand-friendly RGB ramp. */
export const drawTowerLights = (ctx: CanvasRenderingContext2D, l: Layout, t: number) => {
	const { x, y, w } = l.tower;
	const fan = (fx: number, fy: number, offset: number) => {
		const c = RGB[(Math.floor(t * 2) + offset) % RGB.length];
		const spin = Math.floor(t * 12) % 2;
		rect(ctx, fx - 2, fy - 1, 5, 3, c);
		rect(ctx, fx - 1, fy - 2, 3, 5, c);
		rect(ctx, fx - 1, fy - 1, 3, 3, "#0b0d18");
		px(ctx, fx + (spin ? 1 : -1), fy + (spin ? -1 : 1), c);
		px(ctx, fx, fy, P.bezelHi);
	};
	const cx = x + Math.floor(w / 2);
	fan(cx, y + 5, 0);
	fan(cx, y + 11, 2);
	// light strip on the floor edge of the glass
	ctx.save();
	ctx.globalAlpha = 0.5;
	rect(ctx, x + 2, y + 15, w - 4, 1, RGB[(Math.floor(t * 2) + 1) % RGB.length]);
	ctx.restore();
};

export const drawStickyNotes = (ctx: CanvasRenderingContext2D, l: Layout) => {
	const note = (x: number, y: number, c: string) => {
		rect(ctx, x, y, 5, 5, c);
		rect(ctx, x, y, 5, 1, P.ink);
		rect(ctx, x + 1, y + 2, 3, 1, "rgba(0,0,0,0.35)");
	};
	note(l.monL.x + l.monL.w - 4, l.monL.y - 3, P.warn);
	note(l.monC.x - 3, l.monC.y + l.monC.h - 8, "#ff8fb0");
	note(l.monR.x - 2, l.monR.y - 2, P.codeStr);
};

export const drawHeadphones = (ctx: CanvasRenderingContext2D, l: Layout) => {
	const x = l.cx - 30;
	const y = l.desk.top - 1;
	line(ctx, x, y - 1, x + 2, y - 5, P.ink, 2);
	line(ctx, x + 2, y - 5, x + 7, y - 5, P.ink, 2);
	line(ctx, x + 7, y - 5, x + 9, y - 1, P.ink, 2);
	rect(ctx, x - 1, y - 3, 3, 3, P.ink);
	rect(ctx, x + 8, y - 3, 3, 3, P.ink);
	px(ctx, x, y - 2, P.accent);
	px(ctx, x + 9, y - 2, P.accent);
	px(ctx, x + 4, y - 5, P.bezelHi);
};

export const drawPhoneBody = (ctx: CanvasRenderingContext2D, l: Layout) => {
	const { x, y } = l.phone;
	rect(ctx, x - 1, y - 1, 9, 3, P.ink);
	rect(ctx, x, y, 7, 1, P.screenOff);
};

/** Buzzes and lights up whenever an agent needs attention. */
export const drawPhoneScreen = (ctx: CanvasRenderingContext2D, l: Layout, t: number) => {
	const pings = [...TOOL_CALLS.map((c) => c.at), T.modal1, T.modal2];
	const hit = pings.find((at) => t >= at && t < at + 0.6);
	if (hit === undefined) return;
	const age = t - hit;
	const buzz = age < 0.3 ? (Math.floor(t * 30) % 2 ? 1 : -1) : 0;
	const { x, y } = l.phone;
	rect(ctx, x - 1 + buzz, y - 1, 9, 3, P.ink);
	rect(ctx, x + buzz, y, 7, 1, P.codeFn);
	px(ctx, x + 1 + buzz, y, P.accent);
	ctx.save();
	ctx.globalAlpha = 0.25;
	rect(ctx, x - 2 + buzz, y - 3, 11, 2, P.codeFn);
	ctx.restore();
};

/**
 * Live layer on the whiteboard: the new feature he specs is sketched in red while
 * he types, each agent's box gets a green tick when it finishes, and he wipes the
 * additions on his way out so the loop starts clean.
 */
export const drawWhiteboardLive = (ctx: CanvasRenderingContext2D, l: Layout, t: number) => {
	const { x, y, w, h } = l.whiteboard;
	const [specStart, specEnd] = T.spec;
	const [eraseStart, eraseEnd] = T.erase;
	if (t < specStart || t > eraseEnd) return;
	const wipeX = t > eraseStart ? x + Math.round((w * (t - eraseStart)) / (eraseEnd - eraseStart)) : x - 1;
	ctx.save();
	ctx.beginPath();
	ctx.rect(Math.max(x + 1, wipeX), y + 1, w - 2, h - 5);
	ctx.clip();
	// new feature: a red box below the core, wired in with a dashed line
	const p = Math.min(1, (t - specStart) / (specEnd - specStart));
	const hx = x + 23;
	const by = y + 18;
	const steps = Math.floor(p * 14);
	const outline: Array<[number, number]> = [];
	for (let i = 0; i <= 6; i++) outline.push([hx - 3 + i, by]);
	for (let i = 1; i <= 3; i++) outline.push([hx + 3, by + i]);
	for (let i = 1; i <= 6; i++) outline.push([hx + 3 - i, by + 3]);
	for (let i = 1; i <= 2; i++) outline.push([hx - 3, by + 3 - i]);
	outline.slice(0, Math.floor(p * outline.length)).forEach(([px0, py0]) => px(ctx, px0, py0, MARKER_RED));
	for (let i = 0; i < Math.min(steps, 4); i += 2) px(ctx, hx, by - 1 - i, MARKER_RED);
	if (p >= 1) rect(ctx, hx - 1, by + 1, 3, 1, MARKER_RED);
	// ticks as each agent delivers
	const ticks: Array<[number, number, number]> = [
		[7.3, x + 4, y + 2],
		[7.5, x + 37, y + 2],
		[8.7, x + 37, y + 13],
	];
	for (const [at, tx, ty] of ticks) {
		if (t < at) continue;
		px(ctx, tx, ty + 1, MARKER_GREEN);
		px(ctx, tx + 1, ty + 2, MARKER_GREEN);
		px(ctx, tx + 2, ty + 1, MARKER_GREEN);
		px(ctx, tx + 3, ty, MARKER_GREEN);
	}
	ctx.restore();
	// the eraser itself, sweeping across
	if (t > eraseStart && t < eraseEnd) {
		rect(ctx, wipeX - 2, y + 14, 5, 4, P.ink);
		rect(ctx, wipeX - 1, y + 15, 3, 2, P.deskFront);
	}
};
