import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { supabaseService } from '../services/supabaseService';

// Advanced Header with real-time notifications, search, and user management
export const AdvancedHeader = ({ 
  darkMode, 
  onThemeToggle, 
  sidebarOpen, 
  onSidebarToggle, 
  userProfile,
  onUserProfileClick 
}) => {
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [realTimeStats, setRealTimeStats] = useState({});
  
  const notificationRef = useRef(null);
  const userMenuRef = useRef(null);
  const searchRef = useRef(null);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (notificationRef.current && !notificationRef.current.contains(event.target)) {
        setShowNotifications(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
        setShowUserMenu(false);
      }
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setShowSearch(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Fetch real-time data
  useEffect(() => {
    const fetchHeaderData = async () => {
      try {
        const [equipmentData, safetyData] = await Promise.all([
          supabaseService.getEquipmentStatus(),
          supabaseService.getSafetyData()
        ]);

        // Generate notifications
        const newNotifications = [
          {
            id: 1,
            type: 'alert',
            title: 'Equipment Maintenance Due',
            message: 'Drill Rig #3 requires scheduled maintenance in 2 hours',
            time: new Date(Date.now() - 5 * 60 * 1000),
            icon: 'fas fa-wrench',
            color: 'orange',
            read: false
          },
          {
            id: 2,
            type: 'success',
            title: 'Production Target Achieved',
            message: 'Daily production target exceeded by 15% in Sector A',
            time: new Date(Date.now() - 15 * 60 * 1000),
            icon: 'fas fa-chart-line',
            color: 'green',
            read: false
          },
          {
            id: 3,
            type: 'info',
            title: 'Safety Training Completed',
            message: '25 personnel completed advanced safety certification',
            time: new Date(Date.now() - 60 * 60 * 1000),
            icon: 'fas fa-graduation-cap',
            color: 'blue',
            read: true
          },
          {
            id: 4,
            type: 'warning',
            title: 'Weather Alert',
            message: 'High winds predicted for tomorrow - review operations',
            time: new Date(Date.now() - 2 * 60 * 60 * 1000),
            icon: 'fas fa-cloud-rain',
            color: 'yellow',
            read: true
          }
        ];

        setNotifications(newNotifications);

        // Set real-time stats
        setRealTimeStats({
          activeOperations: Math.floor(Math.random() * 10) + 5,
          currentProduction: Math.floor(Math.random() * 100) + 500,
          efficiency: (Math.random() * 20 + 80).toFixed(1),
          alerts: equipmentData.filter(eq => eq.status !== 'operational').length
        });

      } catch (error) {
        console.error('Error fetching header data:', error);
      }
    };

    fetchHeaderData();
    const interval = setInterval(fetchHeaderData, 30000); // Update every 30 seconds

    return () => clearInterval(interval);
  }, []);

  // Search functionality
  useEffect(() => {
    if (searchQuery.length > 2) {
      const mockResults = [
        { type: 'equipment', title: 'Drill Rig #3', subtitle: 'Equipment - Maintenance Due', icon: 'fas fa-drill' },
        { type: 'operation', title: 'Blast Operation A-7', subtitle: 'Completed 2 hours ago', icon: 'fas fa-bomb' },
        { type: 'report', title: 'Monthly Safety Report', subtitle: 'Generated yesterday', icon: 'fas fa-file-alt' },
        { type: 'user', title: 'John Martinez', subtitle: 'Safety Officer', icon: 'fas fa-user' }
      ].filter(item => 
        item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.subtitle.toLowerCase().includes(searchQuery.toLowerCase())
      );
      
      setSearchResults(mockResults);
    } else {
      setSearchResults([]);
    }
  }, [searchQuery]);

  const unreadCount = notifications.filter(n => !n.read).length;

  const getTimeAgo = (date) => {
    const now = new Date();
    const diff = now - date;
    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(diff / (1000 * 60 * 60));
    
    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return date.toLocaleDateString();
  };

  return (
    <motion.header 
      className={`${darkMode ? 'bg-gray-900/95' : 'bg-white/95'} backdrop-blur-lg border-b ${
        darkMode ? 'border-gray-800' : 'border-gray-200'
      } px-6 py-4 shadow-lg relative z-40`}
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className="flex items-center justify-between">
        {/* Left Section */}
        <div className="flex items-center space-x-4">
          <motion.button
            onClick={onSidebarToggle}
            className={`p-2 rounded-lg hover:bg-opacity-10 hover:bg-gray-500 transition-colors ${
              darkMode ? 'text-gray-300 hover:text-white' : 'text-gray-700 hover:text-gray-900'
            }`}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <motion.i 
              className="fas fa-bars text-xl"
              animate={{ rotate: sidebarOpen ? 90 : 0 }}
              transition={{ duration: 0.2 }}
            />
          </motion.button>
          
          <div>
            <motion.h2 
              className={`text-xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
            >
              Surface Blasting Dashboard
            </motion.h2>
            <motion.p 
              className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
            >
              Real-time operations monitoring • {new Date().toLocaleDateString()}
            </motion.p>
          </div>
        </div>

        {/* Center Section - Real-time Stats */}
        <motion.div 
          className="hidden lg:flex items-center space-x-6"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3 }}
        >
          <div className="flex items-center space-x-4 text-sm">
            <motion.div 
              className="flex items-center space-x-2"
              whileHover={{ scale: 1.05 }}
            >
              <motion.div 
                className="w-2 h-2 bg-green-500 rounded-full"
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
              />
              <span className={darkMode ? 'text-gray-300' : 'text-gray-700'}>
                System Online
              </span>
            </motion.div>
            
            <div className={`h-4 w-px ${darkMode ? 'bg-gray-700' : 'bg-gray-300'}`} />
            
            <div className="flex items-center space-x-2">
              <i className="fas fa-play-circle text-blue-500"></i>
              <span className={`${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                Active: {realTimeStats.activeOperations || 0}
              </span>
            </div>
            
            <div className="flex items-center space-x-2">
              <i className="fas fa-chart-bar text-green-500"></i>
              <span className={`${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                Production: {realTimeStats.currentProduction || 0} tons
              </span>
            </div>

            <div className="flex items-center space-x-2">
              <i className="fas fa-tachometer-alt text-purple-500"></i>
              <span className={`${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                Efficiency: {realTimeStats.efficiency || 0}%
              </span>
            </div>
          </div>
        </motion.div>

        {/* Right Section */}
        <div className="flex items-center space-x-4">
          {/* Search */}
          <div className="relative" ref={searchRef}>
            <motion.button
              onClick={() => setShowSearch(!showSearch)}
              className={`p-2 rounded-lg hover:bg-opacity-10 hover:bg-gray-500 transition-colors ${
                darkMode ? 'text-gray-300 hover:text-white' : 'text-gray-700 hover:text-gray-900'
              }`}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <i className="fas fa-search text-xl"></i>
            </motion.button>

            <AnimatePresence>
              {showSearch && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95, y: -10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: -10 }}
                  className={`absolute right-0 top-full mt-2 w-96 ${
                    darkMode ? 'bg-gray-800' : 'bg-white'
                  } rounded-xl shadow-2xl border ${
                    darkMode ? 'border-gray-700' : 'border-gray-200'
                  } overflow-hidden`}
                >
                  <div className="p-4 border-b border-gray-200 dark:border-gray-700">
                    <div className="relative">
                      <i className="fas fa-search absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"></i>
                      <input
                        type="text"
                        placeholder="Search operations, equipment, reports..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className={`w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                          darkMode 
                            ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' 
                            : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
                        }`}
                        autoFocus
                      />
                    </div>
                  </div>

                  {searchResults.length > 0 && (
                    <div className="max-h-64 overflow-y-auto">
                      {searchResults.map((result, index) => (
                        <motion.div
                          key={index}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: index * 0.05 }}
                          className={`p-3 hover:bg-opacity-50 hover:bg-gray-100 cursor-pointer border-b last:border-b-0 ${
                            darkMode ? 'border-gray-700 hover:bg-gray-700' : 'border-gray-100 hover:bg-gray-50'
                          }`}
                        >
                          <div className="flex items-center space-x-3">
                            <div className={`w-8 h-8 rounded-lg bg-blue-100 dark:bg-blue-900 flex items-center justify-center`}>
                              <i className={`${result.icon} text-blue-600 dark:text-blue-400`}></i>
                            </div>
                            <div>
                              <div className={`font-medium ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                                {result.title}
                              </div>
                              <div className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                                {result.subtitle}
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  )}

                  {searchQuery.length > 2 && searchResults.length === 0 && (
                    <div className="p-4 text-center">
                      <i className="fas fa-search text-3xl text-gray-400 mb-2"></i>
                      <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                        No results found for "{searchQuery}"
                      </p>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Notifications */}
          <div className="relative" ref={notificationRef}>
            <motion.button
              onClick={() => setShowNotifications(!showNotifications)}
              className={`p-2 rounded-lg hover:bg-opacity-10 hover:bg-gray-500 transition-colors relative ${
                darkMode ? 'text-gray-300 hover:text-white' : 'text-gray-700 hover:text-gray-900'
              }`}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <i className="fas fa-bell text-xl"></i>
              {unreadCount > 0 && (
                <motion.span 
                  className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center font-bold"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 500, damping: 30 }}
                >
                  {unreadCount}
                </motion.span>
              )}
            </motion.button>

            <AnimatePresence>
              {showNotifications && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95, y: -10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: -10 }}
                  className={`absolute right-0 top-full mt-2 w-80 ${
                    darkMode ? 'bg-gray-800' : 'bg-white'
                  } rounded-xl shadow-2xl border ${
                    darkMode ? 'border-gray-700' : 'border-gray-200'
                  } overflow-hidden`}
                >
                  <div className="p-4 border-b border-gray-200 dark:border-gray-700">
                    <div className="flex items-center justify-between">
                      <h3 className={`font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                        Notifications
                      </h3>
                      {unreadCount > 0 && (
                        <button className="text-blue-500 text-sm hover:text-blue-600">
                          Mark all read
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="max-h-96 overflow-y-auto">
                    {notifications.map((notification, index) => (
                      <motion.div
                        key={notification.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.05 }}
                        className={`p-4 border-b last:border-b-0 cursor-pointer hover:bg-opacity-50 ${
                          darkMode ? 'border-gray-700 hover:bg-gray-700' : 'border-gray-100 hover:bg-gray-50'
                        } ${!notification.read ? 'bg-blue-50 dark:bg-blue-900/20' : ''}`}
                      >
                        <div className="flex items-start space-x-3">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white bg-${notification.color}-500`}>
                            <i className={`${notification.icon} text-sm`}></i>
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className={`font-medium text-sm ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                              {notification.title}
                            </div>
                            <div className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'} mt-1`}>
                              {notification.message}
                            </div>
                            <div className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-500'} mt-2`}>
                              {getTimeAgo(notification.time)}
                            </div>
                          </div>
                          {!notification.read && (
                            <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                          )}
                        </div>
                      </motion.div>
                    ))}
                  </div>

                  <div className="p-3 border-t border-gray-200 dark:border-gray-700">
                    <button className={`w-full text-center text-sm ${
                      darkMode ? 'text-gray-400 hover:text-white' : 'text-gray-600 hover:text-gray-900'
                    } transition-colors`}>
                      View all notifications
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          
          {/* Theme Toggle */}
          <motion.button
            onClick={onThemeToggle}
            className={`p-2 rounded-lg hover:bg-opacity-10 hover:bg-gray-500 transition-colors ${
              darkMode ? 'text-gray-300 hover:text-white' : 'text-gray-700 hover:text-gray-900'
            }`}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <motion.i 
              className={`fas ${darkMode ? 'fa-sun' : 'fa-moon'} text-xl`}
              animate={{ rotate: darkMode ? 0 : 180 }}
              transition={{ duration: 0.3 }}
            />
          </motion.button>

          {/* User Menu */}
          <div className="relative" ref={userMenuRef}>
            <motion.button
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="flex items-center space-x-3 hover:bg-opacity-10 hover:bg-gray-500 rounded-lg p-2 transition-colors"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <motion.div 
                className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center"
                whileHover={{ rotate: 5 }}
              >
                <i className="fas fa-user text-white text-sm"></i>
              </motion.div>
              <div className={`text-sm ${darkMode ? 'text-gray-300' : 'text-gray-700'} hidden md:block`}>
                <div className="font-medium">{userProfile?.name || 'John Doe'}</div>
              </div>
              <i className={`fas fa-chevron-down text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'} hidden md:block`}></i>
            </motion.button>

            <AnimatePresence>
              {showUserMenu && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95, y: -10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: -10 }}
                  className={`absolute right-0 top-full mt-2 w-48 ${
                    darkMode ? 'bg-gray-800' : 'bg-white'
                  } rounded-xl shadow-2xl border ${
                    darkMode ? 'border-gray-700' : 'border-gray-200'
                  } overflow-hidden`}
                >
                  <div className="p-3 border-b border-gray-200 dark:border-gray-700">
                    <div className={`font-medium ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                      {userProfile?.name || 'John Doe'}
                    </div>
                    <div className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                      {userProfile?.role || 'Operations Manager'}
                    </div>
                  </div>

                  <div className="py-2">
                    {[
                      { icon: 'fas fa-user', label: 'Profile Settings' },
                      { icon: 'fas fa-cog', label: 'Preferences' },
                      { icon: 'fas fa-bell', label: 'Notifications' },
                      { icon: 'fas fa-question-circle', label: 'Help & Support' },
                      { icon: 'fas fa-sign-out-alt', label: 'Sign Out', color: 'text-red-500' }
                    ].map((item, index) => (
                      <motion.button
                        key={index}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.05 }}
                        className={`w-full flex items-center space-x-3 px-4 py-2 text-left hover:bg-opacity-50 transition-colors ${
                          darkMode ? 'hover:bg-gray-700 text-gray-300' : 'hover:bg-gray-100 text-gray-700'
                        } ${item.color || ''}`}
                        onClick={() => {
                          if (item.label === 'Profile Settings' && onUserProfileClick) {
                            onUserProfileClick();
                          }
                          setShowUserMenu(false);
                        }}
                      >
                        <i className={`${item.icon} w-4`}></i>
                        <span className="text-sm">{item.label}</span>
                      </motion.button>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </motion.header>
  );
};
