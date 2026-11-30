import { type Arm, type Pose, characterSprites, drawCharacter, drawRim } from "./character";
import {
	type ModalSpec,
	buttonTop,
	drawBurst,
	drawCheckStamp,
	drawConfetti,
	drawModal,
	drawRocket,
	drawSteam,
} from "./effects";
import { FLOOR_Y, type Layout, makeLayout } from "./layout";
import { P, type SceneTheme, setSceneTheme } from "./palette";
import { easeInOut, easeOut, lerp, rect, span } from "./pixels";
import { doorOpenAmount, drawRoomLife, drawStaticRoom } from "./room";
import { drawMonitorGlow, drawScreens, screenPower } from "./screens";
import { drawAgents, drawDispatchFlash, drawHearts } from "./agents";
import { BOOT, LIVE_AT, LOOP, T } from "./timeline";

/* ───────────── modals ───────────── */

const modals = (l: Layout): [ModalSpec, ModalSpec] => [
	{
		box: l.modal1,
		title: "REVIEW",
		body: "MERGE PR 42?",
		button: { label: "OK", w: 20, h: 8, tone: "ok" },
		secondary: "NO",
		openAt: T.modal1,
		pressAt: T.press1[0],
		closeAt: T.modal1Close[0],
		closeEnd: T.modal1Close[1],
	},
	{
		box: l.modal2,
		title: "DEPLOY",
		body: "SHIP TO PROD?",
		button: { label: "SHIP IT", w: 36, h: 10, tone: "ship" },
		openAt: T.modal2,
		pressAt: T.press2[0],
		closeAt: T.modal2Close[0],
		closeEnd: T.modal2Close[1],
	},
];

/* ───────────── character direction ───────────── */

type Actor = {
	pose: Pose | null;
	seated: boolean;
	mugOnDesk: boolean;
	/** Seated but turned towards the viewer: the chair back goes behind him. */
	turned?: boolean;
	/** Clip the actor to the right of this x (walking through the door). */
	clipX?: number;
	chairDx: number;
};

const TYPE_L: Arm = [-10, -5, -4, -9];
const TYPE_R: Arm = [9, -5, 3, -9];
const UP_L: Arm = [-9, -13, -11, -19];
const UP_R: Arm = [8, -13, 10, -19];
const OUT_L: Arm = [-10, -8, -15, -9];
const OUT_R: Arm = [9, -8, 14, -9];
const REST_BEHIND_L: Arm = [-9, -3, -7, 1];
const REST_BEHIND_R: Arm = [8, -3, 6, 1];

/** Short hop arc between two points with an extra lift at the apex. */
const arc = (p: number, from: number, to: number, lift: number) => lerp(from, to, p) - 4 * lift * p * (1 - p);

const typing = (t: number, hipX: number, hipY: number): Pose => {
	const f = Math.floor(t * 9) % 2;
	// glances over his shoulder at the agents working, then back to the screens
	const glance = (t > 6.3 && t < 6.8) || (t > 7.9 && t < 8.4) || (t > 12.2 && t < 12.6);
	return {
		view: "back",
		x: hipX,
		y: hipY,
		headTurn: glance ? "left" : undefined,
		armsBehind: true,
		armL: [TYPE_L[0], TYPE_L[1] - f, TYPE_L[2], TYPE_L[3]],
		armR: [TYPE_R[0], TYPE_R[1] - (1 - f), TYPE_R[2], TYPE_R[3]],
		legs: { kind: "none" },
		headDy: Math.floor(t * 2.5) % 4 === 0 ? 1 : 0,
	};
};

