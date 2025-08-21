import React from "react";
import { Stage, Particle } from "./EmojiLayerElements";

// Keep the constant for easy tweaking / future effects (not strictly used now)
export const EFFECTS = {
	neutral: "field",
	happy: "field",
	sad: "field",
	angry: "field",
	fearful: "field",
	surprised: "field",
	disgusted: "field",
};

// Emoji sets per expression
const EMOJI_BY_EXPR = {
	neutral: ["⭐", "✨"],
	happy: ["😀", "😄", "😊"],
	sad: ["😢", "💧"],
	angry: ["😠", "🔥"],
	fearful: ["😨", "😰"],
	surprised: ["😮", "✨"],
	disgusted: ["🤢", "🤮"],
};

// Lower count keeps DOM + animations light
const PARTICLE_COUNT = 40;

// Pre-generate stable positions so we don't reroll every render
function useParticles(count) {
	return React.useMemo(() => {
		const arr = [];
		for (let i = 0; i < count; i++) {
			arr.push({
				id: i,
				left: Math.random() * 100,
				top: Math.random() * 100,
				size: Math.random() * 1.2 + 0.7, // rem
				delay: Math.random() * 4, // seconds
				dur: 2.5 + Math.random() * 2.5, // seconds
			});
		}
		return arr;
	}, [count]);
}

// deterministic emoji choice per particle for a given set
function pickEmoji(index, set) {
	if (!set?.length) return "⭐";
	return set[index % set.length];
}

export default function EmojiLayer({ expression = "neutral", hasFace, idle }) {
	const particles = useParticles(PARTICLE_COUNT);

	// When idle (no faces), fall back to neutral field
	const activeExpr = idle ? "neutral" : expression;
	const emojiSet = EMOJI_BY_EXPR[activeExpr] || EMOJI_BY_EXPR.neutral;

	return (
		<Stage role="presentation" aria-hidden fearful={activeExpr === "fearful"}>
			{particles.map((p, i) => (
				<Particle
					key={p.id}
					style={{
						left: `${p.left}%`,
						top: `${p.top}%`,
						fontSize: `${p.size}rem`,
						animationDelay: `${p.delay}s`,
						animationDuration: `${p.dur}s`,
					}}
					data-face={hasFace ? "1" : "0"}
					aria-hidden
				>
					{pickEmoji(i, emojiSet)}
				</Particle>
			))}
		</Stage>
	);
}
