import { Component, type ErrorInfo, type ReactNode } from "react";
import { ErrorState } from "@/components/ui/feedback";
import { getApiErrorMessage } from "@/api/client";

interface Props {
  children: ReactNode;
  fallback?: (err: Error, reset: () => void) => ReactNode;
}

interface State {
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    if (import.meta.env.DEV) {
      console.error("[ErrorBoundary]", error, info);
    }
  }

  reset = (): void => this.setState({ error: null });

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;
    if (this.props.fallback) return this.props.fallback(error, this.reset);
    return (
      <div className="p-6 max-w-2xl mx-auto">
        <ErrorState message={getApiErrorMessage(error, "Ocurrió un error inesperado")} onRetry={this.reset} />
      </div>
    );
  }
}
