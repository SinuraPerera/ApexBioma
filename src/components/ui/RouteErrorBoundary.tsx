import React from 'react';
import { AlertTriangle, Home, RefreshCw } from 'lucide-react';
import { isDynamicImportError } from '../../utils/lazyWithRetry';

interface RouteErrorBoundaryProps {
  resetKey: string;
  children: React.ReactNode;
}

interface RouteErrorBoundaryState {
  error: Error | null;
}

export class RouteErrorBoundary extends React.Component<
  RouteErrorBoundaryProps,
  RouteErrorBoundaryState
> {
  constructor(props: RouteErrorBoundaryProps) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error: Error): RouteErrorBoundaryState {
    return { error };
  }

  componentDidUpdate(prevProps: RouteErrorBoundaryProps): void {
    if (prevProps.resetKey !== this.props.resetKey && this.state.error) {
      this.setState({ error: null });
    }
  }

  private handleReload = (): void => {
    window.location.reload();
  };

  private handleGoHome = (): void => {
    this.setState({ error: null });
    window.location.assign('/');
  };

  render(): React.ReactNode {
    if (!this.state.error) {
      return this.props.children;
    }

    const moduleError = isDynamicImportError(this.state.error);

    return (
      <div
        role="alert"
        className="max-w-xl mx-auto my-12 px-4"
      >
        <div className="rounded-xl border border-[#F5D08A] dark:border-[#78531C] bg-[#FFFBEB] dark:bg-[#231B0E] p-6 space-y-4">
          <div className="flex items-start gap-3">
            <AlertTriangle
              className="w-5 h-5 text-[#B45309] dark:text-[#FBBF24] shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div className="space-y-1.5">
              <h1 className="text-base font-bold text-[#78350F] dark:text-[#FDE68A]">
                {moduleError
                  ? 'Module Reload Required'
                  : 'Unable to Render This View'}
              </h1>
              <p className="text-sm text-[#92400E] dark:text-[#FCD34D]">
                {moduleError
                  ? 'A module file could not be fetched—usually due to a brief connection interruption or an updated server bundle. Reloading will fetch the latest module.'
                  : 'An unexpected error occurred while loading this module.'}
              </p>
              <p className="text-xs font-mono text-[#78350F]/80 dark:text-[#FDE68A]/80 break-all">
                {this.state.error.message}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={this.handleReload}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#d62828ff] hover:bg-[#003049ff] text-white text-sm font-semibold cursor-pointer transition-colors"
            >
              <RefreshCw className="w-4 h-4" aria-hidden="true" />
              <span>Reload Page</span>
            </button>

            <button
              type="button"
              onClick={this.handleGoHome}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#D1DCE5] dark:border-[#2C455F] bg-white dark:bg-[#102135] text-[#003049ff] dark:text-[#E6EDF5] text-sm font-medium hover:bg-[#eae2b7ff] dark:hover:bg-[#162B43] cursor-pointer transition-colors"
            >
              <Home className="w-4 h-4" aria-hidden="true" />
              <span>Return Home</span>
            </button>
          </div>
        </div>
      </div>
    );
  }
}
