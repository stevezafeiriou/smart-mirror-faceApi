import React from "react";
import { Wrap, Spinner } from "./LoaderElements";

export default function Loader() {
	return (
		<Wrap>
			<Spinner aria-label="Loading" />
		</Wrap>
	);
}
