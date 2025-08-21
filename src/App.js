import React, { Suspense, lazy, useMemo, useRef } from "react";
import { ErrorBoundary } from "./components/ErrorBoundary";
import Loader from "./components/Loader";
import { useCamera } from "./hooks/useCamera";
import { useExpressions } from "./hooks/useExpressions";

const Camera = lazy(() => import("./components/Camera"));
const EmojiLayer = lazy(() => import("./components/EmojiLayer"));
const HUD = lazy(() => import("./components/HUD"));

export default function App() {
	const videoRef = useRef(null);

	const {
		supported,
		status,
		error: camError,
		start,
		stop,
		dims,
	} = useCamera(videoRef);

	// Start camera immediately on mount
	React.useEffect(() => {
		start();
		return () => stop();
	}, [start, stop]);

	const canDetect =
		supported && status === "ready" && dims.width > 0 && dims.height > 0;

	const {
		expression,
		faceCenter,
		faceBox,
		hasFace,
		fps,
		idle,
		error: exprError,
	} = useExpressions(canDetect ? videoRef : null, { fps: 12 });

	const fatalError = useMemo(
		() => camError || exprError,
		[camError, exprError]
	);

	if (!supported) {
		return (
			<div
				style={{
					display: "grid",
					placeItems: "center",
					height: "100%",
					textAlign: "center",
					padding: "2rem",
				}}
			>
				<div>
					<h1>Camera not supported</h1>
					<p>
						This experience requires a webcam and a secure context (HTTPS or
						localhost). Try a modern Chromium, Firefox, or Safari.
					</p>
				</div>
			</div>
		);
	}

	return (
		<ErrorBoundary
			onReset={() => window.location.reload()}
			fallbackRender={({ error, resetErrorBoundary }) => (
				<div
					style={{
						display: "grid",
						placeItems: "center",
						height: "100%",
						textAlign: "center",
						padding: "2rem",
					}}
				>
					<div>
						<h1>Something went wrong</h1>
						<p style={{ opacity: 0.7 }}>{error?.message || String(error)}</p>
						<button
							onClick={resetErrorBoundary}
							style={{ padding: "0.6rem 1rem", borderRadius: 8 }}
						>
							Reset
						</button>
					</div>
				</div>
			)}
		>
			<Suspense fallback={<Loader />}>
				<Camera videoRef={videoRef} status={status} error={camError} />
				<EmojiLayer
					expression={expression}
					faceCenter={faceCenter}
					faceBox={faceBox}
					hasFace={hasFace}
					idle={idle}
					stageSize={dims}
				/>
				<HUD
					status={status}
					error={fatalError}
					fps={fps}
					expression={expression}
					hasFace={hasFace}
					dims={dims}
				/>
			</Suspense>
		</ErrorBoundary>
	);
}
