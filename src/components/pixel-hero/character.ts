import { P } from "./palette";
import { flipX, line, mirrored, rect, sprite } from "./pixels";

/**
 * Enderson's pixel avatar: black beanie, tan skin, short dark beard, brown tee,
 * forearm tattoo and a watch on the left wrist. Heads and torsos are hand-drawn
 * sprites; arms and legs are drawn as outlined pixel limbs so poses stay flexible.
 */

const LEGEND = {
	k: P.ink,
	b: P.beanie,
	B: P.beanieHi,
	c: P.beanieCuff,
	s: P.skin,
	S: P.skinShade,
	H: P.skinHi,
	h: P.hair,
	d: P.beard,
	t: P.shirt,
	u: P.shirtHi,
	T: P.shirtShade,
	p: P.pants,
};

let cache: ReturnType<typeof build> | null = null;

const build = () => {
	const headBack = sprite(
		mirrored([
			"...kkk",
			"..kbbb",
			".kbBbb",
			".kbBbb",
			"kbbbbb",
			"kccccc",
			"kccccc",
			"kShhhh",
			"kShhhh",
			".kShhh",
			"..kSss",
		]),
		LEGEND,
	);
	const headFront = sprite(
		mirrored([
			"...kkk",
			"..kbbb",
			".kbBbb",
			".kbBbb",
			"kbbbbb",
			"kccccc",
			"kccccc",
			"kSssss",
			"kSskss",
			".ksssH",
			".kdddk",
			"..kddd",
		]),
		LEGEND,
	);
	const headSide = sprite(
		[
			"...kkkkk....",
			"..kbbbbbk...",
			".kbBBbbbbk..",
			".kbBbbbbbbk.",
			"kbbbbbbbbbk.",
			"kcccccccccck",
			"kccccccccck.",
			"khSssssksk..",
			"khssssssssk.",
			".khsddddddk.",
			"..kSdddddk..",
		],
		LEGEND,
	);
	const torsoBack = sprite(
		mirrored([".kkkkk", "kuuttt", "kutttt", "kTtttt", "kTtttt", "kTtttt", "kTtttT", "kTTttT", "kppppp"]),
		LEGEND,
	);
	const torsoFront = sprite(
		mirrored([".kkkks", "kuuttk", "kutttt", "kTtttt", "kTtttt", "kTtttt", "kTtttt", "kTTttt", "kppppp"]),
		LEGEND,
	);
	const torsoSide = sprite(
		["..kkkk..", ".kuuutk.", "kuttttk.", "kTttttk.", "kTttttk.", "kTtttttk", "kTttttTk", "kTTtttTk", "kppppppk"],
		LEGEND,
	);
	const mug = sprite(
		["kkkkk..", "kHmmkkk", "kmmmk.k", "kmmmkkk", "kSSSk..", ".kkk..."],
		{ k: P.ink, m: P.mug, H: P.mugHi, S: P.mugShade },
	);
	return {
		headBack,
		headFront,
		headSide,
		headSideL: flipX(headSide),
		torsoBack,
		torsoFront,
		torsoSide,
		torsoSideL: flipX(torsoSide),
		mug,
	};
};

export const characterSprites = () => {
	if (!cache) cache = build();
	return cache;
};

export type View = "back" | "front" | "side";
/** [elbowDx, elbowDy, handDx, handDy] relative to the hip anchor. */
export type Arm = [number, number, number, number];
export type Legs =
	| { kind: "none" }
	| { kind: "stand" }
	| { kind: "tuck" }
	| { kind: "spread" }
	| { kind: "seatedFront" }
	| { kind: "walk"; frame: number };

export type Pose = {
	view: View;
	/** Hip anchor (bottom-centre of the torso). */
	x: number;
	y: number;
	/** Side view faces right unless `facingLeft`. */
	facingLeft?: boolean;
	armL?: Arm;
	armR?: Arm;
	/** Draw arms behind the torso (hands reaching away from the viewer). */
	armsBehind?: boolean;
	legs?: Legs;
	mugIn?: "L" | "R";
	headDy?: number;
};

const REST_L: Arm = [-7, -4, -7, 0];
const REST_R: Arm = [6, -4, 6, 0];

