import { useEffect, useRef } from "react";
import type { SceneTheme } from "./palette";
import { loadAppIcons } from "./items";
import { createScene } from "./scene";

/**
 * Dev-only contact sheet: `?heroSheet=1.5,7.7,11.5&heroW=290&heroZoom=2` renders those
 * moments side by side so the whole loop can be reviewed in one screenshot.
 */
const Frame = ({ t, w, zoom, theme }: { t: number; w: number; zoom: number; theme: SceneTheme }) => {
	const ref = useRef<HTMLCanvasElement>(null);
	useEffect(() => {
		if (!ref.current) return;
		const scene = createScene(ref.current, theme);
		scene.render(t);
		loadAppIcons().then(() => scene.render(t));
	}, [t, w, theme]);
	return (
		<div style={{ display: "grid", gap: 4 }}>
			<canvas ref={ref} style={{ width: w * zoom, imageRendering: "pixelated" }} />
			<code style={{ fontSize: 12 }}>t = {t}</code>
		</div>
	);
};

export const PixelHeroSheet = ({
	times,
	w,
	zoom,
	bg,
	theme,
}: { times: Array<number>; w: number; zoom: number; bg: string; theme: SceneTheme }) => (
	<div
		style={{
			position: "fixed",
			inset: 0,
			zIndex: 9999,
			overflow: "auto",
			display: "flex",
			flexWrap: "wrap",
			alignContent: "flex-start",
			gap: 12,
			padding: 12,
			background: bg,
			color: "#888",
		}}
	>
		{times.map((t) => (
			<Frame key={t} t={t} w={w} zoom={zoom} theme={theme} />
		))}
	</div>
);