const direct = (t: number, l: Layout, m1: ModalSpec, m2: ModalSpec): Actor => {
	const seatX = l.chairX;
	const seatY = l.seatHip;
	const standY = l.standHip;
	const doorX = l.door.x + Math.floor(l.door.w / 2);
	const base: Actor = { pose: null, seated: false, mugOnDesk: false, chairDx: 0 };

	if (t < T.walkIn[0]) return base;
	if (t < T.walkIn[1]) {
		const p = span(t, T.walkIn[0], T.walkIn[1]);
		const x = Math.round(lerp(doorX, seatX - 2, easeOut(p * 0.92 + 0.08 * p * p)));
		return {
			...base,
			clipX: l.door.x,
			pose: { view: "side", x, y: standY, legs: { kind: "walk", frame: Math.floor(x / 3) }, mugIn: "R" },
		};
	}
	if (t < T.placeMug[1]) {
		const p = span(t, T.placeMug[0], T.placeMug[1]);
		const reach: Arm = [10, -12, l.mugDesk.x - seatX + 3, l.mugDesk.y - standY + 4];
		return {
			...base,
			mugOnDesk: p > 0.6,
			pose: { view: "back", x: seatX, y: standY, legs: { kind: "stand" }, armR: reach, mugIn: p > 0.6 ? undefined : "R" },
		};
	}
	if (t < T.sitDown[1]) {
		const p = easeInOut(span(t, T.sitDown[0], T.sitDown[1]));
		return {
			...base,
			mugOnDesk: true,
			seated: p > 0.5,
			pose: { view: "back", x: seatX, y: Math.round(lerp(standY, seatY, p)), legs: { kind: p > 0.5 ? "none" : "stand" } },
		};
	}
	if (t < T.dispatch[0]) return { ...base, mugOnDesk: true, seated: true, pose: typing(t, seatX, seatY) };

	if (t < T.dispatch[1]) {
		// snaps his fingers at the rack: "go"
		const p = span(t, T.dispatch[0], T.dispatch[1]);
		const point: Arm = p < 0.15 ? [-11, -9, -14, -14] : [-12, -10, -19, -15];
		return {
			...base,
			mugOnDesk: true,
			seated: true,
			pose: {
				view: "back",
				x: seatX,
				y: seatY,
				headTurn: "left",
				armL: point,
				armR: REST_BEHIND_R,
			},
		};
	}

	if (t < T.converge[0]) return { ...base, mugOnDesk: true, seated: true, pose: typing(t, seatX, seatY) };

	if (t < T.lookUp[0]) {
		// leans back while the agents bring the PR over
		return {
			...base,
			mugOnDesk: true,
			seated: true,
			pose: { view: "back", x: seatX, y: seatY, headDy: -1, armsBehind: true, armL: REST_BEHIND_L, armR: REST_BEHIND_R },
		};
	}

	if (t < T.lookUp[1]) {
		// notices the modal: leans back, a beat of anticipation
		const crouch = t > T.lookUp[1] - 0.2 ? 1 : 0;
		return {
			...base,
			mugOnDesk: true,
			seated: true,
			pose: { view: "back", x: seatX, y: seatY + crouch, headDy: -1, armsBehind: true, armL: REST_BEHIND_L, armR: REST_BEHIND_R },
		};
	}
	const b1 = buttonTop(m1);
	const land1 = b1.y - 13;
	if (t < T.jump1[1]) {
		const p = span(t, T.jump1[0], T.jump1[1]);
		return {
			...base,
			mugOnDesk: true,
			chairDx: Math.round(3 * Math.sin(p * Math.PI)),
			pose: {
				view: "back",
				x: Math.round(lerp(seatX, b1.x, p)),
				y: Math.round(arc(p, seatY, land1, 14)),
				legs: { kind: "tuck" },
				armL: UP_L,
				armR: UP_R,
			},
		};
	}
	if (t < T.press1[1]) {
		const squash = t < T.press1[0] + 0.1 ? 1 : 0;
		return {
			...base,
			mugOnDesk: true,
			pose: { view: "back", x: b1.x, y: land1 + squash, legs: { kind: "spread" }, armL: OUT_L, armR: OUT_R },
		};
	}
	if (t < T.fall1[1]) {
		const p = span(t, T.fall1[0], T.fall1[1]);
		return {
			...base,
			mugOnDesk: true,
			seated: p >= 1,
			pose: {
				view: "back",
				x: Math.round(lerp(b1.x, seatX, p)),
				y: Math.round(arc(p, land1, seatY, 6)),
				legs: { kind: "tuck" },
				armL: UP_L,
				armR: UP_R,
			},
		};
	}
	if (t < T.crack[0]) return { ...base, mugOnDesk: true, seated: true, pose: typing(t, seatX, seatY) };

	if (t < T.crack[1]) {
		// cracks knuckles and rolls the shoulders before the big one
		const shake = Math.floor(t * 14) % 2;
		return {
			...base,
			mugOnDesk: true,
			seated: true,
			pose: {
				view: "back",
				x: seatX + (t > T.crack[0] + 0.45 ? shake : 0),
				y: seatY,
				armsBehind: true,
				armL: [-12, -7, -2, -10],
				armR: [11, -7, 1, -10],
				headDy: t > T.crack[0] + 0.45 ? 0 : -1,
			},
		};
	}
	const b2 = buttonTop(m2);
	const land2 = b2.y - 13;
	if (t < T.jump2[1]) {
		const p = span(t, T.jump2[0], T.jump2[1]);
		const views = ["back", "side", "front", "side"] as const;
		const spin = p < 0.85 ? views[Math.floor(p * 12) % 4] : "back";
		return {
			...base,
			mugOnDesk: true,
			chairDx: Math.round(4 * Math.sin(p * Math.PI)),
			pose: {
				view: spin,
				facingLeft: Math.floor(p * 12) % 4 === 3,
				x: Math.round(lerp(seatX, b2.x, p)),
				y: Math.round(arc(p, seatY, land2, 18)),
				legs: { kind: spin === "side" ? "stand" : "tuck" },
				armL: UP_L,
				armR: UP_R,
			},
		};
	}
	if (t < T.press2[1]) {
		const squash = t < T.press2[0] + 0.1 ? 2 : t < T.press2[0] + 0.18 ? 1 : 0;
		return {
			...base,
			mugOnDesk: true,
			pose: { view: "back", x: b2.x, y: land2 + squash, legs: { kind: "spread" }, armL: UP_L, armR: UP_R },
		};
	}
	if (t < T.fall2[1]) {
		const p = span(t, T.fall2[0], T.fall2[1]);
		return {
			...base,
			mugOnDesk: true,
			seated: p >= 1,
			pose: {
				view: "back",
				x: Math.round(lerp(b2.x, seatX, p)),
				y: Math.round(arc(p, land2, seatY, 8)),
				legs: { kind: "tuck" },
				armL: UP_L,
				armR: UP_R,
			},
		};
	}
	if (t < T.cheer[1]) {
		// spins the chair round to celebrate with the viewer
		const bounce = Math.floor(t * 5) % 2;
		const wave = Math.floor(t * 5) % 2 ? 1 : -1;
		const turning = t < T.cheer[0] + 0.12 || t > T.cheer[1] - 0.12;
		return {
			...base,
			mugOnDesk: true,
			seated: true,
			turned: !turning,
			pose: {
				view: turning ? "side" : "front",
				grin: !turning,
				legs: { kind: turning ? "stand" : "seatedFront" },
				x: seatX,
				y: seatY - bounce,
				armL: [UP_L[0], UP_L[1], UP_L[2] - wave, UP_L[3]],
				armR: [UP_R[0], UP_R[1], UP_R[2] + wave, UP_R[3]],
			},
		};
	}
	if (t < T.sip[1]) {
		// leans back with the coffee: the earned sip
		const p = span(t, T.sip[0], T.sip[1]);
		const up = p > 0.15 && p < 0.85;
		return {
			...base,
			seated: true,
			pose: {
				view: "back",
				x: seatX,
				y: seatY,
				headDy: up ? -1 : 0,
				armL: REST_BEHIND_L,
				armR: up ? [10, -10, 5, -17] : [10, -7, 9, -11],
				headTurn: up ? undefined : "right",
				mugIn: "R",
			},
		};
	}
	if (t < T.standUp[1]) {
		const p = span(t, T.standUp[0], T.standUp[1]);
		return {
			...base,
			pose: { view: "side", facingLeft: true, x: seatX, y: Math.round(lerp(seatY, standY, p)), legs: { kind: "stand" }, mugIn: "R" },
		};
	}
	if (t < T.walkOut[1]) {
		const p = span(t, T.walkOut[0], T.walkOut[1]);
		const x = Math.round(lerp(seatX, doorX, easeInOut(p)));
		return {
			...base,
			clipX: l.door.x,
			pose: {
				view: "side",
				facingLeft: true,
				x,
				y: standY,
				legs: { kind: "walk", frame: Math.floor(-x / 3) },
				mugIn: "R",
			},
		};
	}
	return base;
};

/* ───────────── chair ───────────── */

const drawChairBase = (ctx: CanvasRenderingContext2D, x: number, hip: number) => {
	// gas lift + five-star base with wheels
	rect(ctx, x - 1, hip + 4, 3, FLOOR_Y - hip - 5, P.ink);
	rect(ctx, x, hip + 4, 1, FLOOR_Y - hip - 5, P.chairHi);
	rect(ctx, x - 9, FLOOR_Y - 2, 19, 2, P.ink);
	rect(ctx, x - 8, FLOOR_Y - 2, 17, 1, P.chair);
	for (const wx of [x - 9, x, x + 9]) {
		rect(ctx, wx - 1, FLOOR_Y, 3, 2, P.ink);
		rect(ctx, wx, FLOOR_Y, 1, 1, P.chairHi);
	}
	// seat
	rect(ctx, x - 10, hip + 1, 21, 4, P.ink);
	rect(ctx, x - 9, hip + 2, 19, 2, P.chair);
	rect(ctx, x - 9, hip + 2, 19, 1, P.chairHi);
};

/** Low-back chair: covers only the hips so the torso and arms stay readable. */
const drawChairBack = (ctx: CanvasRenderingContext2D, x: number, hip: number) => {
	const top = hip - 3;
	rect(ctx, x - 8, top, 17, 7, P.ink);
	rect(ctx, x - 9, top + 1, 19, 5, P.ink);
	rect(ctx, x - 8, top + 1, 17, 4, P.chair);
	rect(ctx, x - 7, top + 1, 15, 1, P.chairHi);
	for (let i = -6; i <= 6; i += 2) rect(ctx, x + i, top + 3, 1, 1, P.chairDark);
	// orange accent stitching: a nod to the brand
	rect(ctx, x - 8, top + 5, 17, 1, P.accentDark);
};

/* ───────────── public API ───────────── */

export type Scene = {
	render: (t: number) => void;
	/** Night room for the dark site theme, daylight for the light one. */
	setTheme: (theme: SceneTheme) => void;
	readonly width: number;
	readonly height: number;
};

export const createScene = (canvas: HTMLCanvasElement, initialTheme: SceneTheme = "night"): Scene => {
	const ctx = canvas.getContext("2d");
	if (!ctx) throw new Error("2D canvas unavailable");
	const layout = makeLayout();
	const ms = modals(layout);
	canvas.width = layout.w;
	canvas.height = layout.h;
	ctx.imageSmoothingEnabled = false;
	// static diorama, baked once per theme
	const room = document.createElement("canvas");
	room.width = layout.w;
	room.height = layout.h;
	const rctx = room.getContext("2d");
	let theme = initialTheme;
	const bake = () => {
		setSceneTheme(theme);
		if (!rctx) return;
		rctx.imageSmoothingEnabled = false;
		rctx.clearRect(0, 0, layout.w, layout.h);
		drawStaticRoom(rctx, layout);
	};
	bake();
	const setTheme = (next: SceneTheme) => {
		if (next === theme) return;
		theme = next;
		bake();
	};

	const render = (time: number) => {
		const t = ((time % LOOP) + LOOP) % LOOP;
		setSceneTheme(theme);
		const l = layout;
		const [m1, m2] = ms;
		const actor = direct(t, l, m1, m2);
		const shake = t >= T.press2[0] && t < T.press2[0] + 0.16 ? (Math.floor(t * 40) % 2 ? 1 : -1) : 0;

		ctx.imageSmoothingEnabled = false;
		ctx.setTransform(1, 0, 0, 1, 0, 0);
		ctx.clearRect(0, 0, l.w, l.h);
		ctx.translate(0, shake);

		ctx.drawImage(room, 0, 0);
		drawRoomLife(ctx, l, t, doorOpenAmount(t));
		drawDispatchFlash(ctx, l, t);
		drawMonitorGlow(ctx, l, t);
		drawScreens(ctx, l, t);

		// mug on the desk + steam
		if (actor.mugOnDesk) {
			ctx.drawImage(characterSprites().mug, l.mugDesk.x, l.mugDesk.y);
			drawSteam(ctx, l.mugDesk.x + 2, l.mugDesk.y - 1, t);
		}

		const chairX = l.chairX + actor.chairDx;
		drawChairBase(ctx, chairX, l.seatHip);
		if (!actor.seated || actor.turned) drawChairBack(ctx, chairX, l.seatHip);

		const modalFirst = actor.pose && !actor.seated && actor.pose.y < l.seatHip - 20;
		if (modalFirst) {
			drawModal(ctx, m1, t);
			drawModal(ctx, m2, t);
		}

		if (actor.pose) {
			ctx.save();
			if (actor.clipX !== undefined) {
				ctx.beginPath();
				ctx.rect(actor.clipX, 0, l.w - actor.clipX, l.h);
				ctx.clip();
			}
			drawCharacter(ctx, actor.pose);
			const lit = screenPower(t, BOOT.C);
			if (lit > 0 && actor.pose.view === "back" && !actor.pose.headTurn) {
				drawRim(ctx, actor.pose, t >= LIVE_AT && t < T.screensOn[1] ? P.ok : P.coolLight, 0.75 * lit);
			}
			ctx.restore();
			if (actor.pose.mugIn && actor.pose.view === "side") {
				const dir = actor.pose.facingLeft ? -1 : 1;
				drawSteam(ctx, actor.pose.x + 5 * dir - 1, actor.pose.y - 10, t);
			}
			if (actor.pose.mugIn === "R" && actor.pose.view === "back" && t >= T.sip[0] && t < T.sip[1]) {
				drawSteam(ctx, actor.pose.x + 5, actor.pose.y - 24, t, true);
			}
		}
		if (actor.seated && !actor.turned) drawChairBack(ctx, chairX, l.seatHip);

		if (!modalFirst) {
			drawModal(ctx, m1, t);
			drawModal(ctx, m2, t);
		}

		// the agents: flights, work effects, PR card and tool-call bubbles
		drawAgents(ctx, l, t);
		drawHearts(ctx, l, t);
		// finger snap that dispatches them
		drawBurst(ctx, t, T.dispatch[0] + 0.1, l.chairX - 19, l.seatHip - 15, 10, 5, [P.modal, P.codeFn, P.warn], 0.6);

		// approval feedback
		const b1 = buttonTop(m1);
		drawBurst(ctx, t, T.press1[0], b1.x, b1.y, 26, 3, [P.ok, P.codeFn, P.modal, P.warn]);
		drawCheckStamp(ctx, t, T.modal1Close[1] - 0.05, l.modal1.x + Math.floor(l.modal1.w / 2), l.modal1.y + 12);
		const b2 = buttonTop(m2);
		drawBurst(ctx, t, T.press2[0], b2.x, b2.y, 40, 9, [P.accent, P.warn, P.accentHi, P.modal], 1.3);
		drawConfetti(ctx, t, LIVE_AT + 0.05, l.cx, l.modal2.y + 10, 70, l.w);
		drawRocket(ctx, t, LIVE_AT + 0.35, l.monR.x + Math.floor(l.monR.w / 2) - 2, l.monR.y - 9);

		ctx.setTransform(1, 0, 0, 1, 0, 0);
	};

	return { render, setTheme, width: layout.w, height: layout.h };
};
