import React from 'react';
import { ErrorState } from '../ui/ErrorState.tsx';

export interface AppErrorBoundaryProps {
  resetKey?: string;
  onReset?: () => void;
  children: React.ReactNode;
}

interface AppErrorBoundaryState {
  hasError: boolean;
}

/**
 * Production React Error Boundary preventing unhandled screen errors from
 * rendering a blank mobile screen while offering a clean recovery path.
 */
export class AppErrorBoundary extends React.Component<
  AppErrorBoundaryProps,
  AppErrorBoundaryState
> {
  public constructor(props: AppErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  public static getDerivedStateFromError(): AppErrorBoundaryState {
    return { hasError: true };
  }

  public componentDidUpdate(prevProps: AppErrorBoundaryProps): void {
    if (this.state.hasError && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ hasError: false });
    }
  }

  private handleRetry = (): void => {
    this.setState({ hasError: false });
    this.props.onReset?.();
  };

  public render(): React.ReactNode {
    if (this.state.hasError) {
      return (
        <div className="py-6">
          <ErrorState
            title="Unable to display this screen"
            message="An unexpected display error occurred. Tap below to reload the screen safely."
            retryLabel="Reload Screen"
            onRetry={this.handleRetry}
          />
        </div>
      );
    }
    return this.props.children;
  }
}
