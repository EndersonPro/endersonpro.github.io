/**
 * Scene geometry: a fixed-size cut-away diorama of an app factory on a
 * transparent canvas, so it sits on the page background in both themes.
 *
 * Left to right along the conveyor: spec intake → code station → test arch →
 * review lamp → release gate → STORE portal. The control booth with Enderson
 * sits above the middle of the line.
 */
export const SCENE_W = 256;
export const SCENE_H = 124;
export const FLOOR_Y = 100;

export type Box = { x: number; y: number; w: number; h: number };

export type Layout = {
  w: number;
  h: number;
  cx: number;
  wall: { x0: number; x1: number; top: number };
  slab: { x0: number; x1: number; front: number; bottom: number };
  /** Conveyor: belt surface from `top` to `top + 4`. */
  belt: { x0: number; x1: number; top: number };
  /** Where items sit on the belt (bottom edge of the item). */
  beltY: number;
  intake: { x: number; mouthY: number };
  window: Box;
  booth: Box;
  /** Console top inside the booth, and the lever pivot. */
  console: { y: number };
  lever: { x: number; y: number };
  /** Enderson's hip anchor in the booth (front view, seated). */
  seat: { x: number; y: number };
  stations: { code: number; test: number; review: number };
  gateX: number;
  portal: Box;
  board: Box;
  shelf: { x: number; y: number; slot: number };
  modal: Box;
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
    belt: { x0: 14, x1: 226, top: 82 },
    beltY: 82,
    intake: { x: 24, mouthY: 62 },
    window: { x: 40, y: 13, w: 40, h: 22 },
    booth: { x: 90, y: 8, w: 76, h: 44 },
    console: { y: 44 },
    lever: { x: cx + 14, y: 44 },
    seat: { x: cx - 4, y: 46 },
    stations: { code: 56, test: cx, review: 184 },
    gateX: 208,
    portal: { x: 222, y: 56, w: 26, h: 44 },
    board: { x: 182, y: 10, w: 64, h: 22 },
    shelf: { x: 186, y: 36, slot: 14 },
    modal: { x: 92, y: 14, w: 25, h: 19 },
  };
};
