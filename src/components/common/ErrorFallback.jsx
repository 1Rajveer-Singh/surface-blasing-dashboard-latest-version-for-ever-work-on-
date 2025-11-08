import React from 'react';
import { AlertTriangle, RefreshCw, Home } from 'lucide-react';

const ErrorFallback = ({ error, resetErrorBoundary }) => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-950 via-blue-950 to-indigo-950 p-4">
      <div className="max-w-md w-full text-center">
        {/* Error Icon */}
        <div className="mx-auto mb-6 w-20 h-20 bg-red-500/20 rounded-2xl flex items-center justify-center">
          <AlertTriangle className="h-10 w-10 text-red-400" />
        </div>
        
        {/* Error Content */}
        <h1 className="text-3xl font-bold text-white mb-4">
          Oops! Something went wrong
        </h1>
        
        <p className="text-blue-200 text-lg mb-2">
          We encountered an unexpected error while loading the component.
        </p>
        
        <p className="text-blue-300 text-sm mb-8">
          Error: {error?.message || 'Unknown error occurred'}
        </p>
        
        {/* Action Buttons */}
        <div className="space-y-4">
          <button
            onClick={resetErrorBoundary}
            className="w-full flex items-center justify-center space-x-2 px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white font-semibold rounded-xl hover:from-blue-600 hover:to-purple-700 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-blue-500/25"
          >
            <RefreshCw className="h-5 w-5" />
            <span>Try Again</span>
          </button>
          
          <button
            onClick={() => window.location.href = '/'}
            className="w-full flex items-center justify-center space-x-2 px-6 py-3 bg-slate-700 text-white font-semibold rounded-xl hover:bg-slate-600 transition-all duration-300"
          >
            <Home className="h-5 w-5" />
            <span>Go to Homepage</span>
          </button>
        </div>
        
        {/* Help Text */}
        <div className="mt-8 p-4 bg-slate-800/50 rounded-xl border border-slate-700/50">
          <h3 className="text-white font-semibold mb-2">Need Help?</h3>
          <p className="text-blue-200 text-sm">
            If this error persists, please refresh the page or contact support.
            You can also try clearing your browser cache and cookies.
          </p>
        </div>
      </div>
    </div>
  );
};

export default ErrorFallback;