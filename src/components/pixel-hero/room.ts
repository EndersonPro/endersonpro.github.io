import { drawText, textWidth } from "./font";
import { FLOOR_Y, type Layout } from "./layout";
import { P, isDay } from "./palette";
import { T } from "./timeline";
import { dither, line, px, rand, rect, span } from "./pixels";
import {
	drawBackpack,
	drawBin,
	drawBookcase,
	drawCables,
	drawClockFace,
	drawClockHands,
	drawFrames,
	drawHangingPlant,
	drawHeadphones,
	drawPhoneBody,
	drawPhoneScreen,
	drawStickyNotes,
	drawTowerBody,
	drawTowerLights,
	drawWhiteboard,
	drawWhiteboardLive,
} from "./props";

/* ───────────── static layer: drawn once per resize ───────────── */

const drawWall = (ctx: CanvasRenderingContext2D, l: Layout) => {
	const { x0, x1, top } = l.wall;
	const w = x1 - x0;
	rect(ctx, x0, top, w, FLOOR_Y - top, P.wall);
	// vertical light falloff, dithered between bands
	// smooth bands instead of checker dither: reads cleanly in both themes
	rect(ctx, x0, top, w, 14, P.wallTop);
	ctx.save();
	ctx.fillStyle = P.wallTop;
	for (let i = 0; i < 4; i++) {
		ctx.globalAlpha = 0.75 - i * 0.18;
		ctx.fillRect(x0, top + 14 + i, w, 1);
	}
	ctx.restore();
	rect(ctx, x0, 66, w, FLOOR_Y - 66, P.wallLow);
	// wall panel seams
	for (let x = x0 + 16; x < x1; x += 28) rect(ctx, x, top, 1, 66 - top, P.wallLine);
	// wainscot rail + baseboard
	rect(ctx, x0, 66, w, 1, P.trim);
	rect(ctx, x0, 67, w, 1, P.ink);
	rect(ctx, x0, FLOOR_Y - 3, w, 3, P.trim);
	rect(ctx, x0, FLOOR_Y - 3, w, 1, P.frameHi);
	// cut-away edges: the wall's thickness seen in section
	rect(ctx, x0 - 4, top - 4, w + 8, 4, P.frame);
	rect(ctx, x0 - 4, top - 4, w + 8, 1, P.frameHi);
	rect(ctx, x0 - 4, top - 4, 4, FLOOR_Y - top + 4, P.frame);
	rect(ctx, x1, top - 4, 4, FLOOR_Y - top + 4, P.frame);
	rect(ctx, x0 - 4, top - 4, 1, FLOOR_Y - top + 4, P.frameHi);
	rect(ctx, x1 + 3, top - 4, 1, FLOOR_Y - top + 4, P.ink);
	rect(ctx, x0 - 5, top - 5, w + 10, 1, P.ink);
	rect(ctx, x0 - 5, top - 5, 1, FLOOR_Y - top + 5, P.ink);
	rect(ctx, x1 + 4, top - 5, 1, FLOOR_Y - top + 5, P.ink);
	// ambient occlusion in the inner corners
	ctx.save();
	ctx.fillStyle = P.ink;
	for (let i = 0; i < 5; i++) {
		ctx.globalAlpha = (isDay() ? 0.1 : 0.22) * (1 - i / 5);
		ctx.fillRect(x0 + i, top, 1, FLOOR_Y - top);
		ctx.fillRect(x1 - 1 - i, top, 1, FLOOR_Y - top);
		ctx.fillRect(x0, top + i, w, 1);
	}
	ctx.restore();
};

