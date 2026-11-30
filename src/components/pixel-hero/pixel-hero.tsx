import { useEffect, useRef, useState } from "react";
import { m } from "../../paraglide/messages.js";
import { readFrozenTime, readSheetParams } from "./dev-params";
import { PixelHeroSheet } from "./dev-sheet";
import { MAX_W, MIN_W, SCENE_H } from "./layout";
import { type Scene, createScene } from "./scene";

/** Moment shown when motion is reduced: deploy done, LIVE on screen, arms up. */
const STILL_FRAME = 12.9;
/** Pixel-art cadence: 24 rendered frames per second is plenty and saves battery. */
const FPS = 24;

const prefersReducedMotion = () =>
	typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Picks the largest whole number of *device* pixels per art pixel that keeps the
 * stage under `maxCssH`, so every art pixel maps to an identical square block.
 */
const fit = (cssW: number, maxCssH: number, dpr: number) => {
	const deviceW = Math.max(1, Math.floor(cssW * dpr));
	const byWidth = Math.floor(deviceW / MIN_W);
	const byHeight = Math.floor((maxCssH * dpr) / SCENE_H);
	let scale = Math.max(1, Math.min(byWidth, byHeight));
	if (Math.floor(deviceW / scale) > MAX_W) scale = Math.ceil(deviceW / MAX_W);
	const logicalW = Math.floor(deviceW / scale);
	return { scale, logicalW, cssW: (logicalW * scale) / dpr, cssH: (SCENE_H * scale) / dpr };
};

export const PixelHero = () => {
	const sheet = readSheetParams();
	if (sheet) return <PixelHeroSheet {...sheet} />;
	return <PixelHeroLive />;
};

const PixelHeroLive = () => {
	const wrapRef = useRef<HTMLDivElement>(null);
	const canvasRef = useRef<HTMLCanvasElement>(null);
	const sceneRef = useRef<Scene | null>(null);
	const timeRef = useRef(0);
	const [reduced, setReduced] = useState(prefersReducedMotion);
	const [paused, setPaused] = useState(false);
	const [onScreen, setOnScreen] = useState(true);
	const [tabVisible, setTabVisible] = useState(true);
	const visible = onScreen && tabVisible;
	const [size, setSize] = useState<{ w: number; h: number } | null>(null);
	const frozen = readFrozenTime();
	const still = reduced || frozen !== null;

	// keep in sync with the OS setting
	useEffect(() => {
		const query = window.matchMedia("(prefers-reduced-motion: reduce)");
		const onChange = () => setReduced(query.matches);
		query.addEventListener("change", onChange);
		return () => query.removeEventListener("change", onChange);
	}, []);

	// scene + pixel-perfect sizing
	useEffect(() => {
		const wrap = wrapRef.current;
		const canvas = canvasRef.current;
		if (!wrap || !canvas) return;
		const scene = createScene(canvas);
		sceneRef.current = scene;
		const layout = () => {
			const dpr = window.devicePixelRatio || 1;
			const maxH = Math.min(480, Math.max(180, window.innerHeight * 0.5));
			const f = fit(wrap.clientWidth, maxH, dpr);
			if (f.logicalW !== scene.width || canvas.height === 0) scene.resize(f.logicalW);
			setSize({ w: f.cssW, h: f.cssH });
			scene.render(frozen ?? (reduced ? STILL_FRAME : timeRef.current));
		};
		layout();
		const observer = new ResizeObserver(layout);
		observer.observe(wrap);
		window.addEventListener("resize", layout);
		return () => {
			observer.disconnect();
			window.removeEventListener("resize", layout);
			sceneRef.current = null;
		};
	}, [frozen, reduced]);

	// only animate while on screen and the tab is visible
	useEffect(() => {
		const wrap = wrapRef.current;
		if (!wrap) return;
		const io = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting), { threshold: 0.05 });
		io.observe(wrap);
		const onVisibility = () => setTabVisible(document.visibilityState === "visible");
		document.addEventListener("visibilitychange", onVisibility);
		return () => {
			io.disconnect();
			document.removeEventListener("visibilitychange", onVisibility);
		};
	}, []);

	// the loop
	useEffect(() => {
		if (still || paused || !visible) return;
		let raf = 0;
		let last = performance.now();
		let acc = 0;
		const tick = (now: number) => {
			const dt = Math.min(0.1, (now - last) / 1000);
			last = now;
			timeRef.current += dt;
			acc += dt;
			if (acc >= 1 / FPS) {
				acc %= 1 / FPS;
				sceneRef.current?.render(Math.floor(timeRef.current * FPS) / FPS);
			}
			raf = requestAnimationFrame(tick);
		};
		raf = requestAnimationFrame(tick);
		return () => cancelAnimationFrame(raf);
	}, [still, paused, visible]);

	return (
		<figure className="pixel-hero" aria-label={m.home_pixel_hero_label()}>
			<div ref={wrapRef} className="pixel-hero__stage">
				<canvas
					ref={canvasRef}
					className="pixel-hero__canvas"
					role="img"
					aria-label={m.home_pixel_hero_alt()}
					style={size ? { width: `${size.w}px`, height: `${size.h}px` } : undefined}
				/>
			</div>
			<figcaption className="pixel-hero__bar">
				<span className="pixel-hero__live">
					<span className={`pixel-hero__dot ${still || paused ? "" : "is-on"}`} aria-hidden="true" />
					{m.home_pixel_hero_caption()}
				</span>
				{!reduced && frozen === null && (
					<button
						type="button"
						className="pixel-hero__toggle"
						onClick={() => setPaused((p) => !p)}
						aria-pressed={paused}
					>
						{paused ? m.home_pixel_hero_play() : m.home_pixel_hero_pause()}
					</button>
				)}
			</figcaption>
		</figure>
	);
};
