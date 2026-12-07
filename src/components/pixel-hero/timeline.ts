/**
 * The factory's script. The loop ships Enderson's four real apps, one per cycle;
 * every frame is a pure function of `t`, so any moment can be rendered alone.
 *
 * One cycle (seconds, local time `u`):
 *   spec drops → code station → test arch (sometimes a bug gets zapped) →
 *   review lamp → boxed with the app icon → waits at the gate → he pulls the
 *   lever → into the STORE portal → icon joins the "shipped" shelf.
 */
export const APPS = ["clari", "reins", "infinity", "pear"] as const;
export type AppId = (typeof APPS)[number];

export const APP_NAMES: Record<AppId, string> = {
  clari: "CLARI",
  reins: "REINS",
  infinity: "INFINITY",
  pear: "PEAR",
};

export const CYCLE = 6;
export const LOOP = CYCLE * APPS.length;

/** Phase boundaries inside a cycle. */
export const U = {
  drop: [0, 0.5],
  toCode: [0.5, 1.2],
  code: [1.2, 2.1],
  toTest: [2.1, 2.6],
  test: [2.6, 3.2],
  toReview: [3.2, 3.5],
  review: [3.5, 3.9],
  pack: 3.85,
  toGate: [3.9, 4.2],
  modal: 4.15,
  stand: [3.95, 4.25],
  grab: [4.25, 4.55],
  pull: [4.55, 4.75],
  ship: 4.75,
  toPortal: [4.8, 5.25],
  react: [4.8, 5.65],
  shelf: [5.2, 5.75],
} as const;

/** Cycles where the tester finds a bug and zaps it. */
export const BUGGY: ReadonlyArray<number> = [1, 3];

/** How he celebrates each release. */
export const REACTIONS = ["cheer", "fist", "sip", "dance"] as const;
export type Reaction = (typeof REACTIONS)[number];

export const AGENT_IDS = ["code", "test", "review"] as const;
export type AgentId = (typeof AGENT_IDS)[number];

/** Tool calls spoken by each agent, in local cycle time. */
export const CALLS: Array<{
  at: number;
  agent: AgentId;
  text: string;
  buggyOnly?: boolean;
  cleanOnly?: boolean;
}> = [
  { at: 1.25, agent: "code", text: "EDIT" },
  { at: 2.65, agent: "test", text: "TEST" },
  { at: 2.85, agent: "test", text: "BUG!", buggyOnly: true },
  { at: 3.05, agent: "test", text: "PASS" },
  { at: 3.5, agent: "review", text: "LGTM" },
];

export const cycleOf = (t: number) => {
  const tt = ((t % LOOP) + LOOP) % LOOP;
  const k = Math.floor(tt / CYCLE);
  return { k, u: tt - k * CYCLE, app: APPS[k], t: tt };
};

/** Shipped count shown on the board at time t (resets each loop). */
export const shippedCount = (t: number) => {
  const { k, u } = cycleOf(t);
  return k + (u >= U.toPortal[1] ? 1 : 0);
};