const drawFloor = (ctx: CanvasRenderingContext2D, l: Layout) => {
	const { x0, x1, front, bottom } = l.slab;
	const w = x1 - x0;
	// soft contact shadow on the page beneath the diorama
	ctx.save();
	ctx.fillStyle = "#000";
	for (let i = 0; i < 5; i++) {
		ctx.globalAlpha = 0.16 * (1 - i / 5);
		ctx.fillRect(x0 + 4 + i * 2, bottom + i, w - 8 - i * 4, 1);
	}
	ctx.restore();
	// slab: top surface (planks) + front face
	rect(ctx, x0 - 1, FLOOR_Y, w + 2, bottom - FLOOR_Y + 1, P.ink);
	rect(ctx, x0, FLOOR_Y, w, front - FLOOR_Y, P.floor);
	for (let y = FLOOR_Y + 3; y < front; y += 4) rect(ctx, x0, y, w, 1, P.floorLine);
	for (let y = FLOOR_Y; y < front; y += 4) {
		const off = (y * 7) % 23;
		for (let x = x0 + off; x < x1; x += 23) rect(ctx, x, y, 1, 3, P.floorLine);
	}
	dither(ctx, x0, FLOOR_Y + 1, w, 1, P.floorBoard, null);
	// front face: end grain of the floorboards
	rect(ctx, x0, front, w, bottom - front, P.deskFront);
	rect(ctx, x0, front, w, 1, P.deskTopHi);
	for (let x = x0 + 5; x < x1; x += 9) rect(ctx, x, front + 1, 1, bottom - front - 1, P.deskShade);
	rect(ctx, x0, bottom - 1, w, 1, P.deskShade);
	// rug under the chair
	const rx = l.cx - 40;
	const rw = 80;
	rect(ctx, rx + 2, FLOOR_Y + 1, rw - 4, 10, P.rug);
	rect(ctx, rx, FLOOR_Y + 2, rw, 8, P.rug);
	rect(ctx, rx + 2, FLOOR_Y + 1, rw - 4, 1, P.rugEdge);
	rect(ctx, rx + 2, FLOOR_Y + 10, rw - 4, 1, P.rugEdge);
	for (let i = 0; i < rw - 12; i += 6) {
		px(ctx, rx + 6 + i, FLOOR_Y + 4, P.rugHi);
		px(ctx, rx + 9 + i, FLOOR_Y + 7, P.rugHi);
	}
	// fringe
	for (let y = FLOOR_Y + 3; y < FLOOR_Y + 9; y += 2) {
		px(ctx, rx - 1, y, P.rugEdge);
		px(ctx, rx + rw, y, P.rugEdge);
	}
};

const drawWindow = (ctx: CanvasRenderingContext2D, l: Layout) => {
	const { x, y, w, h } = l.window;
	rect(ctx, x - 2, y - 2, w + 4, h + 5, P.ink);
	rect(ctx, x - 1, y - 1, w + 2, h + 2, P.frame);
	// sky gradient
	rect(ctx, x, y, w, h, P.sky);
	ctx.save();
	ctx.fillStyle = P.skyLow;
	for (let i = 0; i < 8; i++) {
		ctx.globalAlpha = (i + 1) / 9;
		ctx.fillRect(x, y + h - 18 + i, w, 1);
	}
	ctx.restore();
	rect(ctx, x, y + h - 10, w, 10, P.skyLow);
	// moon by night, sun by day
	const mx = x + w - 11;
	const my = y + 5;
	if (isDay()) {
		ctx.save();
		ctx.fillStyle = P.moon;
		ctx.globalAlpha = 0.35;
		ctx.fillRect(mx - 2, my - 1, 10, 8);
		ctx.fillRect(mx - 1, my - 2, 8, 10);
		ctx.restore();
	}
	rect(ctx, mx + 1, my, 4, 6, P.moon);
	rect(ctx, mx, my + 1, 6, 4, P.moon);
	px(ctx, mx + 4, my + 1, P.moonShade);
	px(ctx, mx + 2, my + 3, P.moonShade);
	// city silhouette with lit windows
	let bx = x;
	let i = 0;
	while (bx < x + w) {
		const bw = 4 + Math.floor(rand(i, 3) * 5);
		const bh = 8 + Math.floor(rand(i, 7) * 16);
		const top = y + h - bh;
		rect(ctx, bx, top, Math.min(bw, x + w - bx), bh, i % 2 ? P.city : P.cityHi);
		for (let wy = top + 2; wy < y + h - 1; wy += 3) {
			for (let wx = bx + 1; wx < Math.min(bx + bw - 1, x + w); wx += 2) {
				const r = rand(wx, wy, 11);
				if (r > (isDay() ? 0.6 : 0.78)) px(ctx, wx, wy, r > 0.93 ? P.winCool : P.winWarm);
			}
		}
		bx += bw;
		i++;
	}
	// mullions + sill
	rect(ctx, x + Math.floor(w / 2), y, 1, h, P.frame);
	rect(ctx, x, y + Math.floor(h / 2) - 4, w, 1, P.frame);
	rect(ctx, x - 3, y + h + 1, w + 6, 2, P.frameHi);
	rect(ctx, x - 3, y + h + 3, w + 6, 1, P.ink);
};

