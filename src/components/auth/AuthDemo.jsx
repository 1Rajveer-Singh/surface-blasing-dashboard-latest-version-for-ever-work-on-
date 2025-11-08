import React from 'react';
import { useNavigate } from 'react-router-dom';
import { LogIn, UserPlus, Eye } from 'lucide-react';

const AuthDemo = () => {
  const navigate = useNavigate();

  const handleQuickLogin = () => {
    localStorage.setItem('isAuthenticated', 'true');
    localStorage.setItem('userToken', 'demo-token-' + Date.now());
    localStorage.setItem('userEmail', 'demo@mining.com');
    navigate('/', { replace: true });
  };

  const handleViewLogin = () => {
    navigate('/auth/login');
  };

  const handleViewRegister = () => {
    navigate('/auth/register');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-blue-950 to-indigo-950 flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
            <Eye className="h-10 w-10 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">
            Surface Blasting Analytics
          </h1>
          <p className="text-blue-200">
            Demo Authentication Portal
          </p>
        </div>

        <div className="space-y-4">
          <button
            onClick={handleQuickLogin}
            className="w-full flex items-center justify-center space-x-2 px-6 py-4 bg-gradient-to-r from-green-500 to-emerald-600 text-white font-semibold rounded-xl hover:from-green-600 hover:to-emerald-700 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-green-500/25"
          >
            <LogIn className="h-5 w-5" />
            <span>Quick Demo Login</span>
          </button>

          <button
            onClick={handleViewLogin}
            className="w-full flex items-center justify-center space-x-2 px-6 py-4 bg-gradient-to-r from-blue-500 to-purple-600 text-white font-semibold rounded-xl hover:from-blue-600 hover:to-purple-700 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-blue-500/25"
          >
            <LogIn className="h-5 w-5" />
            <span>Login Form</span>
          </button>

          <button
            onClick={handleViewRegister}
            className="w-full flex items-center justify-center space-x-2 px-6 py-4 bg-gradient-to-r from-purple-500 to-pink-600 text-white font-semibold rounded-xl hover:from-purple-600 hover:to-pink-700 transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-purple-500/25"
          >
            <UserPlus className="h-5 w-5" />
            <span>Register Form</span>
          </button>
        </div>

        <div className="mt-8 p-4 bg-blue-500/10 border border-blue-500/20 rounded-xl">
          <h4 className="text-white font-medium mb-2">Features:</h4>
          <ul className="text-blue-200 text-sm space-y-1">
            <li>• Complete routing system with React Router</li>
            <li>• Protected routes and authentication</li>
            <li>• 10+ KPI dashboard components</li>
            <li>• Responsive navigation and sidebar</li>
            <li>• Dark/Light theme support</li>
            <li>• Advanced export and analytics</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default AuthDemo;