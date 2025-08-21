import React from "react";

/**
 * We downscale the video into a hidden HTMLCanvasElement created with
 * { willReadFrequently: true } to avoid slow readbacks. face-api.js
 * runs on that small canvas, and we map boxes back to video coordinates.
 *
 * NOTE: We intentionally DO NOT use OffscreenCanvas here because many builds
 * of face-api.js don't accept it as a valid media source.
 */

// Cached across mounts
let faceapiMod = null;
let modelsLoaded = false;
let backendTried = false;

async function loadFaceApi() {
	if (faceapiMod) return faceapiMod;
	faceapiMod = await import("face-api.js");
	return faceapiMod;
}

async function ensureBackend(faceapi) {
	if (backendTried) return;
	try {
		if (faceapi.tf?.findBackend?.("webgl")) {
			if (faceapi.tf.getBackend() !== "webgl") {
				await faceapi.tf.setBackend("webgl"); // falls back if unavailable
				await faceapi.tf.ready?.();
			}
			console.log("[tfjs] backend:", faceapi.tf.getBackend());
		} else {
			console.log(
				"[tfjs] webgl backend not registered; using",
				faceapi.tf?.getBackend?.() || "cpu"
			);
		}
	} catch (e) {
		console.warn("[tfjs] backend selection issue:", e?.message);
	}
	backendTried = true;
}

async function ensureModels(faceapi) {
	if (modelsLoaded) return;
	const base = "/models"; // VERIFY: filenames per your version
	await Promise.all([
		faceapi.nets.tinyFaceDetector.loadFromUri(base),
		faceapi.nets.faceLandmark68Net.loadFromUri(base),
		faceapi.nets.faceExpressionNet.loadFromUri(base),
	]);
	modelsLoaded = true;
	console.log("[face-api] models loaded from /models");
}

// Lean defaults + captureSize (long edge) for the downscale canvas
const defaultOpts = {
	fps: 10,
	inputSize: 224,
	scoreThreshold: 0.6,
	idleFrames: 20,
	captureSize: 256,
};

export function useExpressions(videoRefOrNull, opts = {}) {
	const videoRef = videoRefOrNull;
	const options = { ...defaultOpts, ...opts };

	const [expression, setExpression] = React.useState("neutral");
	const [hasFace, setHasFace] = React.useState(false);
	const [faceBox, setFaceBox] = React.useState(null);
	const [faceCenter, setFaceCenter] = React.useState({ x: 0, y: 0 });
	const [error, setError] = React.useState(null);
	const [fps, setFps] = React.useState(0);

	const idleCountRef = React.useRef(0);
	const rafRef = React.useRef(0);
	const lastTsRef = React.useRef(0);
	const lastFpsUpdateRef = React.useRef(0);
	const lastExpRef = React.useRef("neutral");

	// Detection canvas (regular HTMLCanvasElement)
	const capRef = React.useRef(null); // HTMLCanvasElement
	const ctxRef = React.useRef(null); // 2D context with willReadFrequently
	const capSizeRef = React.useRef({ w: 0, h: 0, sx: 1, sy: 1 }); // sx/sy = scale back to video

	// Reuse detector options rather than allocating every frame
	const detOptionsRef = React.useRef(null);
	const detCfgRef = React.useRef({ inputSize: 0, scoreThreshold: 0 });

	function ensureCaptureCanvas(v) {
		if (!v?.videoWidth || !v?.videoHeight) return;

		const vw = v.videoWidth,
			vh = v.videoHeight;
		const longSide = Math.max(vw, vh);
		const scale = Math.min(1, options.captureSize / longSide);
		const w = Math.max(1, Math.round(vw * scale));
		const h = Math.max(1, Math.round(vh * scale));

		let canvas = capRef.current;
		let ctx = ctxRef.current;

		if (!canvas) {
			canvas = document.createElement("canvas");
			ctx = canvas.getContext("2d", { willReadFrequently: true, alpha: false });
			capRef.current = canvas;
			ctxRef.current = ctx;
		}
		if (canvas.width !== w || canvas.height !== h) {
			canvas.width = w;
			canvas.height = h;
		}

		capSizeRef.current = { w, h, sx: vw / w, sy: vh / h };
	}

	const loop = React.useCallback(
		async (ts) => {
			const v = videoRef?.current;
			if (!v) return;

			const minFrame = 1000 / options.fps;
			const last = lastTsRef.current;
			const elapsed = last ? ts - last : minFrame + 1; // first tick proceeds
			if (elapsed < minFrame) {
				rafRef.current = requestAnimationFrame(loop);
				return;
			}
			lastTsRef.current = ts;

			if (ts - lastFpsUpdateRef.current > 500) {
				lastFpsUpdateRef.current = ts;
				setFps(Math.max(1, Math.round(1000 / elapsed)));
			}

			try {
				const faceapi = await loadFaceApi();
				await ensureBackend(faceapi);
				await ensureModels(faceapi);

				if (
					!detOptionsRef.current ||
					detCfgRef.current.inputSize !== options.inputSize ||
					detCfgRef.current.scoreThreshold !== options.scoreThreshold
				) {
					detOptionsRef.current = new faceapi.TinyFaceDetectorOptions({
						inputSize: options.inputSize,
						scoreThreshold: options.scoreThreshold,
					});
					detCfgRef.current = {
						inputSize: options.inputSize,
						scoreThreshold: options.scoreThreshold,
					};
				}

				ensureCaptureCanvas(v);
				const canvas = capRef.current;
				const ctx = ctxRef.current;
				const { w, h, sx, sy } = capSizeRef.current;

				if (!canvas || !ctx) {
					rafRef.current = requestAnimationFrame(loop);
					return;
				}

				// Draw current frame → small canvas
				ctx.drawImage(v, 0, 0, w, h);

				// Run detection on the small (regular) canvas
				const result = await faceapi
					.detectSingleFace(canvas, detOptionsRef.current)
					.withFaceExpressions();

				if (!result) {
					if (hasFace) setHasFace(false);
					idleCountRef.current++;
					if (idleCountRef.current > options.idleFrames) {
						if (lastExpRef.current !== "neutral") {
							lastExpRef.current = "neutral";
							setExpression("neutral");
						}
						setFaceBox(null);
					}
				} else {
					idleCountRef.current = 0;

					// Map box back to video coordinates
					const b = result.detection.box;
					const box = {
						x: b.x * sx,
						y: b.y * sy,
						width: b.width * sx,
						height: b.height * sy,
					};
					const center = {
						x: box.x + box.width / 2,
						y: box.y + box.height / 2,
					};

					// Dominant expression
					const exprs = result.expressions || {};
					let top = "neutral";
					let max = -1;
					for (const k in exprs) {
						const val = exprs[k];
						if (val > max) {
							max = val;
							top = k;
						}
					}

					if (!hasFace) setHasFace(true);

					setFaceBox((prev) =>
						!prev || Math.hypot(prev.x - box.x, prev.y - box.y) > 2 ? box : prev
					);
					setFaceCenter((prev) =>
						!prev || Math.hypot(prev.x - center.x, prev.y - center.y) > 2
							? center
							: prev
					);

					if (top !== lastExpRef.current && max > 0.25) {
						lastExpRef.current = top;
						setExpression(top);
						// console.log('[Expressions] →', top, `${(max * 100).toFixed(1)}%`);
					}
				}
			} catch (e) {
				console.error("[useExpressions] error in loop", e);
				setError(e);
			} finally {
				rafRef.current = requestAnimationFrame(loop);
			}
		},
		[videoRef, options, hasFace]
	);

	// Start loop when the video has real dimensions (handles late-playing videos)
	React.useEffect(() => {
		if (!videoRef) return;
		const v = videoRef.current;
		if (!v) return;

		let mounted = true;

		const startLoop = () => {
			if (!mounted) return;
			cancelAnimationFrame(rafRef.current);
			lastTsRef.current = 0;
			rafRef.current = requestAnimationFrame(loop);
		};

		if (v.videoWidth > 0 && v.videoHeight > 0) {
			startLoop();
		} else {
			const onCanPlay = () => startLoop();
			v.addEventListener("loadeddata", onCanPlay, { once: true });
			v.addEventListener("playing", onCanPlay, { once: true });
			const poll = setInterval(() => {
				if (v.videoWidth > 0 && v.videoHeight > 0) {
					clearInterval(poll);
					startLoop();
				}
			}, 200);

			return () => {
				mounted = false;
				clearInterval(poll);
				v.removeEventListener("loadeddata", onCanPlay);
				v.removeEventListener("playing", onCanPlay);
				cancelAnimationFrame(rafRef.current);
			};
		}

		return () => {
			mounted = false;
			cancelAnimationFrame(rafRef.current);
		};
	}, [videoRef, loop]);

	const idle = !hasFace;

	return { expression, faceCenter, faceBox, hasFace, fps, idle, error };
}