const drawShelf = (ctx: CanvasRenderingContext2D, l: Layout) => {
	const { x0, x1, y } = l.shelf;
	rect(ctx, x0, y, x1 - x0, 2, P.deskTopHi);
	rect(ctx, x0, y + 2, x1 - x0, 1, P.deskShade);
	rect(ctx, x0 + 2, y + 3, 1, 3, P.deskShade);
	rect(ctx, x1 - 3, y + 3, 1, 3, P.deskShade);
	// books
	const books = [P.codeKey, P.accentDark, P.codeFn, P.modalShade, P.okDark];
	let bx = x0 + 2;
	books.forEach((c, i) => {
		const bh = 6 + (i % 3);
		rect(ctx, bx, y - bh, 3, bh, P.ink);
		rect(ctx, bx, y - bh + 1, 2, bh - 1, c);
		bx += 3;
	});
	// leaning book
	line(ctx, bx + 1, y - 1, bx + 4, y - 7, P.ink, 2);
	line(ctx, bx + 1, y - 2, bx + 3, y - 6, P.warn, 1);
	// small trophy
	const tx = x1 - 8;
	rect(ctx, tx, y - 2, 5, 2, P.lampMetal);
	rect(ctx, tx + 2, y - 4, 1, 2, P.warn);
	rect(ctx, tx + 1, y - 7, 3, 3, P.warn);
	px(ctx, tx + 1, y - 7, P.codeNum);
};

/** A solved puzzle cube on the shelf (the agents now live in the rack). */
const drawShelfCube = (ctx: CanvasRenderingContext2D, l: Layout) => {
	const x = l.shelf.x0 + 20;
	const y = l.shelf.y - 6;
	rect(ctx, x - 1, y - 1, 7, 7, P.ink);
	const faces = [P.accent, P.warn, P.ok, P.codeFn, P.modal, P.codeKey];
	for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) rect(ctx, x + i * 2, y + j * 2, 1, 1, faces[(i + j * 2) % faces.length]);
};

const drawPoster = (ctx: CanvasRenderingContext2D, l: Layout) => {
	const { x, y, w, h } = l.poster;
	rect(ctx, x - 1, y - 1, w + 2, h + 2, P.ink);
	rect(ctx, x, y, w, h, P.accentDark);
	rect(ctx, x, y, w, 2, P.accent);
	drawText(ctx, "SHIP", x + Math.floor((w - textWidth("SHIP")) / 2), y + 4, P.modal);
	drawText(ctx, "IT", x + Math.floor((w - textWidth("IT")) / 2), y + 10, P.modal);
	// tiny rocket
	const rx = x + Math.floor(w / 2) - 2;
	rect(ctx, rx + 1, y + 17, 3, 6, P.modal);
	px(ctx, rx + 2, y + 16, P.modal);
	px(ctx, rx + 2, y + 19, P.codeFn);
	px(ctx, rx, y + 22, P.modal);
	px(ctx, rx + 4, y + 22, P.modal);
	px(ctx, rx + 2, y + 24, P.warn);
	px(ctx, rx + 2, y + 25, P.accent);
};

const drawRack = (ctx: CanvasRenderingContext2D, l: Layout) => {
	const { x, y, w, h } = l.rack;
	rect(ctx, x - 1, y - 1, w + 2, h + 1, P.ink);
	rect(ctx, x, y, w, h, P.bezel);
	rect(ctx, x, y, w, 1, P.bezelHi);
	for (let i = 0; i < 5; i++) {
		const sy = y + 3 + i * 7;
		rect(ctx, x + 2, sy, w - 4, 5, P.stand);
		rect(ctx, x + 2, sy, w - 4, 1, P.bezelHi);
	}
	// the agents' home: a small "AI" plate and a hatch on top
	rect(ctx, x + 2, y - 3, w - 4, 3, P.ink);
	rect(ctx, x + 3, y - 2, w - 6, 1, P.stand);
	drawText(ctx, "AI", x + Math.floor((w - textWidth("AI")) / 2), y + h - 7, P.codeDim);
};

