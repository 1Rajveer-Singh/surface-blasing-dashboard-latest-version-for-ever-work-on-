import React from 'react';
import { Outlet } from 'react-router-dom';
import { BarChart3, Zap, Mountain } from 'lucide-react';

const AuthLayout = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-blue-950 to-indigo-950 flex">
      {/* Left Panel - Branding */}
      <div className="hidden lg:flex lg:flex-1 lg:flex-col lg:justify-center lg:px-8 xl:px-12">
        <div className="mx-auto max-w-md">
          {/* Logo and Branding */}
          <div className="text-center mb-12">
            <div className="inline-flex items-center space-x-3 mb-6">
              <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center">
                <BarChart3 className="h-7 w-7 text-white" />
              </div>
              <div className="text-left">
                <h1 className="text-2xl font-bold text-white">
                  Surface Blasting
                </h1>
                <p className="text-blue-200 text-sm">
                  Analytics Platform
                </p>
              </div>
            </div>
            
            <h2 className="text-3xl font-bold text-white mb-4">
              Advanced Mining Analytics
            </h2>
            <p className="text-blue-200 text-lg leading-relaxed">
              Comprehensive surface blasting analysis with real-time KPI tracking, 
              intelligent insights, and advanced geological data visualization.
            </p>
          </div>

          {/* Features */}
          <div className="space-y-6">
            <div className="flex items-start space-x-4">
              <div className="w-10 h-10 bg-blue-500/20 rounded-xl flex items-center justify-center flex-shrink-0">
                <BarChart3 className="h-5 w-5 text-blue-400" />
              </div>
              <div>
                <h3 className="text-white font-semibold mb-1">Real-time Analytics</h3>
                <p className="text-blue-200 text-sm">
                  Monitor 10+ KPI metrics with advanced chart visualization and AI-powered insights.
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-4">
              <div className="w-10 h-10 bg-purple-500/20 rounded-xl flex items-center justify-center flex-shrink-0">
                <Zap className="h-5 w-5 text-purple-400" />
              </div>
              <div>
                <h3 className="text-white font-semibold mb-1">Smart Automation</h3>
                <p className="text-blue-200 text-sm">
                  Automated data processing with intelligent filtering and export capabilities.
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-4">
              <div className="w-10 h-10 bg-emerald-500/20 rounded-xl flex items-center justify-center flex-shrink-0">
                <Mountain className="h-5 w-5 text-emerald-400" />
              </div>
              <div>
                <h3 className="text-white font-semibold mb-1">Geological Insights</h3>
                <p className="text-blue-200 text-sm">
                  Advanced geological data analysis with 3D visualization and predictive modeling.
                </p>
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4 mt-12 pt-8 border-t border-blue-500/20">
            <div className="text-center">
              <div className="text-2xl font-bold text-white mb-1">10+</div>
              <div className="text-blue-200 text-sm">KPI Metrics</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-white mb-1">99.7%</div>
              <div className="text-blue-200 text-sm">Uptime</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-white mb-1">24/7</div>
              <div className="text-blue-200 text-sm">Monitoring</div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Panel - Authentication Form */}
      <div className="flex flex-1 flex-col justify-center px-4 py-12 sm:px-6 lg:flex-none lg:px-20 xl:px-24">
        <div className="mx-auto w-full max-w-md lg:w-96">
          {/* Mobile Logo */}
          <div className="lg:hidden text-center mb-8">
            <div className="inline-flex items-center space-x-3 mb-4">
              <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl flex items-center justify-center">
                <BarChart3 className="h-6 w-6 text-white" />
              </div>
              <h1 className="text-xl font-bold text-white">
                Surface Blasting Analytics
              </h1>
            </div>
          </div>

          {/* Auth Form Container */}
          <div className="relative">
            {/* Background Effect */}
            <div className="absolute inset-0 bg-gradient-to-r from-blue-500/10 to-purple-600/10 rounded-2xl blur-xl"></div>
            
            {/* Form Content */}
            <div className="relative bg-white/10 backdrop-blur-xl border border-white/20 rounded-2xl p-8 shadow-2xl">
              <Outlet />
            </div>
          </div>

          {/* Footer */}
          <div className="mt-8 text-center">
            <p className="text-blue-200 text-sm">
              © 2024 Surface Blasting Analytics. All rights reserved.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthLayout;