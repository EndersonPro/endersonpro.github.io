import { P } from "./palette";
import { flipX, line, mirrored, rect, sprite } from "./pixels";

/**
 * Enderson's pixel avatar, drawn from his profile photo: black ribbed beanie with
 * an orange tag, tan skin, dark fade under the beanie, full short beard and
 * moustache, small earring, brown tee with the site's orange dot, forearm tattoo
 * and a watch on the left wrist.
 *
 * Heads and torsos are hand-placed sprites (14 px wide); arms and legs are drawn
 * as outlined pixel limbs so every pose in the timeline stays flexible.
 */

const legend = () => ({
  k: P.ink,
  b: P.beanie,
  B: P.beanieHi,
  c: P.beanieCuff,
  g: P.beanieRib,
  o: P.tag,
  s: P.skin,
  S: P.skinShade,
  H: P.skinHi,
  n: P.skinShade,
  h: P.hair,
  d: P.beard,
  e: P.modal,
  m: P.lip,
  r: P.watch,
  t: P.shirt,
  u: P.shirtHi,
  T: P.shirtShade,
  a: P.accent,
  p: P.pants,
});

/** Replace single characters in a sprite map: [row, col, char]. */
const patch = (rows: Array<string>, edits: Array<[number, number, string]>) => {
  const out = [...rows];
  for (const [r, c, ch] of edits) out[r] = out[r].slice(0, c) + ch + out[r].slice(c + 1);
  return out;
};

const HEAD_BACK = patch(
  mirrored([
    "....kkk",
    "..kkbbb",
    ".kbbBbb",
    ".kbBBbb",
    "kbbBbbb",
    "kbbbbbb",
    "kcgcgcg",
    "kcgcgcg",
    "ksShhhh",
    "ksShhhh",
    ".kSshsh",
    "...kSss",
    "...kSss",
  ]),
  [
    // sheen only on the left, tag stitched on the cuff
    [2, 9, "b"],
    [3, 9, "b"],
    [3, 10, "b"],
    [4, 10, "b"],
    [6, 3, "o"],
    [7, 3, "o"],
    // earring on his left ear
    [10, 1, "r"],
  ],
);

const FACE_ROWS = [
  "....kkk",
  "..kkbbb",
  ".kbbBbb",
  ".kbBBbb",
  "kbbBbbb",
  "kcgcgcg",
  "kcgcgcg",
  "kssssss",
  "kshhhss",
  "kSsekss",
  "kSssssn",
  ".kddddd",
  ".kdddmm",
  "..kdddd",
];

const HEAD_FRONT = patch(mirrored(FACE_ROWS), [
  [2, 9, "b"],
  [3, 9, "b"],
  [3, 10, "b"],
  [4, 10, "b"],
  [5, 10, "o"],
  [6, 10, "o"],
  [10, 0, "r"],
]);

/** Cheering: open grin showing teeth. */
const HEAD_FRONT_CHEER = patch(HEAD_FRONT, [
  [12, 5, "k"],
  [12, 6, "e"],
  [12, 7, "e"],
  [12, 8, "k"],
  [11, 5, "m"],
  [11, 8, "m"],
]);

const HEAD_SIDE = [
  "...kkkkkk.....",
  "..kbbbbbbk....",
  ".kbBBbbbbbk...",
  ".kbBbbbbbbbk..",
  "kbbbbbbbbbbbk.",
  "kcgcgcgcgcgcgk",
  "kcgcgcgcgcgck.",
  "khhhSssshhsk..",
  "khhsSsssekssk.",
  "khhsSssssssnsk",
  ".khdrdssssdddk",
  "..kdddddmmddk.",
  "...kddddddddk.",
  "....kSssk.....",
];

const TORSO_BACK = patch(
  mirrored([
    "..kkkkk",
    ".kuuttt",
    "kuutttt",
    "kuttttt",
    "kTttttt",
    "kTtttTt",
    "kTttttt",
    "kTTtttT",
    "kTTTttt",
    "kpppppp",
  ]),
  [[2, 9, "a"]],
);

const TORSO_FRONT = patch(
  mirrored([
    "..kkkss",
    ".kuutkS",
    "kuutttk",
    "kuttttt",
    "kTttttt",
    "kTttttt",
    "kTtttTt",
    "kTTtttt",
    "kTTTttt",
    "kpppppp",
  ]),
  [[3, 4, "a"]],
);

const TORSO_SIDE = [
  "..kkkkk..",
  ".kuuuttk.",
  "kuuttttk.",
  "kuttttttk",
  "kTtttttk.",
  "kTtttttk.",
  "kTttttTk.",
  "kTTtttTk.",
  "kTTTtttk.",
  "kpppppppk",
];

const MUG = ["kkkkk..", "kHmmkkk", "kmmmk.k", "kmmmkkk", "kSSSk..", ".kkk..."];

let cache: ReturnType<typeof build> | null = null;