const drawDoorFrame = (ctx: CanvasRenderingContext2D, l: Layout) => {
	const { x, y, w, h } = l.door;
	rect(ctx, x - 3, y - 3, w + 6, h + 3, P.ink);
	rect(ctx, x - 2, y - 2, w + 4, h + 2, P.frameHi);
	rect(ctx, x - 1, y - 1, w + 2, h + 1, P.frame);
};

const drawDesk = (ctx: CanvasRenderingContext2D, l: Layout) => {
	const { x0, x1, top } = l.desk;
	const w = x1 - x0;
	// legs + drawer unit
	rect(ctx, x0 + 3, top + 6, 3, FLOOR_Y - top - 5, P.deskLeg);
	rect(ctx, x1 - 26, top + 6, 22, FLOOR_Y - top - 6, P.ink);
	rect(ctx, x1 - 25, top + 6, 20, FLOOR_Y - top - 7, P.deskFront);
	for (let i = 0; i < 3; i++) {
		const dy = top + 8 + i * 6;
		rect(ctx, x1 - 24, dy, 18, 5, P.deskShade);
		rect(ctx, x1 - 24, dy, 18, 1, P.deskTop);
		rect(ctx, x1 - 17, dy + 2, 4, 1, P.lampHi);
	}
	// top + front edge
	rect(ctx, x0 - 1, top - 1, w + 2, 7, P.ink);
	rect(ctx, x0, top, w, 1, P.deskTopHi);
	rect(ctx, x0, top + 1, w, 2, P.deskTop);
	rect(ctx, x0, top + 3, w, 2, P.deskFront);
	dither(ctx, x0, top + 5, w, 1, P.deskShade, null);
	// shadow cast on the wall behind the desk
	dither(ctx, x0 + 2, top - 2, w - 4, 1, P.ink, null);
};

const drawMonitorBody = (ctx: CanvasRenderingContext2D, m: { x: number; y: number; w: number; h: number }, deskTop: number) => {
	const cx = m.x + Math.floor(m.w / 2);
	// stand
	rect(ctx, cx - 2, m.y + m.h, 4, deskTop - (m.y + m.h) - 1, P.ink);
	rect(ctx, cx - 1, m.y + m.h, 2, deskTop - (m.y + m.h) - 1, P.stand);
	rect(ctx, cx - 7, deskTop - 2, 14, 2, P.ink);
	rect(ctx, cx - 6, deskTop - 2, 12, 1, P.stand);
	// bezel
	rect(ctx, m.x - 1, m.y - 1, m.w + 2, m.h + 2, P.ink);
	rect(ctx, m.x, m.y, m.w, m.h, P.bezel);
	rect(ctx, m.x, m.y, m.w, 1, P.bezelHi);
	rect(ctx, m.x + 2, m.y + 2, m.w - 4, m.h - 4, P.screenOff);
};

const drawKeyboard = (ctx: CanvasRenderingContext2D, l: Layout) => {
	const kx = l.cx - 12;
	const ky = l.desk.top - 1;
	rect(ctx, kx - 1, ky - 1, 26, 3, P.ink);
	rect(ctx, kx, ky, 24, 1, P.bezelHi);
	for (let i = 0; i < 24; i += 2) px(ctx, kx + i, ky, P.stand);
	// mouse
	rect(ctx, kx + 30, ky - 1, 3, 2, P.ink);
	px(ctx, kx + 31, ky - 1, P.bezelHi);
};

