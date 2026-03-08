import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RefreshCw, Home } from 'lucide-react';

interface Props { children?: ReactNode; }
interface State { hasError: boolean; error?: Error; }

class ErrorBoundary extends Component<Props, State> {
  public state: State = { hasError: false };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background p-4">
          <div className="max-w-md w-full bg-card rounded-2xl shadow-card-hover p-10 text-center space-y-6">
            <div className="w-20 h-20 bg-destructive/10 rounded-full flex items-center justify-center mx-auto">
              <AlertTriangle className="text-destructive" size={40} />
            </div>
            <div className="space-y-2">
              <h1 className="text-2xl font-display font-bold">Oops! Something went wrong</h1>
              <p className="text-muted-foreground">An unexpected error has occurred.</p>
            </div>
            <div className="flex flex-col gap-3">
              <button
                onClick={() => window.location.reload()}
                className="w-full h-12 bg-brand text-primary-foreground font-semibold rounded-xl hover:bg-brand-dark transition-colors flex items-center justify-center gap-2"
              >
                <RefreshCw size={18} /> Refresh Page
              </button>
              <button
                onClick={() => window.location.href = '/'}
                className="w-full h-12 rounded-xl border border-border font-semibold hover:bg-muted transition-colors flex items-center justify-center gap-2"
              >
                <Home size={18} /> Go Home
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default ErrorBoundary;
