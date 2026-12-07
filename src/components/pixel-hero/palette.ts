/**
 * Single source of truth for every colour in the scene.
 * Night "tech cozy" ramp: cool blue-violet room, warm lamp, cyan monitor light,
 * and the site's orange accent (#ff5a2e) reserved for brand moments.
 */
const NIGHT = {
  // outline / darkest
  ink: "#0b0a12",
  // room
  wallTop: "#141527",
  wall: "#191a30",
  wallLow: "#1e1f38",
  wallLine: "#23254a",
  trim: "#2a2c52",
  floor: "#100f1a",
  floorBoard: "#17162a",
  floorLine: "#0c0b14",
  rug: "#2b1f33",
  rugHi: "#3a2945",
  rugEdge: "#4a3456",
  // window / city
  sky: "#0d1631",
  skyLow: "#18234d",
  moon: "#f2e6c4",
  moonShade: "#c9bb94",
  star: "#cfd6ff",
  city: "#090d1e",
  cityHi: "#111833",
  winWarm: "#ffc861",
  winCool: "#6ad1ff",
  frame: "#2b2d4d",
  frameHi: "#3d4070",
  // desk
  deskTop: "#7a5340",
  deskTopHi: "#9a6a50",
  deskFront: "#4b3227",
  deskShade: "#331f19",
  deskLeg: "#251812",
  // monitors
  bezel: "#1c1d2b",
  bezelHi: "#2e3045",
  stand: "#262838",
  screenOff: "#070912",
  screen: "#0a1124",
  screenLine: "#111b38",
  // code / ui colours
  codeKey: "#a594ff",
  codeStr: "#5ee08a",
  codeFn: "#6ad1ff",
  codeText: "#d6dcf0",
  codeDim: "#5b6488",
  codeNum: "#ffd166",
  ok: "#5ee08a",
  okDark: "#2f9d5c",
  warn: "#ffd166",
  accent: "#ff5a2e",
  accentHi: "#ff8a5c",
  accentDark: "#c23d1c",
  modal: "#e9e6f2",
  modalShade: "#b9b4cc",
  modalTitle: "#2b2d4d",
  modalText: "#1b1c2e",
  // light
  lampMetal: "#2c2e44",
  lampHi: "#4a4d70",
  bulb: "#ffe2a8",
  warmLight: "#ffb867",
  coolLight: "#6ad1ff",
  // plant / pot
  pot: "#c25a36",
  potHi: "#e07a4f",
  leaf: "#2f7a4f",
  leafHi: "#4fae73",
  leafDark: "#1d4f35",
  // chair
  chair: "#25263a",
  chairHi: "#3a3c58",
  chairDark: "#15151f",
  // character
  beanie: "#1b1b24",
  beanieHi: "#363646",
  beanieCuff: "#2a2a38",
  skin: "#b9805a",
  skinHi: "#d29a70",
  skinShade: "#8c5a3d",
  beard: "#2a1d16",
  hair: "#1f1612",
  shirt: "#6e4c37",
  shirtHi: "#8a6248",
  shirtShade: "#4f3526",
  pants: "#262c42",
  pantsShade: "#1a1e30",
  shoe: "#ece7dc",
  shoeShade: "#a9a294",
  tattoo: "#3b2c34",
  watch: "#cdd2de",
  mug: "#ff5a2e",
  mugHi: "#ff8a5c",
  mugShade: "#b83c1d",
  steam: "#c9cfe6",
  door: "#2a2238",
  doorPanel: "#322943",
  lip: "#7a3b2e",
  tag: "#ff5a2e",
  beanieRib: "#22222e",
  // the three agents
  agentCode: "#ff8a4c",
  agentCodeDark: "#c2522a",
  agentTest: "#3fd6c6",
  agentTestDark: "#1f8f86",
  agentReview: "#a594ff",
  agentReviewDark: "#6a55d6",
  visor: "#10142a",
  boothInside: "#26305a",
  boothLine: "#2e3a6a",
  heart: "#ff5a7a",
};

export type PaletteKey = keyof typeof NIGHT;
export type SceneTheme = "night" | "day";

/**
 * Daytime overrides used when the site is in light mode: cream walls, light oak,
 * blue sky. The character, screens and UI keep their night values on purpose.
 */
const DAY: Partial<Record<PaletteKey, string>> = {
  wallTop: "#e2d7c4",
  wall: "#e9dfcd",
  wallLow: "#ddd0b8",
  wallLine: "#d6c8ae",
  trim: "#b99a74",
  floor: "#b48659",
  floorBoard: "#c49668",
  floorLine: "#966c46",
  rug: "#b85a3c",
  rugHi: "#d47b56",
  rugEdge: "#8c3f2a",
  sky: "#7cc4f0",
  skyLow: "#bfe5fa",
  moon: "#fff2b8",
  moonShade: "#ffd166",
  star: "#ffffff",
  city: "#7f93b6",
  cityHi: "#95a9c8",
  winWarm: "#e4edf8",
  winCool: "#c2d8ee",
  frame: "#c9b896",
  frameHi: "#efe5d2",
  door: "#9a7552",
  doorPanel: "#ad8762",
  chair: "#2f3048",
  boothInside: "#cfd8ea",
  boothLine: "#bcc7dd",
  steam: "#ffffff",
};

/** Live palette, mutated in place by `setSceneTheme` so every module reads the same values. */
export const P: Record<PaletteKey, string> = { ...NIGHT };

let current: SceneTheme = "night";
export const sceneTheme = () => current;
export const isDay = () => current === "day";

export const setSceneTheme = (theme: SceneTheme) => {
  current = theme;
  Object.assign(P, NIGHT, theme === "day" ? DAY : {});
};

export type Color = string;