const drawLamp = (ctx: CanvasRenderingContext2D, l: Layout) => {
	const { x, y } = l.lamp;
	// warm cone of light: translucent trapezoid, brighter at the core
	ctx.save();
	ctx.fillStyle = P.warmLight;
	for (let j = 0; j < 15 && !isDay(); j++) {
		const half = 3 + Math.floor(j * 0.75);
		ctx.globalAlpha = 0.07;
		ctx.fillRect(x + 12 - half, y - 15 + j, half * 2, 1);
		ctx.globalAlpha = 0.06;
		ctx.fillRect(x + 12 - Math.floor(half / 2), y - 15 + j, half, 1);
	}
	ctx.globalAlpha = isDay() ? 0 : 0.25;
	ctx.fillRect(x + 4, y - 1, 16, 1);
	ctx.restore();
	// base
	rect(ctx, x - 4, y - 3, 9, 3, P.ink);
	rect(ctx, x - 3, y - 3, 7, 1, P.lampHi);
	rect(ctx, x - 3, y - 2, 7, 1, P.lampMetal);
	// two-segment arm with a joint
	line(ctx, x, y - 3, x + 2, y - 14, P.ink, 3);
	line(ctx, x + 2, y - 14, x + 9, y - 19, P.ink, 3);
	line(ctx, x, y - 4, x + 2, y - 14, P.lampHi, 1);
	line(ctx, x + 2, y - 14, x + 9, y - 19, P.lampHi, 1);
	rect(ctx, x + 1, y - 15, 3, 3, P.ink);
	px(ctx, x + 2, y - 14, P.accent);
	// angled shade with a glowing bulb underneath
	rect(ctx, x + 7, y - 22, 10, 5, P.ink);
	rect(ctx, x + 8, y - 21, 8, 2, P.lampMetal);
	rect(ctx, x + 8, y - 21, 8, 1, P.lampHi);
	rect(ctx, x + 9, y - 18, 6, 1, isDay() ? P.lampHi : P.bulb);
	if (!isDay()) {
		px(ctx, x + 11, y - 17, P.bulb);
		px(ctx, x + 12, y - 17, P.bulb);
	}
};

const drawPlant = (ctx: CanvasRenderingContext2D, l: Layout) => {
	const x = l.plantX;
	// snake plant leaves
	const leaves = [
		{ dx: 2, h: 16, lean: -2 },
		{ dx: 5, h: 22, lean: -1 },
		{ dx: 7, h: 19, lean: 1 },
		{ dx: 9, h: 24, lean: 0 },
		{ dx: 11, h: 15, lean: 2 },
	];
	const base = FLOOR_Y - 9;
	leaves.forEach(({ dx, h, lean }, i) => {
		for (let j = 0; j < h; j++) {
			const off = Math.round((lean * j) / h);
			const wdt = j > h - 4 ? 1 : 2;
			rect(ctx, x + dx + off - 1, base - j, wdt + 2, 1, P.ink);
			rect(ctx, x + dx + off, base - j, wdt, 1, i % 2 ? P.leaf : P.leafHi);
			if (wdt === 2 && j % 5 === 2) px(ctx, x + dx + off + 1, base - j, P.leafDark);
		}
	});
	// pot
	rect(ctx, x, base, 14, 10, P.ink);
	rect(ctx, x + 1, base + 1, 12, 2, P.potHi);
	rect(ctx, x + 2, base + 3, 10, 6, P.pot);
	dither(ctx, x + 2, base + 6, 10, 3, null, P.accentDark);
};

/** Daylight falling through the window onto the wall and floor. */
const drawSunbeam = (ctx: CanvasRenderingContext2D, l: Layout) => {
	const { x, y, w, h } = l.window;
	ctx.save();
	ctx.fillStyle = "#fff6d6";
	for (let j = 0; j < FLOOR_Y + 8 - (y + h); j++) {
		const shift = Math.round(j * 0.55);
		ctx.globalAlpha = 0.16 * (1 - j / 70);
		ctx.fillRect(x - shift, y + h + 3 + j, w, 1);
	}
	ctx.restore();
};

export const drawStaticRoom = (ctx: CanvasRenderingContext2D, l: Layout) => {
	drawWall(ctx, l);
	drawFloor(ctx, l);
	drawWindow(ctx, l);
	if (isDay()) drawSunbeam(ctx, l);
	drawGarlandWire(ctx, l);
	drawRack(ctx, l);
	drawPoster(ctx, l);
	drawDoorFrame(ctx, l);
	drawShelf(ctx, l);
	drawShelfCube(ctx, l);
	drawWhiteboard(ctx, l);
	drawClockFace(ctx, l);
	drawFrames(ctx, l);
	drawHangingPlant(ctx, l);
	drawBookcase(ctx, l);
	drawPlant(ctx, l);
	drawBackpack(ctx);
	drawCables(ctx, l);
	drawDesk(ctx, l);
	drawTowerBody(ctx, l);
	drawBin(ctx, l);
	drawMonitorBody(ctx, l.monL, l.desk.top);
	drawMonitorBody(ctx, l.monR, l.desk.top);
	drawMonitorBody(ctx, l.monC, l.desk.top);
	drawStickyNotes(ctx, l);
	drawKeyboard(ctx, l);
	drawHeadphones(ctx, l);
	drawPhoneBody(ctx, l);
	drawLamp(ctx, l);
};