/** Outlined limb: 1px ink outline around a 2px body. */
const limb = (
	ctx: CanvasRenderingContext2D,
	sx: number,
	sy: number,
	ex: number,
	ey: number,
	hx: number,
	hy: number,
	sleeve: boolean,
	tattoo: boolean,
	watch: boolean,
) => {
	line(ctx, sx, sy, ex, ey, P.ink, 4);
	line(ctx, ex, ey, hx, hy, P.ink, 4);
	line(ctx, sx, sy, ex, ey, P.skin, 2);
	line(ctx, ex, ey, hx, hy, P.skin, 2);
	if (sleeve) {
		const mx = sx + (ex - sx) * 0.55;
		const my = sy + (ey - sy) * 0.55;
		line(ctx, sx, sy, mx, my, P.shirt, 3);
	}
	// shading on the forearm
	const fx = ex + (hx - ex) * 0.5;
	const fy = ey + (hy - ey) * 0.5;
	if (tattoo) rect(ctx, fx, fy, 1, 1, P.tattoo);
	if (watch) {
		const wx = ex + (hx - ex) * 0.8;
		const wy = ey + (hy - ey) * 0.8;
		rect(ctx, wx, wy, 1, 1, P.watch);
	}
	// hand
	rect(ctx, hx - 1, hy - 1, 3, 3, P.ink);
	rect(ctx, hx, hy, 1, 1, P.skinHi);
};

const leg = (ctx: CanvasRenderingContext2D, hx: number, hy: number, kx: number, ky: number, fx: number, fy: number, dir: number) => {
	line(ctx, hx, hy, kx, ky, P.ink, 5);
	line(ctx, kx, ky, fx, fy, P.ink, 5);
	line(ctx, hx, hy, kx, ky, P.pants, 3);
	line(ctx, kx, ky, fx, fy, P.pants, 3);
	// sneaker
	const sx = dir >= 0 ? fx - 2 : fx - 3;
	rect(ctx, sx - 1, fy, 7, 4, P.ink);
	rect(ctx, sx, fy + 1, 5, 2, P.shoe);
	rect(ctx, sx, fy + 2, 5, 1, P.shoeShade);
};

const drawArm = (
	ctx: CanvasRenderingContext2D,
	pose: Pose,
	side: "L" | "R",
	arm: Arm,
	shoulderX: number,
	shoulderY: number,
) => {
	const { x, y } = pose;
	const [ex, ey, hx, hy] = arm;
	const showDetails = pose.view !== "back" || !pose.armsBehind;
	limb(
		ctx,
		shoulderX,
		shoulderY,
		x + ex,
		y + ey,
		x + hx,
		y + hy,
		true,
		side === "R" && showDetails,
		side === "L" && showDetails,
	);
	if (pose.mugIn === side) {
		const { mug } = characterSprites();
		ctx.drawImage(mug, Math.round(x + hx - 3), Math.round(y + hy - 5));
	}
};

const drawLegsFrontBack = (ctx: CanvasRenderingContext2D, pose: Pose) => {
	const legs = pose.legs ?? { kind: "none" };
	const { x, y } = pose;
	if (legs.kind === "stand") {
		leg(ctx, x - 3, y, x - 3, y + 4, x - 3, y + 8, -1);
		leg(ctx, x + 2, y, x + 2, y + 4, x + 2, y + 8, 1);
	} else if (legs.kind === "tuck") {
		leg(ctx, x - 3, y, x - 6, y + 3, x - 4, y + 6, -1);
		leg(ctx, x + 2, y, x + 5, y + 3, x + 3, y + 6, 1);
	} else if (legs.kind === "seatedFront") {
		// knees towards the viewer, sneakers dangling under the seat
		leg(ctx, x - 3, y + 1, x - 4, y + 4, x - 4, y + 7, -1);
		leg(ctx, x + 2, y + 1, x + 3, y + 4, x + 3, y + 7, 1);
	} else if (legs.kind === "spread") {
		leg(ctx, x - 3, y, x - 5, y + 4, x - 6, y + 8, -1);
		leg(ctx, x + 2, y, x + 4, y + 4, x + 5, y + 8, 1);
	}
};

/** Walk cycle foot offsets [dx, lift] for the two legs, per frame. */
const WALK: Array<[[number, number], [number, number]]> = [
	[
		[4, 0],
		[-3, 0],
	],
	[
		[1, 0],
		[-1, 2],
	],
	[
		[-3, 0],
		[4, 0],
	],
	[
		[-1, 2],
		[1, 0],
	],
];

