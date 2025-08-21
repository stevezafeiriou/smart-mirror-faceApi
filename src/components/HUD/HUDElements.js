import styled from "styled-components";

export const Wrap = styled.div`
	position: fixed;
	top: 10px;
	left: 10px;
	display: flex;
	gap: 8px;
	pointer-events: none;
`;

export const Pill = styled.div`
	pointer-events: auto;
	padding: 4px 8px;
	border-radius: 999px;
	border: 1px solid #333;
	background: rgba(0, 0, 0, 0.6);
	color: #ddd;
	font-size: 12px;
`;
