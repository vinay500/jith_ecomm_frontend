import React, { Component, ErrorInfo, ReactNode } from 'react';
import { Button } from "@/components/ui/button";
import { AlertTriangle, RefreshCw, Home } from 'lucide-react';

interface Props {
    children?: ReactNode;
}

interface State {
    hasError: boolean;
    error?: Error;
}

class ErrorBoundary extends Component<Props, State> {
    public state: State = {
        hasError: false
    };

    public static getDerivedStateFromError(error: Error): State {
        return { hasError: true, error };
    }

    public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
        console.error('Uncaught error:', error, errorInfo);
    }

    public render() {
        if (this.state.hasError) {
            return (
                <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
                    <div className="max-w-md w-full bg-white rounded-[32px] shadow-2xl p-10 text-center space-y-6">
                        <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center mx-auto">
                            <AlertTriangle className="text-red-500" size={40} />
                        </div>
                        <div className="space-y-2">
                            <h1 className="text-2xl font-black text-black">Oops! Something went wrong</h1>
                            <p className="text-gray-500 font-medium">
                                An unexpected error has occurred. Our team has been notified.
                            </p>
                        </div>

                        <div className="flex flex-col gap-3">
                            <Button
                                onClick={() => window.location.reload()}
                                className="w-full h-12 bg-[#E6CC00] text-black font-black rounded-xl hover:bg-[#d4bd00]"
                            >
                                <RefreshCw size={18} className="mr-2" /> REFRESH PAGE
                            </Button>
                            <Button
                                variant="outline"
                                onClick={() => window.location.href = '/'}
                                className="w-full h-12 rounded-xl border-slate-200 font-bold"
                            >
                                <Home size={18} className="mr-2" /> GO HOME
                            </Button>
                        </div>
                    </div>
                </div>
            );
        }

        return this.children;
    }
}

export default ErrorBoundary;
