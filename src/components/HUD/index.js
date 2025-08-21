import React from "react";
import { Wrap, Pill } from "./HUDElements";

export default function HUD({ status, error, fps, expression, hasFace, dims }) {
	return (
		<Wrap>
			<Pill title="Camera Status">{status}</Pill>
			<Pill title="FPS">{fps || 0} fps</Pill>
			<Pill title="Expression">
				{expression}
				{!hasFace ? " (idle)" : ""}
			</Pill>
			<Pill title="Video">
				{dims.width}×{dims.height}
			</Pill>
			{error && (
				<Pill style={{ background: "#400", borderColor: "#700" }}>Error</Pill>
			)}
		</Wrap>
	);
}
