/**
 * Scene geometry. Height is fixed; width follows the container so the room
 * extends sideways on wide screens while the desk stays centred.
 */
export const SCENE_H = 120;
export const FLOOR_Y = 100;
/** Narrowest logical width that still frames door, desk and window. */
export const MIN_W = 184;
export const MAX_W = 320;

export type Box = { x: number; y: number; w: number; h: number };

export type Layout = {
	w: number;
	h: number;
	cx: number;
	desk: { x0: number; x1: number; top: number };
	monL: Box;
	monC: Box;
	monR: Box;
	door: Box;
	window: Box;
	neon: { x: number; y: number };
	shelf: { x0: number; x1: number; y: number };
	plantX: number;
	rack: Box;
	poster: Box;
	lamp: { x: number; y: number };
	mugDesk: { x: number; y: number };
	chairX: number;
	/** Hip height when seated / standing. */
	seatHip: number;
	standHip: number;
	modal1: Box;
	modal2: Box;
};

export const makeLayout = (w: number): Layout => {
	const cx = Math.floor(w / 2);
	return {
		w,
		h: SCENE_H,
		cx,
		desk: { x0: cx - 64, x1: cx + 64, top: 74 },
		monL: { x: cx - 63, y: 46, w: 32, h: 22 },
		monC: { x: cx - 25, y: 36, w: 50, h: 32 },
		monR: { x: cx + 31, y: 46, w: 32, h: 22 },
		door: { x: cx - 100, y: 66, w: 18, h: 34 },
		window: { x: cx + 70, y: 14, w: 34, h: 40 },
		neon: { x: cx - 102, y: 50 },
		shelf: { x0: cx + 34, x1: cx + 62, y: 36 },
		plantX: cx + 72,
		rack: { x: cx - 130, y: 52, w: 18, h: 48 },
		poster: { x: cx + 114, y: 18, w: 24, h: 30 },
		lamp: { x: cx - 57, y: 74 },
		mugDesk: { x: cx + 15, y: 68 },
		chairX: cx,
		seatHip: 92,
		standHip: 89,
		modal1: { x: cx - 33, y: 16, w: 66, h: 28 },
		modal2: { x: cx - 40, y: 13, w: 80, h: 33 },
	};
};
