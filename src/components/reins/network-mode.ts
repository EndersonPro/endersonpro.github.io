export type NetworkMode = "wifi" | "tailscale";

export const NETWORK_MODES: Array<NetworkMode> = ["wifi", "tailscale"];

/** The selected mode lives in the URL (`?network=wifi`); anything else means Tailscale. */
export const modeFromSearch = (search: string): NetworkMode =>
  new URLSearchParams(search).get("network") === "wifi" ? "wifi" : "tailscale";

/** Search string for a mode: Tailscale is the default, so it carries no parameter. */
export const searchForMode = (search: string, mode: NetworkMode): string => {
  const params = new URLSearchParams(search);
  if (mode === "tailscale") params.delete("network");
  else params.set("network", mode);
  const next = params.toString();
  return next ? `?${next}` : "";
};

/** Tab reached from `current` by an arrow/Home/End key, or undefined for other keys. */
export const nextModeForKey = (current: NetworkMode, key: string): NetworkMode | undefined => {
  const index = NETWORK_MODES.indexOf(current);
  const count = NETWORK_MODES.length;
  if (key === "ArrowRight") return NETWORK_MODES[(index + 1) % count];
  if (key === "ArrowLeft") return NETWORK_MODES[(index - 1 + count) % count];
  if (key === "Home") return NETWORK_MODES[0];
  if (key === "End") return NETWORK_MODES[count - 1];
  return undefined;
};
