import styled from "styled-components";

export const FallbackWrap = styled.div`
	height: 100%;
	display: grid;
	place-items: center;
	background: #000;
	color: #fff;
	text-align: center;
	padding: 2rem;
`;

export const ResetButton = styled.button`
	margin-top: 1rem;
	padding: 0.6rem 1rem;
	border-radius: 10px;
	background: #222;
	color: #fff;
	border: 1px solid #444;
	cursor: pointer;
	&:hover {
		background: #2b2b2b;
	}
`;