const build = () => {
  const L = legend();
  const headSide = sprite(HEAD_SIDE, L);
  const torsoSide = sprite(TORSO_SIDE, L);
  const mug = sprite(MUG, { k: P.ink, m: P.mug, H: P.mugHi, S: P.mugShade });
  return {
    headBack: sprite(HEAD_BACK, L),
    headFront: sprite(HEAD_FRONT, L),
    headFrontCheer: sprite(HEAD_FRONT_CHEER, L),
    headSide,
    headSideL: flipX(headSide),
    torsoBack: sprite(TORSO_BACK, L),
    torsoFront: sprite(TORSO_FRONT, L),
    torsoSide,
    torsoSideL: flipX(torsoSide),
    mug,
    mugL: flipX(mug),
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
  /** Head turned to one side (profile), in back or front view. */
  headTurn?: "left" | "right";
  /** Front view: open grin. */
  grin?: boolean;
};

/** Height of the art above the hip, for effects that attach to the head. */
export const HEAD_TOP = 22;

const REST_L: Arm = [-8, -4, -8, 1];
const REST_R: Arm = [7, -4, 7, 1];

/** Outlined limb: 1px ink outline around a 3px body, short sleeve on top. */
const limb = (
  ctx: CanvasRenderingContext2D,
  sx: number,
  sy: number,
  ex: number,
  ey: number,
  hx: number,
  hy: number,
  tattoo: boolean,
  watch: boolean,
  shade = false,
) => {
  line(ctx, sx, sy, ex, ey, P.ink, 5);
  line(ctx, ex, ey, hx, hy, P.ink, 5);
  const skin = shade ? P.skinShade : P.skin;
  line(ctx, sx, sy, ex, ey, skin, 3);
  line(ctx, ex, ey, hx, hy, skin, 3);
  // sleeve covers the top half of the upper arm
  const mx = sx + (ex - sx) * 0.55;
  const my = sy + (ey - sy) * 0.55;
  line(ctx, sx, sy, mx, my, shade ? P.shirtShade : P.shirt, 3);
  rect(ctx, mx - 1, my, 3, 1, P.shirtShade);
  if (tattoo) {
    const fx = ex + (hx - ex) * 0.45;
    const fy = ey + (hy - ey) * 0.45;
    rect(ctx, fx, fy, 1, 1, P.tattoo);
    rect(ctx, fx + 1, fy + 1, 1, 1, P.tattoo);
  }
  if (watch) {
    const wx = ex + (hx - ex) * 0.78;
    const wy = ey + (hy - ey) * 0.78;
    rect(ctx, wx - 1, wy, 3, 1, P.watch);
  }
  // hand
  rect(ctx, hx - 1, hy - 1, 4, 4, P.ink);
  rect(ctx, hx, hy, 2, 2, skin);
  rect(ctx, hx, hy, 1, 1, P.skinHi);
};

const leg = (
  ctx: CanvasRenderingContext2D,
  hx: number,
  hy: number,
  kx: number,
  ky: number,
  fx: number,
  fy: number,
  dir: number,
  shade = false,
) => {
  line(ctx, hx, hy, kx, ky, P.ink, 5);
  line(ctx, kx, ky, fx, fy, P.ink, 5);
  const c = shade ? P.pantsShade : P.pants;
  line(ctx, hx, hy, kx, ky, c, 3);
  line(ctx, kx, ky, fx, fy, c, 3);
  // knee highlight
  rect(ctx, kx, ky, 1, 1, shade ? P.pants : P.bezelHi);
  // sneaker: white upper, grey sole, orange heel tab
  const sx = dir >= 0 ? fx - 2 : fx - 4;
  rect(ctx, sx - 1, fy, 8, 4, P.ink);
  rect(ctx, sx, fy + 1, 6, 1, P.shoe);
  rect(ctx, sx, fy + 2, 6, 1, P.shoeShade);
  rect(ctx, dir >= 0 ? sx : sx + 5, fy + 1, 1, 1, P.accent);
};

const drawArm = (
  ctx: CanvasRenderingContext2D,
  pose: Pose,
  side: "L" | "R",
  arm: Arm,
  sx: number,
  sy: number,
) => {
  const { x, y } = pose;
  const [ex, ey, hx, hy] = arm;
  const details = pose.view !== "back" || !pose.armsBehind;
  limb(
    ctx,
    sx,
    sy,
    x + ex,
    y + ey,
    x + hx,
    y + hy,
    side === "R" && details,
    side === "L" && details,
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
    leg(ctx, x - 3, y, x - 3, y + 5, x - 3, y + 9, -1);
    leg(ctx, x + 2, y, x + 2, y + 5, x + 2, y + 9, 1);
  } else if (legs.kind === "tuck") {
    leg(ctx, x - 3, y, x - 7, y + 4, x - 4, y + 7, -1);
    leg(ctx, x + 2, y, x + 6, y + 4, x + 3, y + 7, 1);
  } else if (legs.kind === "seatedFront") {
    // knees towards the viewer, sneakers dangling under the seat
    leg(ctx, x - 3, y + 1, x - 4, y + 4, x - 4, y + 7, -1);
    leg(ctx, x + 2, y + 1, x + 3, y + 4, x + 3, y + 7, 1);
  } else if (legs.kind === "spread") {
    leg(ctx, x - 3, y, x - 6, y + 5, x - 7, y + 9, -1);
    leg(ctx, x + 2, y, x + 5, y + 5, x + 6, y + 9, 1);
  }
};

/** Walk cycle foot offsets [dx, lift] for the far and near legs, per frame. */
const WALK: Array<[[number, number], [number, number]]> = [
  [
    [5, 0],
    [-4, 0],
  ],
  [
    [1, 0],
    [-1, 3],
  ],
  [
    [-4, 0],
    [5, 0],
  ],
  [
    [-1, 3],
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
  const ground = pose.y + 9;
  const feet: [[number, number], [number, number]] =
    legs.kind === "walk"
      ? WALK[frame]
      : [
          [0, 0],
          [0, 0],
        ];
  const swing = legs.kind === "walk" ? [-3, 0, 3, 0][frame] : 0;
  // far arm swings opposite the far leg (in shadow)
  limb(
    ctx,
    x - dir,
    y - 8,
    x + (swing - 1) * dir,
    y - 3,
    x + (swing * 2 - 1) * dir,
    y + 1,
    false,
    false,
    true,
  );
  const [far, near] = feet;
  leg(
    ctx,
    x,
    y,
    x + (far[0] / 2 + 1) * dir,
    y + 5 - far[1],
    x + far[0] * dir,
    ground - far[1],
    dir,
    true,
  );
  ctx.drawImage(
    pose.facingLeft ? s.torsoSideL : s.torsoSide,
    Math.round(x - (pose.facingLeft ? 5 : 4)),
    Math.round(y - 10),
  );
  leg(
    ctx,
    x,
    y,
    x + (near[0] / 2 + 1) * dir,
    y + 5 - near[1],
    x + near[0] * dir,
    ground - near[1],
    dir,
  );
  ctx.drawImage(
    pose.facingLeft ? s.headSideL : s.headSide,
    Math.round(x - (pose.facingLeft ? 8 : 6)),
    Math.round(y - 23),
  );
  // near arm carries the mug
  limb(ctx, x + dir, y - 8, x + 2 * dir, y - 3, x + 6 * dir, y - 4, true, false);
  if (pose.mugIn) {
    ctx.drawImage(pose.facingLeft ? s.mugL : s.mug, Math.round(x + 6 * dir - 3), Math.round(y - 9));
  }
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
  const shoulderL: [number, number] = [x - 6, y - 8];
  const shoulderR: [number, number] = [x + 5, y - 8];
  drawLegsFrontBack(ctx, pose);
  if (pose.armsBehind) {
    drawArm(ctx, pose, "L", armL, ...shoulderL);
    drawArm(ctx, pose, "R", armR, ...shoulderR);
  }
  ctx.drawImage(
    pose.view === "front" ? s.torsoFront : s.torsoBack,
    Math.round(x - 7),
    Math.round(y - 10),
  );
  if (!pose.armsBehind) {
    drawArm(ctx, pose, "L", armL, ...shoulderL);
    drawArm(ctx, pose, "R", armR, ...shoulderR);
  }
  const dy = pose.headDy ?? 0;
  if (pose.headTurn) {
    const left = pose.headTurn === "left";
    ctx.drawImage(
      left ? s.headSideL : s.headSide,
      Math.round(x - (left ? 8 : 6)),
      Math.round(y - 23 + dy),
    );
  } else if (pose.view === "front") {
    ctx.drawImage(
      pose.grin ? s.headFrontCheer : s.headFront,
      Math.round(x - 7),
      Math.round(y - 23 + dy),
    );
  } else {
    ctx.drawImage(s.headBack, Math.round(x - 7), Math.round(y - 22 + dy));
  }
};

/** Cool monitor light catching the silhouette edges (back view). */
export const drawRim = (
  ctx: CanvasRenderingContext2D,
  pose: Pose,
  color: string,
  alpha: number,
) => {
  const { x, y } = pose;
  const hy = y - 22 + (pose.headDy ?? 0);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  // beanie crown
  ctx.fillRect(x - 3, hy + 1, 6, 1);
  ctx.fillRect(x - 5, hy + 2, 2, 1);
  ctx.fillRect(x + 3, hy + 2, 2, 1);
  ctx.fillRect(x - 6, hy + 3, 1, 3);
  ctx.fillRect(x + 5, hy + 3, 1, 3);
  // shoulders
  ctx.fillRect(x - 5, y - 9, 4, 1);
  ctx.fillRect(x + 1, y - 9, 4, 1);
  ctx.restore();
};
