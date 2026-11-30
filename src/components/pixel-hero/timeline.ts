/**
 * The loop's script, in seconds. Every frame is a pure function of `t` in [0, LOOP),
 * so any moment can be rendered (and inspected) on its own.
 *
 * Story: spec → dispatch three agents → they work in parallel (code, test, review)
 * → they bring a PR → he approves it → deploy → users react → agents go home.
 */
export const LOOP = 22;

export const T = {
	doorOpen: [0, 0.4],
	walkIn: [0.35, 2.8],
	placeMug: [2.8, 3.05],
	sitDown: [3.05, 3.3],
	spec: [3.3, 5.0],
	dispatch: [5.0, 5.7],
	work: [5.7, 9.0],
	converge: [9.0, 9.6],
	modal1: 9.6,
	lookUp: [9.6, 10.4],
	jump1: [10.4, 10.9],
	press1: [10.9, 11.2],
	fall1: [11.2, 11.7],
	modal1Close: [11.2, 11.45],
	type2: [11.7, 13.0],
	modal2: 13.0,
	crack: [13.0, 13.9],
	jump2: [13.9, 14.5],
	press2: [14.5, 14.8],
	fall2: [14.8, 15.3],
	modal2Close: [14.8, 15.05],
	cheer: [15.3, 17.0],
	agentsHome: [16.6, 17.6],
	sip: [17.0, 18.6],
	standUp: [18.6, 19.0],
	erase: [18.7, 19.5],
	walkOut: [19.0, 20.6],
	doorClose: [20.6, 21.0],
	screensOn: [3.4, 19.4],
} as const;

export const LIVE_AT = 14.5;

/** Screens power on when their owner arrives: centre first (his spec), then the agents'. */
export const BOOT = { C: 3.4, L: 5.85, R: 6.05 } as const;

export const TERMINAL: Array<{ at: number; text: string; color: "text" | "ok" | "fn" | "warn" | "dim" }> = [
	{ at: 3.5, text: "> SPEC.MD", color: "text" },
	{ at: 4.3, text: "  3 TASKS", color: "dim" },
	{ at: 5.1, text: "> DISPATCH", color: "fn" },
	{ at: 6.6, text: "> EDIT 3", color: "text" },
	{ at: 7.5, text: "> TESTS OK", color: "ok" },
	{ at: 8.7, text: "> REVIEW OK", color: "ok" },
	{ at: 9.3, text: "> PR 42", color: "fn" },
	{ at: 11.4, text: "> MERGED", color: "ok" },
	{ at: 12.1, text: "> BUILD", color: "text" },
	{ at: 12.7, text: "> DEPLOY?", color: "warn" },
];

/** The three agents. Colours are used on the bots, their bubbles and the status panel. */
export const AGENT_IDS = ["code", "test", "review"] as const;
export type AgentId = (typeof AGENT_IDS)[number];

/** Tool calls, spoken as bubbles above the agent that runs them. */
export const TOOL_CALLS: Array<{ at: number; text: string; agent: AgentId }> = [
	{ at: 6.0, text: "SPEC", agent: "review" },
	{ at: 6.1, text: "READ", agent: "code" },
	{ at: 6.5, text: "TEST", agent: "test" },
	{ at: 6.9, text: "EDIT", agent: "code" },
	{ at: 7.4, text: "PASS", agent: "test" },
	{ at: 8.0, text: "DIFF", agent: "review" },
	{ at: 8.6, text: "LGTM", agent: "review" },
];

/** Status panel rows on the right monitor: progress runs between start and end. */
export const AGENTS: Array<{ name: string; agent: AgentId; start: number; end: number }> = [
	{ name: "CODE", agent: "code", start: 6.0, end: 7.3 },
	{ name: "TEST", agent: "test", start: 6.3, end: 7.5 },
	{ name: "REVW", agent: "review", start: 7.7, end: 8.7 },
];
