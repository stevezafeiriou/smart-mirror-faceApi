import React from "react";
import { HiddenVideo, OverlayMessage, Center } from "./CameraElements";

export default function Camera({ videoRef, status, error }) {
	if (status === "denied" || status === "error") {
		return (
			<Center>
				<OverlayMessage>
					<h2>
						{status === "denied" ? "Camera permission denied" : "Camera error"}
					</h2>
					<p>
						Please enable camera access in your browser settings and reload.
						<br />
						Tip: In Chrome, click the lock icon in the address bar → Site
						settings.
					</p>
					{error && (
						<p style={{ opacity: 0.7 }}>{String(error.message || error)}</p>
					)}
				</OverlayMessage>
			</Center>
		);
	}

	return (
		<>
			{/* Hidden stream; we only use the dimensions/frames indirectly */}
			<HiddenVideo ref={videoRef} autoPlay playsInline muted hidden />
			{status !== "ready" && (
				<Center>
					<OverlayMessage>
						<p>Requesting camera…</p>
					</OverlayMessage>
				</Center>
			)}
		</>
	);
}
