import styled, { keyframes } from "styled-components";

export const HiddenVideo = styled.video``;

const fade = keyframes`
  from { opacity: 0; transform: scale(0.98); }
  to { opacity: 1; transform: scale(1); }
`;

export const Center = styled.div`
	position: fixed;
	inset: 0;
	display: grid;
	place-items: center;
	pointer-events: none;
`;

export const OverlayMessage = styled.div`
	background: rgba(0, 0, 0, 0.6);
	color: #fff;
	border: 1px solid #222;
	padding: 1rem 1.25rem;
	border-radius: 12px;
	animation: ${fade} 200ms ease-out;
	pointer-events: auto;
	text-align: center;
`;
