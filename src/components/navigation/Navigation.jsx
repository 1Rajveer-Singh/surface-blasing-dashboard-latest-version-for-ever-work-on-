import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';

const Navigation = ({ currentPath, darkMode }) => {
  const getBreadcrumbs = (path) => {
    const segments = path.split('/').filter(Boolean);
    const breadcrumbs = [{ label: 'Home', path: '/' }];

    let currentPath = '';
    segments.forEach((segment, index) => {
      currentPath += `/${segment}`;
      
      let label = segment.charAt(0).toUpperCase() + segment.slice(1);
      
      // Custom labels for better UX
      const labelMap = {
        'dashboard': 'Dashboard',
        'surface-blasting': 'Surface Blasting',
        'average-cost': 'Average Blasting Cost',
        'cost-per-ton': 'Cost Per Ton',
        'burden-spacing': 'Burden & Spacing',
        'flyrock': 'Flyrock Analysis',
        'vibration': 'Ground & Air Vibration',
        'production-hole': 'Production Per Hole',
        'production-meter': 'Production Per Meter',
        'specific-charge': 'Specific Charge',
        'specific-drilling': 'Specific Drilling',
        'total-cost': 'Total Blasting Cost',
        'explosive-consumption': 'Explosive Consumption',
        '3d-viewer': '3D Geological Viewer',
        'college': 'College Module',
        'profile': 'User Profile',
        'settings': 'Settings',
        'auth': 'Authentication',
        'login': 'Login',
        'register': 'Register',
        'forgot-password': 'Forgot Password'
      };
      
      if (labelMap[segment]) {
        label = labelMap[segment];
      }
      
      breadcrumbs.push({ label, path: currentPath });
    });

    return breadcrumbs;
  };

  const breadcrumbs = getBreadcrumbs(currentPath);

  return (
    <nav className="flex items-center space-x-2 text-sm">
      {breadcrumbs.map((crumb, index) => (
        <React.Fragment key={crumb.path}>
          {index > 0 && (
            <ChevronRight className={`h-4 w-4 ${
              darkMode ? 'text-slate-400' : 'text-slate-400'
            }`} />
          )}
          
          {index === 0 ? (
            <Link
              to={crumb.path}
              className={`flex items-center space-x-1 px-2 py-1 rounded-md transition-colors ${
                index === breadcrumbs.length - 1
                  ? darkMode
                    ? 'text-blue-400 bg-blue-500/10'
                    : 'text-blue-600 bg-blue-50'
                  : darkMode
                    ? 'text-slate-300 hover:text-white hover:bg-slate-800/50'
                    : 'text-slate-500 hover:text-slate-700 hover:bg-slate-100'
              }`}
            >
              <Home className="h-3 w-3" />
              <span className="hidden sm:inline">{crumb.label}</span>
            </Link>
          ) : (
            <Link
              to={crumb.path}
              className={`px-2 py-1 rounded-md transition-colors ${
                index === breadcrumbs.length - 1
                  ? darkMode
                    ? 'text-blue-400 bg-blue-500/10 font-medium'
                    : 'text-blue-600 bg-blue-50 font-medium'
                  : darkMode
                    ? 'text-slate-300 hover:text-white hover:bg-slate-800/50'
                    : 'text-slate-500 hover:text-slate-700 hover:bg-slate-100'
              }`}
            >
              {crumb.label}
            </Link>
          )}
        </React.Fragment>
      ))}
    </nav>
  );
};

export default Navigation;