import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'An unexpected rendering error occurred.',
    };
  }

  handleRecover = () => {
    this.setState({ hasError: false, message: '' });
    window.location.assign('/');
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#FDFBF7] px-4 text-[#111111]">
          <div
            role="alert"
            className="brutal-card-static max-w-md bg-white p-6 text-center"
          >
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl border-2 border-[#111111] bg-[#FF5757] text-white">
              <AlertTriangle className="h-6 w-6" aria-hidden="true" />
            </div>
            <h1 className="font-display mt-4 text-xl font-extrabold uppercase">
              Something Went Wrong
            </h1>
            <p className="mt-2 text-xs font-medium text-[#444444]">
              CampusFix caught an unexpected error so your session remains safe:{' '}
              <span className="font-bold text-[#111111]">{this.state.message}</span>
            </p>
            <button
              type="button"
              onClick={this.handleRecover}
              className="brutal-btn mt-5 inline-flex items-center gap-2 bg-[#FFDE59] px-4 py-2.5 text-xs font-extrabold uppercase"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Return to Home
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
