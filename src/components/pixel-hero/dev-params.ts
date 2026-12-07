/** Dev-only URL hooks used to inspect the scene frame by frame. Both return null in production. */

/** `?heroT=7.7` freezes the loop at that second. */
export const readFrozenTime = () => {
  if (!import.meta.env.DEV || typeof window === "undefined") return null;
  const raw = new URLSearchParams(window.location.search).get("heroT");
  const value = raw === null ? Number.NaN : Number(raw);
  return Number.isFinite(value) ? value : null;
};

/** `?heroSheet=1.5,7.7&heroW=290&heroZoom=2` renders a contact sheet of those moments. */
export const readSheetParams = () => {
  if (!import.meta.env.DEV || typeof window === "undefined") return null;
  const params = new URLSearchParams(window.location.search);
  const raw = params.get("heroSheet");
  if (!raw) return null;
  return {
    times: raw.split(",").map(Number).filter(Number.isFinite),
    w: Number(params.get("heroW") ?? 256),
    bg: params.get("heroBg") ?? "#0f0f0d",
    theme: (params.get("heroTheme") === "day" ? "day" : "night") as "day" | "night",
    zoom: Number(params.get("heroZoom") ?? 2),
  };
};