const drawSide = (ctx: CanvasRenderingContext2D, pose: Pose) => {
	const s = characterSprites();
	const dir = pose.facingLeft ? -1 : 1;
	const legs = pose.legs ?? { kind: "stand" };
	const frame = legs.kind === "walk" ? ((legs.frame % 4) + 4) % 4 : 0;
	const bob = legs.kind === "walk" && frame % 2 === 1 ? -1 : 0;
	const x = pose.x;
	const y = pose.y + bob;
	const ground = pose.y + 8;
	const feet = legs.kind === "walk" ? WALK[frame] : WALK[1].map(() => [0, 0] as [number, number]);
	// back arm swings opposite the far leg
	const swing = legs.kind === "walk" ? [-2, 0, 2, 0][frame] : 0;
	limb(ctx, x - dir, y - 7, x - dir + swing * dir, y - 3, x + (swing * 2 - 1) * dir, y + 1, true, false, false);
	const [far, near] = feet;
	leg(ctx, x, y, x + (far[0] / 2 + 1) * dir, y + 4 - far[1], x + far[0] * dir, ground - far[1], dir);
	ctx.drawImage(pose.facingLeft ? s.torsoSideL : s.torsoSide, Math.round(x - 4), Math.round(y - 9));
	leg(ctx, x, y, x + (near[0] / 2 + 1) * dir, y + 4 - near[1], x + near[0] * dir, ground - near[1], dir);
	ctx.drawImage(pose.facingLeft ? s.headSideL : s.headSide, Math.round(x - 6 + (pose.facingLeft ? 0 : 1)), Math.round(y - 19));
	// front arm carries the mug
	limb(ctx, x + dir, y - 7, x + 2 * dir, y - 3, x + 5 * dir, y - 4, true, true, false);
	if (pose.mugIn) {
		ctx.drawImage(pose.facingLeft ? flipMug() : s.mug, Math.round(x + 5 * dir - 3), Math.round(y - 9));
	}
};

let mugL: HTMLCanvasElement | null = null;
const flipMug = () => {
	if (!mugL) mugL = flipX(characterSprites().mug);
	return mugL;
};

export const drawCharacter = (ctx: CanvasRenderingContext2D, pose: Pose) => {
	if (pose.view === "side") {
		drawSide(ctx, pose);
		return;
	}
	const s = characterSprites();
	const { x, y } = pose;
	const armL = pose.armL ?? REST_L;
	const armR = pose.armR ?? REST_R;
	const shoulderL: [number, number] = [x - 5, y - 7];
	const shoulderR: [number, number] = [x + 4, y - 7];
	drawLegsFrontBack(ctx, pose);
	if (pose.armsBehind) {
		drawArm(ctx, pose, "L", armL, ...shoulderL);
		drawArm(ctx, pose, "R", armR, ...shoulderR);
	}
	ctx.drawImage(pose.view === "front" ? s.torsoFront : s.torsoBack, Math.round(x - 6), Math.round(y - 9));
	if (!pose.armsBehind) {
		drawArm(ctx, pose, "L", armL, ...shoulderL);
		drawArm(ctx, pose, "R", armR, ...shoulderR);
	}
	const head = pose.view === "front" ? s.headFront : s.headBack;
	ctx.drawImage(head, Math.round(x - 6), Math.round(y - 19 + (pose.headDy ?? 0) - (pose.view === "front" ? 1 : 0)));
};

/** Cool monitor light catching the silhouette edges (back view). */
export const drawRim = (ctx: CanvasRenderingContext2D, pose: Pose, color: string, alpha: number) => {
	const { x, y } = pose;
	const hy = y - 19 + (pose.headDy ?? 0);
	ctx.save();
	ctx.globalAlpha = alpha;
	ctx.fillStyle = color;
	// beanie crown
	ctx.fillRect(x - 3, hy + 1, 6, 1);
	ctx.fillRect(x - 4, hy + 2, 1, 1);
	ctx.fillRect(x + 3, hy + 2, 1, 1);
	ctx.fillRect(x - 5, hy + 3, 1, 2);
	ctx.fillRect(x + 4, hy + 3, 1, 2);
	// shoulders
	ctx.fillRect(x - 5, y - 8, 3, 1);
	ctx.fillRect(x + 2, y - 8, 3, 1);
	ctx.restore();
};
