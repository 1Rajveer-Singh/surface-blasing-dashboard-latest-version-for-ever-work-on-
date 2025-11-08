import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { localDataService } from '../services/localDataService';

// Super Advanced Sidebar with Enhanced UI/UX
export const AdvancedSidebar = ({ 
  isOpen, 
  onToggle, 
  currentView, 
  onViewChange, 
  darkMode, 
  dashboardData,
  userProfile 
}) => {
  const [notifications, setNotifications] = useState([]);
  const [quickStats, setQuickStats] = useState({});
  const [isCollapsed, setIsCollapsed] = useState(!isOpen);
  const [hoveredItem, setHoveredItem] = useState(null);
  const [recentActivity, setRecentActivity] = useState([]);

  const navigationItems = [
    { 
      id: 'overview', 
      icon: 'fas fa-chart-pie', 
      label: 'Dashboard Overview',
      description: 'Main control center',
      badge: null,
      color: 'blue',
      gradient: 'from-blue-500 to-cyan-500'
    },
    { 
      id: 'operations', 
      icon: 'fas fa-bomb', 
      label: 'Blast Operations',
      description: 'Active blast monitoring',
      badge: 3,
      color: 'red',
      gradient: 'from-red-500 to-orange-500'
    },
    { 
      id: 'equipment', 
      icon: 'fas fa-cogs', 
      label: 'Equipment Status',
      description: 'Machine monitoring',
      badge: 1,
      color: 'orange',
      gradient: 'from-orange-500 to-yellow-500'
    },
    { 
      id: 'safety', 
      icon: 'fas fa-shield-alt', 
      label: 'Safety Management',
      description: 'Safety protocols',
      badge: null,
      color: 'green',
      gradient: 'from-green-500 to-emerald-500'
    },
    { 
      id: 'production', 
      icon: 'fas fa-chart-line', 
      label: 'Production Analytics',
      description: 'Performance metrics',
      badge: null,
      color: 'purple',
      gradient: 'from-purple-500 to-pink-500'
    },
    { 
      id: 'reports', 
      icon: 'fas fa-file-alt', 
      label: 'Reports & Analytics',
      description: 'Data insights',
      badge: 2,
      color: 'indigo',
      gradient: 'from-indigo-500 to-blue-500'
    },
    { 
      id: 'environment', 
      icon: 'fas fa-leaf', 
      label: 'Environmental',
      description: 'Environmental impact',
      badge: null,
      color: 'emerald',
      gradient: 'from-emerald-500 to-teal-500'
    },
    { 
      id: 'settings', 
      icon: 'fas fa-cog', 
      label: 'System Settings',
      description: 'Configuration',
      badge: null,
      color: 'gray',
      gradient: 'from-gray-500 to-slate-500'
    }
  ];

  const quickActions = [
    { icon: 'fas fa-plus', label: 'New Blast', color: 'blue' },
    { icon: 'fas fa-download', label: 'Export Data', color: 'green' },
    { icon: 'fas fa-bell', label: 'Alerts', color: 'yellow' },
    { icon: 'fas fa-sync', label: 'Refresh', color: 'purple' }
  ];

  useEffect(() => {
    const fetchSidebarData = async () => {
      try {
        const [equipmentData, operationsData] = await Promise.all([
          localDataService.getEquipmentStatus(),
          localDataService.getOperationsData()
        ]);

        setQuickStats({
          activeOperations: equipmentData.filter(eq => eq.status === 'operational').length,
          totalEquipment: equipmentData.length,
          efficiency: 94.2,
          alerts: 3
        });

        setRecentActivity([
          { id: 1, action: 'Blast completed', location: 'Sector B-12', time: '5 min ago', type: 'success' },
          { id: 2, action: 'Equipment maintenance', location: 'DR-001', time: '15 min ago', type: 'warning' },
          { id: 3, action: 'Safety check', location: 'Zone A', time: '30 min ago', type: 'info' }
        ]);

      } catch (error) {
        console.error('Error fetching sidebar data:', error);
      }
    };

    fetchSidebarData();
    const interval = setInterval(fetchSidebarData, 30000);
    return () => clearInterval(interval);
  }, []);

  return (
    <>
      {/* Overlay for mobile */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => onToggle(false)}
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <motion.aside
        className={`fixed left-0 top-0 h-full ${darkMode ? 'bg-gradient-to-b from-gray-900 via-gray-800 to-gray-900' : 'bg-gradient-to-b from-white via-blue-50 to-white'} 
          backdrop-blur-xl border-r ${darkMode ? 'border-gray-700/50' : 'border-blue-200/50'} 
          shadow-2xl z-50 overflow-hidden`}
        initial={{ x: -320, opacity: 0 }}
        animate={{ 
          x: isOpen ? 0 : -320, 
          opacity: isOpen ? 1 : 0,
          width: isCollapsed ? 80 : 320
        }}
        transition={{ 
          type: "spring", 
          stiffness: 300, 
          damping: 30,
          opacity: { duration: 0.2 }
        }}
      >
        {/* Animated Background Elements */}
        <div className="absolute inset-0 overflow-hidden">
          <motion.div
            className={`absolute -top-20 -left-20 w-40 h-40 ${darkMode ? 'bg-blue-600/10' : 'bg-blue-400/5'} rounded-full blur-2xl`}
            animate={{ rotate: 360, scale: [1, 1.2, 1] }}
            transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
          />
          <motion.div
            className={`absolute -bottom-20 -right-20 w-40 h-40 ${darkMode ? 'bg-purple-600/10' : 'bg-purple-400/5'} rounded-full blur-2xl`}
            animate={{ rotate: -360, scale: [1, 0.8, 1] }}
            transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
          />
        </div>

        <div className="relative h-full flex flex-col">
          {/* Header Section */}
          <div className="p-6 border-b border-gray-700/50">
            <div className="flex items-center justify-between">
              <motion.div 
                className="flex items-center space-x-3"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 }}
              >
                <div className={`p-3 rounded-xl ${darkMode ? 'bg-gradient-to-br from-blue-600 to-purple-600' : 'bg-gradient-to-br from-blue-500 to-purple-500'} shadow-lg`}>
                  <i className="fas fa-bomb text-white text-xl" />
                </div>
                {!isCollapsed && (
                  <div>
                    <h2 className={`font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                      Blast Control
                    </h2>
                    <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                      Operations Center
                    </p>
                  </div>
                )}
              </motion.div>
              
              <motion.button
                onClick={() => setIsCollapsed(!isCollapsed)}
                className={`p-2 rounded-lg ${darkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-100'} transition-colors`}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
              >
                <motion.i 
                  className={`fas fa-chevron-left ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}
                  animate={{ rotate: isCollapsed ? 180 : 0 }}
                  transition={{ duration: 0.3 }}
                />
              </motion.button>
            </div>

            {/* Quick Stats */}
            {!isCollapsed && (
              <motion.div 
                className={`mt-4 p-4 rounded-xl ${darkMode ? 'bg-gray-800/50' : 'bg-white/50'} backdrop-blur-sm border ${darkMode ? 'border-gray-700/50' : 'border-white/50'}`}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <div className="grid grid-cols-2 gap-3">
                  <div className="text-center">
                    <div className={`text-lg font-bold ${darkMode ? 'text-green-400' : 'text-green-600'}`}>
                      {quickStats.activeOperations || 0}
                    </div>
                    <div className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                      Active Ops
                    </div>
                  </div>
                  <div className="text-center">
                    <div className={`text-lg font-bold ${darkMode ? 'text-blue-400' : 'text-blue-600'}`}>
                      {quickStats.efficiency || 0}%
                    </div>
                    <div className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                      Efficiency
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </div>

          {/* Navigation Section */}
          <div className="flex-1 p-4 overflow-y-auto">
            <div className="space-y-2">
              {navigationItems.map((item, index) => (
                <motion.button
                  key={item.id}
                  onClick={() => onViewChange(item.id)}
                  onMouseEnter={() => setHoveredItem(item.id)}
                  onMouseLeave={() => setHoveredItem(null)}
                  className={`w-full flex items-center ${isCollapsed ? 'justify-center' : 'justify-start'} 
                    space-x-3 p-3 rounded-xl transition-all duration-300 group relative overflow-hidden
                    ${currentView === item.id 
                      ? `${darkMode ? 'bg-gradient-to-r from-blue-600 to-purple-600' : 'bg-gradient-to-r from-blue-500 to-purple-500'} text-white shadow-lg` 
                      : `${darkMode ? 'hover:bg-gray-700/50' : 'hover:bg-gray-100/50'} ${darkMode ? 'text-gray-300' : 'text-gray-700'} hover:text-blue-500`
                    }`}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  whileHover={{ scale: 1.02, x: 5 }}
                  whileTap={{ scale: 0.98 }}
                >
                  {/* Animated background for active item */}
                  {currentView === item.id && (
                    <motion.div
                      className="absolute inset-0 bg-gradient-to-r from-white/10 to-transparent"
                      initial={{ x: '-100%' }}
                      animate={{ x: '100%' }}
                      transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                    />
                  )}

                  <div className="relative z-10 flex items-center space-x-3 w-full">
                    <div className={`p-2 rounded-lg ${currentView === item.id ? 'bg-white/20' : `bg-${item.color}-500/20`} 
                      transition-all duration-300 group-hover:scale-110`}>
                      <i className={`${item.icon} text-lg ${currentView === item.id ? 'text-white' : `text-${item.color}-500`}`} />
                    </div>
                    
                    {!isCollapsed && (
                      <div className="flex-1 text-left">
                        <div className="flex items-center justify-between">
                          <span className="font-medium">{item.label}</span>
                          {item.badge && (
                            <motion.span
                              className="bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center"
                              animate={{ scale: [1, 1.2, 1] }}
                              transition={{ duration: 2, repeat: Infinity }}
                            >
                              {item.badge}
                            </motion.span>
                          )}
                        </div>
                        <p className={`text-xs opacity-75 ${currentView === item.id ? 'text-white/80' : ''}`}>
                          {item.description}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Tooltip for collapsed state */}
                  {isCollapsed && hoveredItem === item.id && (
                    <motion.div
                      className={`absolute left-full ml-2 px-3 py-2 ${darkMode ? 'bg-gray-800' : 'bg-white'} 
                        rounded-lg shadow-lg border ${darkMode ? 'border-gray-700' : 'border-gray-200'} 
                        text-sm whitespace-nowrap z-50`}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -10 }}
                    >
                      <div className={`font-medium ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                        {item.label}
                      </div>
                      <div className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                        {item.description}
                      </div>
                    </motion.div>
                  )}
                </motion.button>
              ))}
            </div>

            {/* Quick Actions */}
            {!isCollapsed && (
              <motion.div
                className="mt-8"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
              >
                <h3 className={`text-sm font-semibold ${darkMode ? 'text-gray-400' : 'text-gray-500'} mb-3 px-2`}>
                  Quick Actions
                </h3>
                <div className="grid grid-cols-2 gap-2">
                  {quickActions.map((action, index) => (
                    <motion.button
                      key={index}
                      className={`p-3 rounded-lg ${darkMode ? 'bg-gray-800/50 hover:bg-gray-700/50' : 'bg-white/50 hover:bg-white/80'} 
                        backdrop-blur-sm border ${darkMode ? 'border-gray-700/50' : 'border-white/50'} 
                        transition-all duration-300 group`}
                      whileHover={{ scale: 1.05, y: -2 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <div className={`p-2 rounded-lg bg-${action.color}-500/20 mb-2 group-hover:bg-${action.color}-500/30 transition-colors`}>
                        <i className={`${action.icon} text-${action.color}-500 text-sm`} />
                      </div>
                      <div className={`text-xs font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                        {action.label}
                      </div>
                    </motion.button>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Recent Activity */}
            {!isCollapsed && recentActivity.length > 0 && (
              <motion.div
                className="mt-8"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
              >
                <h3 className={`text-sm font-semibold ${darkMode ? 'text-gray-400' : 'text-gray-500'} mb-3 px-2`}>
                  Recent Activity
                </h3>
                <div className="space-y-2">
                  {recentActivity.slice(0, 3).map((activity, index) => (
                    <motion.div
                      key={activity.id}
                      className={`p-3 rounded-lg ${darkMode ? 'bg-gray-800/30' : 'bg-white/30'} 
                        backdrop-blur-sm border ${darkMode ? 'border-gray-700/30' : 'border-white/30'}`}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.6 + index * 0.1 }}
                    >
                      <div className="flex items-start space-x-3">
                        <div className={`p-1.5 rounded-full ${
                          activity.type === 'success' ? 'bg-green-500/20' :
                          activity.type === 'warning' ? 'bg-yellow-500/20' : 'bg-blue-500/20'
                        }`}>
                          <div className={`w-2 h-2 rounded-full ${
                            activity.type === 'success' ? 'bg-green-500' :
                            activity.type === 'warning' ? 'bg-yellow-500' : 'bg-blue-500'
                          }`} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className={`text-xs font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                            {activity.action}
                          </p>
                          <p className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-500'}`}>
                            {activity.location} • {activity.time}
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}
          </div>

          {/* Footer Section */}
          <div className={`p-4 border-t ${darkMode ? 'border-gray-700/50' : 'border-gray-200/50'}`}>
            {!isCollapsed && (
              <motion.div
                className={`p-3 rounded-xl ${darkMode ? 'bg-gradient-to-r from-gray-800 to-gray-700' : 'bg-gradient-to-r from-gray-100 to-gray-50'} 
                  border ${darkMode ? 'border-gray-600' : 'border-gray-200'}`}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7 }}
              >
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                    <span className="text-white font-bold text-sm">
                      {userProfile?.name?.split(' ').map(n => n[0]).join('') || 'JM'}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={`font-medium ${darkMode ? 'text-white' : 'text-gray-900'} text-sm truncate`}>
                      {userProfile?.name || 'John Martinez'}
                    </p>
                    <div className="flex items-center space-x-2">
                      <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                      <span className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                        Online
                      </span>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </motion.aside>
    </>
  );
};
