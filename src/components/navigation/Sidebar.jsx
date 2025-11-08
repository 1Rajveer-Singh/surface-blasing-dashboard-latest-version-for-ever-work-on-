import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  Home,
  BarChart3,
  Activity,
  Zap,
  Target,
  TrendingUp,
  DollarSign,
  Mountain,
  AlertTriangle,
  Gauge,
  Drill,
  Bomb,
  Calculator,
  Eye,
  Settings,
  User,
  BookOpen,
  Box,
  X
} from 'lucide-react';

const Sidebar = ({ isOpen, onClose, darkMode }) => {
  const location = useLocation();

  const menuItems = [
    {
      title: 'Overview',
      items: [
        { path: '/', icon: Home, label: 'Homepage' },
        { path: '/dashboard', icon: BarChart3, label: 'Dashboard' },
      ]
    },
    {
      title: 'KPI Analytics',
      items: [
        { path: '/dashboard/surface-blasting/average-cost', icon: DollarSign, label: 'Average Blasting Cost' },
        { path: '/dashboard/surface-blasting/cost-per-ton', icon: Calculator, label: 'Cost Per Ton' },
        { path: '/dashboard/surface-blasting/burden-spacing', icon: Target, label: 'Burden & Spacing' },
        { path: '/dashboard/surface-blasting/flyrock', icon: Bomb, label: 'Flyrock Analysis' },
        { path: '/dashboard/surface-blasting/vibration', icon: Activity, label: 'Ground & Air Vibration' },
        { path: '/dashboard/surface-blasting/production-hole', icon: Drill, label: 'Production Per Hole' },
        { path: '/dashboard/surface-blasting/production-meter', icon: Gauge, label: 'Production Per Meter' },
        { path: '/dashboard/surface-blasting/specific-charge', icon: Zap, label: 'Specific Charge' },
        { path: '/dashboard/surface-blasting/specific-drilling', icon: Mountain, label: 'Specific Drilling' },
        { path: '/dashboard/surface-blasting/total-cost', icon: TrendingUp, label: 'Total Blasting Cost' },
        { path: '/dashboard/surface-blasting/explosive-consumption', icon: AlertTriangle, label: 'Explosive Consumption' },
      ]
    },
    {
      title: 'Advanced Features',
      items: [
        { path: '/advanced/3d-viewer', icon: Eye, label: '3D Geological Viewer' },
        { path: '/advanced/mining-simulation', icon: Box, label: '3D Mining Simulation' },
        { path: '/advanced/college', icon: BookOpen, label: 'College Module' },
      ]
    },
    {
      title: 'Settings',
      items: [
        { path: '/profile', icon: User, label: 'Profile' },
        { path: '/settings', icon: Settings, label: 'Settings' },
      ]
    }
  ];

  const isActiveRoute = (path) => {
    if (path === '/' && location.pathname === '/') return true;
    if (path !== '/' && location.pathname.startsWith(path)) return true;
    return false;
  };

  return (
    <>
      {/* Sidebar */}
      <div className={`fixed top-16 left-0 h-full w-64 transform transition-transform duration-300 z-40 ${
        isOpen ? 'translate-x-0' : '-translate-x-full'
      } lg:translate-x-0 ${isOpen ? 'lg:translate-x-0' : 'lg:-translate-x-full'}`}>
        <div className={`h-full overflow-y-auto backdrop-blur-md border-r ${
          darkMode 
            ? 'bg-slate-900/95 border-slate-700/50' 
            : 'bg-white/95 border-slate-200/50'
        }`}>
          {/* Sidebar Header */}
          <div className="p-4 border-b border-slate-200/50 dark:border-slate-700/50 lg:hidden">
            <div className="flex items-center justify-between">
              <h2 className={`text-lg font-semibold ${darkMode ? 'text-white' : 'text-slate-900'}`}>
                Navigation
              </h2>
              <button
                onClick={onClose}
                className={`p-2 rounded-lg transition-colors ${
                  darkMode 
                    ? 'hover:bg-slate-800 text-slate-300' 
                    : 'hover:bg-slate-100 text-slate-600'
                }`}
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Navigation Menu */}
          <nav className="p-4">
            {menuItems.map((section, sectionIndex) => (
              <div key={sectionIndex} className="mb-8">
                <h3 className={`text-xs font-semibold uppercase tracking-wider mb-3 ${
                  darkMode ? 'text-slate-400' : 'text-slate-500'
                }`}>
                  {section.title}
                </h3>
                <ul className="space-y-1">
                  {section.items.map((item, itemIndex) => {
                    const Icon = item.icon;
                    const isActive = isActiveRoute(item.path);
                    
                    return (
                      <li key={itemIndex}>
                        <Link
                          to={item.path}
                          onClick={onClose}
                          className={`group flex items-center px-3 py-2 text-sm font-medium rounded-lg transition-all duration-200 ${
                            isActive
                              ? darkMode
                                ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/25'
                                : 'bg-blue-500 text-white shadow-lg shadow-blue-500/25'
                              : darkMode
                                ? 'text-slate-300 hover:text-white hover:bg-slate-800'
                                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                          }`}
                        >
                          <Icon className={`mr-3 h-5 w-5 flex-shrink-0 transition-colors ${
                            isActive 
                              ? 'text-white' 
                              : darkMode 
                                ? 'text-slate-400 group-hover:text-slate-300' 
                                : 'text-slate-400 group-hover:text-slate-500'
                          }`} />
                          <span className="truncate">{item.label}</span>
                          {isActive && (
                            <div className="ml-auto w-2 h-2 bg-white rounded-full opacity-75" />
                          )}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </nav>

          {/* Sidebar Footer */}
          <div className={`absolute bottom-0 left-0 right-0 p-4 border-t ${
            darkMode ? 'border-slate-700/50' : 'border-slate-200/50'
          }`}>
            <div className={`text-center text-xs ${
              darkMode ? 'text-slate-400' : 'text-slate-500'
            }`}>
              <p>Surface Blasting Analytics</p>
              <p className="mt-1">v2.0.0</p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default Sidebar;