/* ───────────── dynamic room details ───────────── */

/** Warm string lights sagging across the top of the wall. */
const garland = (l: Layout) => {
	const points: Array<[number, number]> = [];
	const { x0, x1, top } = l.wall;
	const spans = 3;
	const spanW = (x1 - x0) / spans;
	for (let x = 0; x <= l.w; x++) {
		const inside = x >= x0 && x < x1;
		const local = ((x - x0) % spanW) / spanW;
		points.push([x, inside ? top + 1 + Math.round(Math.sin(local * Math.PI) * 6) : -1]);
	}
	return points;
};

export const drawGarlandWire = (ctx: CanvasRenderingContext2D, l: Layout) => {
	for (const [x, y] of garland(l)) if (y >= 0) px(ctx, x, y, P.ink);
};

const drawGarlandBulbs = (ctx: CanvasRenderingContext2D, l: Layout, t: number) => {
	const pts = garland(l);
	const colors = [P.warmLight, P.bulb, P.accentHi, P.warn];
	for (let i = 0, x = l.wall.x0 + 4; x < l.wall.x1 - 2; i++, x += 9) {
		const y = pts[x][1] + 1;
		const tw = rand(i, Math.floor(t * 1.5), 81) > 0.85;
		const c = colors[i % colors.length];
		if (isDay()) {
			px(ctx, x, y, i % 2 ? P.modalShade : P.modal);
			continue;
		}
		ctx.save();
		ctx.globalAlpha = tw ? 0.08 : 0.18;
		rect(ctx, x - 1, y - 1, 3, 3, c);
		ctx.restore();
		px(ctx, x, y, tw ? P.deskShade : c);
	}
};

export const drawRoomLife = (ctx: CanvasRenderingContext2D, l: Layout, t: number, doorOpen: number) => {
	drawGarlandBulbs(ctx, l, t);
	const { x, y, w } = l.window;
	if (isDay()) {
		// two clouds drifting across the window
		ctx.save();
		ctx.beginPath();
		ctx.rect(x, y, w, l.window.h);
		ctx.clip();
		for (let i = 0; i < 2; i++) {
			const cxp = x - 12 + ((t * (2 + i) + i * 23) % (w + 24));
			const cyp = y + 4 + i * 9;
			rect(ctx, cxp, cyp + 1, 11, 3, P.star);
			rect(ctx, cxp + 2, cyp, 6, 1, P.star);
			rect(ctx, cxp + 1, cyp + 4, 9, 1, P.winCool);
		}
		ctx.restore();
	}
	// twinkling stars
	for (let i = 0; i < 7 && !isDay(); i++) {
		const sx = x + 1 + Math.floor(rand(i, 41) * (w - 14));
		const sy = y + 1 + Math.floor(rand(i, 43) * 12);
		const phase = (t * 0.7 + rand(i, 47) * 3) % 3;
		if (phase < 2.4) px(ctx, sx, sy, phase < 0.3 ? P.moon : P.star);
	}
	// a city window switching on/off now and then
	const blink = Math.floor(t / 1.5);
	const wx = x + 2 + Math.floor(rand(blink, 51) * (w - 4));
	const wy = y + l.window.h - 3 - Math.floor(rand(blink, 53) * 6);
	if (!isDay()) px(ctx, wx, wy, P.winWarm);

	// rack LEDs: agents working in the background
	const r = l.rack;
	const step = Math.floor(t * 6);
	for (let i = 0; i < 5; i++) {
		for (let j = 0; j < 3; j++) {
			const on = rand(step + j * 3, i, 61) > 0.45;
			const c = j === 0 ? P.ok : j === 1 ? P.codeFn : P.warn;
			px(ctx, r.x + 4 + j * 3, r.y + 5 + i * 7, on ? c : P.ink);
		}
	}


	drawNeon(ctx, l, t);
	drawDoor(ctx, l, doorOpen);
	drawClockHands(ctx, l, t);
	drawWhiteboardLive(ctx, l, t);
	drawTowerLights(ctx, l, t);
	drawPhoneScreen(ctx, l, t);
};

const drawNeon = (ctx: CanvasRenderingContext2D, l: Layout, t: number) => {
	const { x, y } = l.neon;
	// occasional flicker, like a real tube
	const f = t % 9;
	const off = (f > 5.1 && f < 5.18) || (f > 5.26 && f < 5.32);
	const tw = 26;
	// backplate
	rect(ctx, x - 2, y - 2, tw + 4, 14, P.ink);
	rect(ctx, x - 1, y - 1, tw + 2, 12, "#12101f");
	if (!off) {
		// soft neon bloom: stacked translucent rounded plates
		ctx.save();
		ctx.fillStyle = P.accent;
		for (let i = 0; i < 4; i++) {
			ctx.globalAlpha = isDay() ? 0.025 : 0.05;
			ctx.fillRect(x - 3 - i, y - 2 - i, tw + 6 + i * 2, 14 + i * 2);
		}
		ctx.restore();
	}
	const color = off ? P.accentDark : P.accentHi;
	// hand-bent tubes: E, V and the dot, 1px stroke on a 2px grid
	const tube = (cells: Array<string>, ox: number) => {
		cells.forEach((row, j) => {
			[...row].forEach((c, i) => {
				if (c === "#") rect(ctx, x + ox + i * 2, y + j * 2, 2, 2, color);
			});
		});
	};
	tube(["####", "#...", "###.", "#...", "####"], 0);
	tube(["#...#", "#...#", ".#.#.", ".#.#.", "..#.."], 10);
	rect(ctx, x + 22, y + 8, 2, 2, color);
};

const drawDoor = (ctx: CanvasRenderingContext2D, l: Layout, open: number) => {
	const { x, y, w, h } = l.door;
	if (open <= 0) {
		rect(ctx, x, y, w, h, P.door);
		rect(ctx, x + 2, y + 3, w - 4, 11, P.doorPanel);
		rect(ctx, x + 2, y + 17, w - 4, 13, P.doorPanel);
		rect(ctx, x + w - 4, y + 17, 2, 2, P.warn);
		return;
	}
	// open: warm hallway beyond, door panel swinging inward
	rect(ctx, x, y, w, h, "#2a1a12");
	rect(ctx, x, y + Math.floor(h * 0.45), w, h - Math.floor(h * 0.45), "#4a2c1a");
	rect(ctx, x, y + Math.floor(h * 0.75), w, h - Math.floor(h * 0.75), "#6b3f22");
	rect(ctx, x, y + h - 1, w, 1, P.warmLight);
	const panel = Math.max(2, Math.round(w * (1 - open)));
	rect(ctx, x, y, panel, h, P.door);
	rect(ctx, x + panel - 1, y, 1, h, P.ink);
	// light spilling onto the floor
	ctx.save();
	ctx.fillStyle = P.warmLight;
	for (let j = 0; j < 6; j++) {
		ctx.globalAlpha = 0.16 * open * (1 - j / 7);
		ctx.fillRect(x - j, FLOOR_Y + j, w + j * 2, 1);
	}
	ctx.restore();
};

export const doorOpenAmount = (t: number) => {
	const [, walkInEnd] = T.walkIn;
	const [walkOutStart] = T.walkOut;
	const [closeStart, closeEnd] = T.doorClose;
	if (t < 0.4) return span(t, 0, 0.4);
	if (t < walkInEnd - 0.4) return 1;
	if (t < walkInEnd) return 1 - span(t, walkInEnd - 0.4, walkInEnd);
	if (t < walkOutStart + 0.6) return 0;
	if (t < walkOutStart + 1.0) return span(t, walkOutStart + 0.6, walkOutStart + 1.0);
	if (t < closeStart) return 1;
	return 1 - span(t, closeStart, closeEnd);
};
