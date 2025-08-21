import styled, { keyframes, css } from "styled-components";

const twinkle = keyframes`
  0%, 100% { opacity: 0.15; transform: translate3d(0,0,0) scale(0.95); }
  50% { opacity: 1; transform: translate3d(0,-2px,0) scale(1); }
`;

const shiver = keyframes`
  0%,100% { transform: translate3d(0,0,0) }
  25% { transform: translate3d(1px, -1px, 0) }
  50% { transform: translate3d(-1px, 1px, 0) }
  75% { transform: translate3d(1px, 1px, 0) }
`;

export const Stage = styled.div`
	position: fixed;
	inset: 0;
	background: #000;
	overflow: hidden;
	${({ fearful }) =>
		fearful &&
		css`
			animation: ${shiver} 280ms linear infinite;
		`}
`;

export const Particle = styled.span`
	position: absolute;
	user-select: none;
	pointer-events: none;
	will-change: transform, opacity;
	animation: ${twinkle} var(--dur, 3s) ease-in-out infinite;
	/* allow per-node duration via inline style */
	& {
		--dur: 3s;
	}
	filter: drop-shadow(0 0 6px rgba(255, 255, 255, 0.25));
`;
