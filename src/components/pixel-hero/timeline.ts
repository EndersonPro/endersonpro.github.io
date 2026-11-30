/**
 * The loop's script, in seconds. Every frame is a pure function of `t` in [0, LOOP),
 * so any moment can be rendered (and inspected) on its own.
 */
export const LOOP = 18;

export const T = {
	doorOpen: [0, 0.4],
	walkIn: [0.35, 2.8],
	placeMug: [2.8, 3.05],
	sitDown: [3.05, 3.3],
	type1: [3.3, 6.4],
	modal1: 6.4,
	lookUp: [6.4, 7.2],
	jump1: [7.2, 7.7],
	press1: [7.7, 8.0],
	fall1: [8.0, 8.5],
	modal1Close: [8.0, 8.25],
	type2: [8.5, 10.0],
	modal2: 10.0,
	crack: [10.0, 10.9],
	jump2: [10.9, 11.5],
	press2: [11.5, 11.8],
	fall2: [11.8, 12.3],
	modal2Close: [11.8, 12.05],
	cheer: [12.3, 14.0],
	sip: [14.0, 15.4],
	standUp: [15.4, 15.8],
	walkOut: [15.8, 17.3],
	doorClose: [17.3, 17.7],
	screensOn: [3.6, 16.5],
} as const;

export const BOOT = { L: 3.8, R: 4.2, C: 4.6 } as const;

export const TERMINAL: Array<{ at: number; text: string; color: "text" | "ok" | "fn" | "warn" | "dim" }> = [
	{ at: 4.7, text: "> PLAN", color: "text" },
	{ at: 5.3, text: "> EDIT 3", color: "text" },
	{ at: 5.9, text: "> TESTS OK", color: "ok" },
	{ at: 6.3, text: "> PR 42", color: "fn" },
	{ at: 8.2, text: "> MERGED", color: "ok" },
	{ at: 8.9, text: "> BUILD", color: "text" },
	{ at: 9.5, text: "> DEPLOY?", color: "warn" },
];

export const TOOL_CALLS: Array<{ at: number; text: string }> = [
	{ at: 4.9, text: "READ" },
	{ at: 5.5, text: "EDIT" },
	{ at: 6.0, text: "TEST" },
	{ at: 8.9, text: "BUILD" },
];

/** Agent rows on the right monitor: progress runs between start and end. */
export const AGENTS: Array<{ name: string; start: number; end: number }> = [
	{ name: "PLAN", start: 4.3, end: 5.4 },
	{ name: "CODE", start: 5.0, end: 6.3 },
	{ name: "TEST", start: 5.6, end: 6.2 },
];

export const LIVE_AT = 11.5;
