import React from "react";
import { FallbackWrap, ResetButton } from "./ErrorBoundaryElements";

export class ErrorBoundary extends React.Component {
	constructor(props) {
		super(props);
		this.state = { error: null };
	}
	static getDerivedStateFromError(error) {
		return { error };
	}
	componentDidCatch(error, info) {
		console.error("[ErrorBoundary]", error, info);
	}
	reset = () => {
		this.setState({ error: null });
		this.props.onReset?.();
	};
	render() {
		const { error } = this.state;
		if (error) {
			if (this.props.fallbackRender) {
				return this.props.fallbackRender({
					error,
					resetErrorBoundary: this.reset,
				});
			}
			return (
				<FallbackWrap>
					<h1>Something went wrong</h1>
					<p style={{ opacity: 0.7 }}>{String(error)}</p>
					<ResetButton onClick={this.reset}>Reset</ResetButton>
				</FallbackWrap>
			);
		}
		return this.props.children;
	}
}

export default ErrorBoundary;
