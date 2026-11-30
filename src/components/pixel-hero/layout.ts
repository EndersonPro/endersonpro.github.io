/**
 * Scene geometry. The room is a fixed-size diorama: a cut-away box (wall + floor
 * slab) with a transparent canvas around it, so it sits on the page background
 * in both themes instead of filling a rectangle with empty wall.
 */
export const SCENE_W = 256;
export const SCENE_H = 124;
export const FLOOR_Y = 100;

export type Box = { x: number; y: number; w: number; h: number };

export type Layout = {
	w: number;
	h: number;
	cx: number;
	/** Inner wall bounds (the cut edges are drawn just outside). */
	wall: { x0: number; x1: number; top: number };
	/** Floor slab: top surface from FLOOR_Y to `front`, then the front face. */
	slab: { x0: number; x1: number; front: number; bottom: number };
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
	whiteboard: Box;
	clock: { x: number; y: number };
	frames: Array<Box>;
	tower: Box;
	phone: { x: number; y: number };
	bookcase: Box;
	hangingPlant: { x: number; y: number };
	lamp: { x: number; y: number };
	mugDesk: { x: number; y: number };
	chairX: number;
	/** Hip height when seated / standing. */
	seatHip: number;
	standHip: number;
	modal1: Box;
	modal2: Box;
};

export const makeLayout = (): Layout => {
	const w = SCENE_W;
	const cx = Math.floor(w / 2);
	return {
		w,
		h: SCENE_H,
		cx,
		wall: { x0: 6, x1: w - 6, top: 6 },
		slab: { x0: 3, x1: w - 3, front: 112, bottom: 117 },
		desk: { x0: cx - 64, x1: cx + 64, top: 74 },
		monL: { x: cx - 63, y: 46, w: 32, h: 22 },
		monC: { x: cx - 25, y: 36, w: 50, h: 32 },
		monR: { x: cx + 31, y: 46, w: 32, h: 22 },
		door: { x: 30, y: 66, w: 18, h: 34 },
		window: { x: cx + 70, y: 14, w: 34, h: 40 },
		neon: { x: 26, y: 51 },
		shelf: { x0: cx + 32, x1: cx + 64, y: 40 },
		plantX: cx + 96,
		rack: { x: 10, y: 54, w: 14, h: 46 },
		poster: { x: cx + 39, y: 9, w: 18, h: 22 },
		whiteboard: { x: 11, y: 12, w: 46, h: 30 },
		clock: { x: cx, y: 19 },
		frames: [
			{ x: 62, y: 16, w: 13, h: 10 },
			{ x: 78, y: 20, w: 9, h: 12 },
		],
		tower: { x: cx - 61, y: 80, w: 12, h: 20 },
		phone: { x: cx + 23, y: 72 },
		bookcase: { x: cx + 70, y: 78, w: 22, h: 22 },
		hangingPlant: { x: w - 16, y: 6 },
		lamp: { x: cx - 57, y: 74 },
		mugDesk: { x: cx + 14, y: 68 },
		chairX: cx,
		seatHip: 92,
		standHip: 89,
		modal1: { x: cx - 33, y: 16, w: 66, h: 28 },
		modal2: { x: cx - 40, y: 13, w: 80, h: 33 },
	};
};
