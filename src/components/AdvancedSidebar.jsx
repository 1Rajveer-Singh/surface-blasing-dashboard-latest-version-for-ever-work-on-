import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { supabaseService } from '../services/supabaseService';

// Advanced Sidebar with real-time notifications and smart navigation
export const AdvancedSidebar = ({ 
  isOpen, 
  onToggle, 
  activeTab, 
  onTabChange, 
  darkMode, 
  userProfile 
}) => {
  const [notifications, setNotifications] = useState([]);
  const [quickStats, setQuickStats] = useState({});
  const [isCollapsed, setIsCollapsed] = useState(!isOpen);

  const navigationItems = [
    { 
      id: 'overview', 
      icon: 'fas fa-chart-pie', 
      label: 'Overview',
      description: 'Dashboard overview',
      badge: null,
      color: 'blue'
    },
    { 
      id: 'operations', 
      icon: 'fas fa-bomb', 
      label: 'Operations',
      description: 'Blast operations',
      badge: 3,
      color: 'red'
    },
    { 
      id: 'equipment', 
      icon: 'fas fa-cogs', 
      label: 'Equipment',
      description: 'Equipment monitoring',
      badge: 1,
      color: 'orange'
    },
    { 
      id: 'safety', 
      icon: 'fas fa-shield-alt', 
      label: 'Safety',
      description: 'Safety management',
      badge: null,
      color: 'green'
    },
    { 
      id: 'analytics', 
      icon: 'fas fa-chart-bar', 
      label: 'Analytics',
      description: 'Advanced analytics',
      badge: null,
      color: 'purple'
    },
    { 
      id: 'reports', 
      icon: 'fas fa-file-alt', 
      label: 'Reports',
      description: 'Generate reports',
      badge: null,
      color: 'indigo'
    },
    { 
      id: 'settings', 
      icon: 'fas fa-cog', 
      label: 'Settings',
      description: 'System settings',
      badge: null,
      color: 'gray'
    }
  ];

  useEffect(() => {
    // Fetch real-time notifications and stats
    const fetchSidebarData = async () => {
      try {
        const [equipmentData, safetyData] = await Promise.all([
          supabaseService.getEquipmentStatus(),
          supabaseService.getSafetyData()
        ]);

        // Process quick stats
        setQuickStats({
          activeOperations: Math.floor(Math.random() * 10) + 5,
          equipmentAlerts: equipmentData.filter(eq => eq.status === 'maintenance' || eq.status === 'offline').length,
          safetyIncidents: safetyData.filter(incident => !incident.resolved).length
        });

        // Generate notifications
        const newNotifications = [
          {
            id: 1,
            type: 'warning',
            message: 'Equipment maintenance due',
            time: '5 min ago',
            icon: 'fas fa-wrench'
          },
          {
            id: 2,
            type: 'success',
            message: 'Production target exceeded',
            time: '15 min ago',
            icon: 'fas fa-chart-line'
          },
          {
            id: 3,
            type: 'info',
            message: 'Safety training completed',
            time: '1 hour ago',
            icon: 'fas fa-graduation-cap'
          }
        ];

        setNotifications(newNotifications);
      } catch (error) {
        console.error('Error fetching sidebar data:', error);
      }
    };

    fetchSidebarData();
    const interval = setInterval(fetchSidebarData, 30000); // Update every 30 seconds

    return () => clearInterval(interval);
  }, []);

  const sidebarVariants = {
    open: {
      width: 280,
      transition: {
        duration: 0.3,
        ease: "easeInOut"
      }
    },
    closed: {
      width: 80,
      transition: {
        duration: 0.3,
        ease: "easeInOut"
      }
    }
  };

  const itemVariants = {
    open: {
      x: 0,
      opacity: 1,
      transition: {
        duration: 0.2,
        ease: "easeOut"
      }
    },
    closed: {
      x: -20,
      opacity: 0,
      transition: {
        duration: 0.2,
        ease: "easeIn"
      }
    }
  };

  return (
    <motion.div
      variants={sidebarVariants}
      animate={isOpen ? "open" : "closed"}
      className={`fixed left-0 top-0 h-full z-50 ${
        darkMode ? 'bg-gray-900/95' : 'bg-white/95'
      } backdrop-blur-lg border-r ${
        darkMode ? 'border-gray-800' : 'border-gray-200'
      } shadow-2xl flex flex-col`}
    >
      {/* Header */}
      <div className={`p-4 border-b ${
        darkMode ? 'border-gray-800' : 'border-gray-200'
      }`}>
        <div className="flex items-center justify-between">
          <AnimatePresence>
            {isOpen && (
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="flex items-center space-x-3"
              >
                <motion.div 
                  className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center"
                  whileHover={{ scale: 1.05, rotate: 5 }}
                >
                  <i className="fas fa-hammer text-white text-lg"></i>
                </motion.div>
                <div>
                  <h1 className={`text-lg font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                    BlastPro
                  </h1>
                  <p className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                    Surface Mining Suite
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          
          <motion.button
            onClick={onToggle}
            className={`p-2 rounded-lg hover:bg-opacity-10 hover:bg-gray-500 transition-colors ${
              darkMode ? 'text-gray-300 hover:text-white' : 'text-gray-700 hover:text-gray-900'
            }`}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
          >
            <motion.i 
              className={`fas ${isOpen ? 'fa-chevron-left' : 'fa-chevron-right'} text-lg`}
              animate={{ rotate: isOpen ? 0 : 180 }}
              transition={{ duration: 0.3 }}
            />
          </motion.button>
        </div>
      </div>

      {/* Quick Stats */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className={`p-4 border-b ${
              darkMode ? 'border-gray-800' : 'border-gray-200'
            }`}
          >
            <motion.div 
              className="grid grid-cols-3 gap-2 text-center"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <div className={`p-2 rounded-lg ${
                darkMode ? 'bg-gray-800/50' : 'bg-gray-100/50'
              }`}>
                <div className="text-lg font-bold text-blue-500">
                  {quickStats.activeOperations || 0}
                </div>
                <div className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                  Active
                </div>
              </div>
              <div className={`p-2 rounded-lg ${
                darkMode ? 'bg-gray-800/50' : 'bg-gray-100/50'
              }`}>
                <div className="text-lg font-bold text-orange-500">
                  {quickStats.equipmentAlerts || 0}
                </div>
                <div className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                  Alerts
                </div>
              </div>
              <div className={`p-2 rounded-lg ${
                darkMode ? 'bg-gray-800/50' : 'bg-gray-100/50'
              }`}>
                <div className="text-lg font-bold text-green-500">
                  {quickStats.safetyIncidents || 0}
                </div>
                <div className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                  Issues
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Navigation */}
      <nav className="flex-1 py-4 overflow-y-auto">
        <div className="space-y-1 px-2">
          {navigationItems.map((item, index) => {
            const isActive = activeTab === item.id;
            
            return (
              <motion.button
                key={item.id}
                onClick={() => onTabChange(item.id)}
                className={`w-full flex items-center space-x-3 px-3 py-3 text-left rounded-lg transition-all duration-200 group relative ${
                  isActive
                    ? `${darkMode ? 'bg-blue-900/50 text-blue-300' : 'bg-blue-100 text-blue-700'} shadow-lg`
                    : `${darkMode ? 'text-gray-300 hover:text-white hover:bg-gray-800/50' : 'text-gray-700 hover:text-gray-900 hover:bg-gray-100/50'}`
                }`}
                initial={{ opacity: 0, x: -50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05, duration: 0.3 }}
                whileHover={{ x: 4 }}
                whileTap={{ scale: 0.98 }}
              >
                {/* Active indicator */}
                {isActive && (
                  <motion.div
                    layoutId="activeIndicator"
                    className="absolute left-0 top-0 bottom-0 w-1 bg-blue-500 rounded-r"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.2 }}
                  />
                )}

                {/* Icon */}
                <motion.div 
                  className={`w-5 h-5 flex items-center justify-center ${
                    isActive ? 'text-blue-500' : ''
                  }`}
                  whileHover={{ scale: 1.1 }}
                >
                  <i className={`${item.icon} text-lg`}></i>
                </motion.div>

                {/* Label and Description */}
                <AnimatePresence>
                  {isOpen && (
                    <motion.div 
                      variants={itemVariants}
                      initial="closed"
                      animate="open"
                      exit="closed"
                      className="flex-1 min-w-0"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="font-medium text-sm">
                            {item.label}
                          </div>
                          <div className={`text-xs opacity-70 ${
                            darkMode ? 'text-gray-400' : 'text-gray-600'
                          }`}>
                            {item.description}
                          </div>
                        </div>
                        
                        {/* Badge */}
                        {item.badge && (
                          <motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            className={`w-5 h-5 rounded-full bg-${item.color}-500 text-white text-xs flex items-center justify-center font-bold`}
                          >
                            {item.badge}
                          </motion.div>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Tooltip for collapsed state */}
                {!isOpen && (
                  <div className="absolute left-full ml-2 px-2 py-1 bg-gray-900 text-white text-xs rounded whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none z-50">
                    {item.label}
                  </div>
                )}
              </motion.button>
            );
          })}
        </div>
      </nav>

      {/* Notifications */}
      <AnimatePresence>
        {isOpen && notifications.length > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className={`border-t ${
              darkMode ? 'border-gray-800' : 'border-gray-200'
            } p-4`}
          >
            <div className={`text-xs font-medium mb-3 ${
              darkMode ? 'text-gray-400' : 'text-gray-600'
            }`}>
              Recent Notifications
            </div>
            <div className="space-y-2 max-h-32 overflow-y-auto">
              {notifications.slice(0, 3).map((notification, index) => (
                <motion.div
                  key={notification.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className={`flex items-start space-x-2 p-2 rounded-lg ${
                    darkMode ? 'bg-gray-800/50' : 'bg-gray-100/50'
                  } cursor-pointer hover:bg-opacity-70 transition-colors`}
                >
                  <div className={`w-4 h-4 rounded-full flex items-center justify-center text-xs ${
                    notification.type === 'warning' ? 'bg-yellow-500' :
                    notification.type === 'success' ? 'bg-green-500' :
                    notification.type === 'error' ? 'bg-red-500' : 'bg-blue-500'
                  } text-white`}>
                    <i className={notification.icon}></i>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={`text-xs ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                      {notification.message}
                    </p>
                    <p className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-500'} mt-1`}>
                      {notification.time}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* User Profile */}
      <div className={`p-4 border-t ${
        darkMode ? 'border-gray-800' : 'border-gray-200'
      }`}>
        <motion.div 
          className="flex items-center space-x-3 cursor-pointer group"
          whileHover={{ scale: 1.02 }}
        >
          <motion.div 
            className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center"
            whileHover={{ rotate: 5 }}
          >
            <i className="fas fa-user text-white text-sm"></i>
          </motion.div>
          
          <AnimatePresence>
            {isOpen && (
              <motion.div
                variants={itemVariants}
                initial="closed"
                animate="open"
                exit="closed"
                className={`text-sm ${darkMode ? 'text-gray-300' : 'text-gray-700'} min-w-0 flex-1`}
              >
                <div className="font-medium truncate">
                  {userProfile?.name || 'John Doe'}
                </div>
                <div className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'} truncate`}>
                  {userProfile?.role || 'Operations Manager'}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </motion.div>
  );
};
