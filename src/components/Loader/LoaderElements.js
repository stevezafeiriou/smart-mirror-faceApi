import styled, { keyframes } from "styled-components";

const spin = keyframes`
  to { transform: rotate(360deg); }
`;

export const Wrap = styled.div`
	position: fixed;
	inset: 0;
	display: grid;
	place-items: center;
	background: #000;
`;

export const Spinner = styled.div`
	width: 36px;
	height: 36px;
	border-radius: 50%;
	border: 3px solid rgba(255, 255, 255, 0.2);
	border-top-color: #fff;
	animation: ${spin} 0.9s linear infinite;
`;
