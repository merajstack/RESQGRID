/** React Error Boundary for graceful UI fault isolation. */

import React from 'react';
import { ShieldAlert } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<React.PropsWithChildren, ErrorBoundaryState> {
  override state: ErrorBoundaryState = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error.message || 'Unexpected rendering error' };
  }

  override render() {
    if (this.state.hasError) {
      return (
        <div
          role="alert"
          className="p-6 m-6 rounded-2xl bg-rose-50 border border-rose-200 text-rose-900 space-y-2"
        >
          <div className="flex items-center gap-2 font-bold text-sm">
            <ShieldAlert className="w-5 h-5 text-rose-600" />
            <span>Component Recovery Notice</span>
          </div>
          <p className="text-xs">{this.state.message}</p>
        </div>
      );
    }
    return this.props.children;
  }
}
