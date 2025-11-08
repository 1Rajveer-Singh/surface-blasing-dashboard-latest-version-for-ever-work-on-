import React from 'react';
import { BarChart3, Loader } from 'lucide-react';

const LoadingSpinner = ({ message = "Loading..." }) => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-950 via-blue-950 to-indigo-950">
      <div className="text-center relative">
        {/* Background Effect */}
        <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full blur-3xl opacity-20 animate-pulse"></div>
        
        {/* Content */}
        <div className="relative">
          {/* Animated Icon */}
          <div className="mx-auto mb-6 w-20 h-20 bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center animate-bounce">
            <BarChart3 className="h-10 w-10 text-white" />
          </div>
          
          {/* Spinner */}
          <div className="mx-auto mb-4 w-12 h-12 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin"></div>
          
          {/* Text */}
          <h2 className="text-2xl font-bold text-white mb-2">
            Surface Blasting Analytics
          </h2>
          <p className="text-blue-200 text-lg">
            {message}
          </p>
          
          {/* Loading Dots */}
          <div className="flex justify-center space-x-1 mt-4">
            <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce"></div>
            <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce delay-100"></div>
            <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce delay-200"></div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoadingSpinner;