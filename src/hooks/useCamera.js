import React from "react";

/**
 * useCamera
 * - Requests user media and attaches to provided videoRef
 * - Resolves when video has dimensions
 */
export function useCamera(externalVideoRef) {
	// Always call the hook; select which ref to use afterward
	const internalVideoRef = React.useRef(null);
	const videoRef = externalVideoRef || internalVideoRef;

	const streamRef = React.useRef(null);
	const [status, setStatus] = React.useState("idle"); // idle|pending|ready|error|denied
	const [error, setError] = React.useState(null);
	const [dims, setDims] = React.useState({ width: 0, height: 0 });

	const supported =
		typeof navigator !== "undefined" &&
		!!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);

	const stop = React.useCallback(() => {
		if (streamRef.current) {
			streamRef.current.getTracks().forEach((t) => t.stop());
			streamRef.current = null;
		}
		setStatus("idle");
	}, []);

	const start = React.useCallback(async () => {
		if (!supported) return;
		setError(null);
		setStatus("pending");
		try {
			// Lower res + capped framerate → much cheaper detection
			const stream = await navigator.mediaDevices.getUserMedia({
				video: {
					facingMode: "user",
					width: { ideal: 320 }, // was implicit 640
					height: { ideal: 240 },
					frameRate: { ideal: 24, max: 30 },
				},
			});
			streamRef.current = stream;
			const v = videoRef.current;
			if (!v) throw new Error("Video element missing");
			v.srcObject = stream;
			v.playsInline = true;
			const onLoaded = async () => {
				try {
					await v.play();
				} catch (e) {
					// Some browsers need a user gesture before play()
					console.warn("Video play() may require user gesture:", e);
				}
				setDims({
					width: v.videoWidth || v.clientWidth || 0,
					height: v.videoHeight || v.clientHeight || 0,
				});
				setStatus("ready");
			};
			v.addEventListener("loadedmetadata", onLoaded, { once: true });
		} catch (e) {
			console.error("[Camera] getUserMedia failed", e);
			setError(
				e?.name === "NotAllowedError"
					? new Error("Camera permission denied")
					: e
			);
			setStatus(e?.name === "NotAllowedError" ? "denied" : "error");
		}
	}, [supported, videoRef]);

	// Keep dims in sync if resize occurs
	React.useEffect(() => {
		const v = videoRef.current;
		if (!v) return;
		const id = setInterval(() => {
			if (v.videoWidth && v.videoHeight) {
				setDims((prev) => {
					if (prev.width !== v.videoWidth || prev.height !== v.videoHeight) {
						return { width: v.videoWidth, height: v.videoHeight };
					}
					return prev;
				});
			}
		}, 500);
		return () => clearInterval(id);
	}, [videoRef]);

	React.useEffect(() => () => stop(), [stop]);

	return { videoRef, start, stop, status, error, supported, dims };
}
