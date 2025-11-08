import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { localDataService } from '../services/localDataService';

// Super Advanced Header with Enhanced UI/UX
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
  const [realTimeStats, setRealTimeStats] = useState({
    activeBlasts: 12,
    totalProduction: 2840,
    efficiency: 94.2,
    alerts: 3
  });
  const [currentTime, setCurrentTime] = useState(new Date());
  
  const notificationRef = useRef(null);
  const userMenuRef = useRef(null);
  const searchRef = useRef(null);

  // Update time every second
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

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

  // Initialize notifications
  useEffect(() => {
    setNotifications([
      {
        id: 1,
        type: 'success',
        title: 'Blast Operation Complete',
        message: 'Sector B-12 blast operation completed successfully',
        time: new Date(Date.now() - 300000),
        read: false,
        icon: 'fas fa-check-circle',
        color: 'green'
      },
      {
        id: 2,
        type: 'warning',
        title: 'Equipment Maintenance',
        message: 'Drill rig DR-001 requires scheduled maintenance',
        time: new Date(Date.now() - 600000),
        read: false,
        icon: 'fas fa-wrench',
        color: 'yellow'
      },
      {
        id: 3,
        type: 'info',
        title: 'Weather Alert',
        message: 'High winds expected, consider delaying operations',
        time: new Date(Date.now() - 900000),
        read: true,
        icon: 'fas fa-cloud',
        color: 'blue'
      }
    ]);
  }, []);

  const handleSearch = (query) => {
    setSearchQuery(query);
    if (query.length > 2) {
      // Mock search results
      setSearchResults([
        { id: 1, type: 'Blast', title: `Blast Operation ${query}`, description: 'Active blast operation' },
        { id: 2, type: 'Equipment', title: `Equipment ${query}`, description: 'Equipment status' },
        { id: 3, type: 'Report', title: `Report ${query}`, description: 'Generated report' }
      ]);
    } else {
      setSearchResults([]);
    }
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <motion.header 
      className={`${darkMode ? 'bg-gradient-to-r from-gray-900 via-gray-800 to-gray-900' : 'bg-gradient-to-r from-white via-blue-50 to-white'} 
        backdrop-blur-xl border-b ${darkMode ? 'border-gray-700/50' : 'border-blue-200/50'} 
        px-6 py-4 shadow-2xl relative z-50 overflow-hidden`}
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden">
        <motion.div
          className={`absolute -top-40 -right-40 w-80 h-80 ${darkMode ? 'bg-blue-600/10' : 'bg-blue-400/5'} rounded-full blur-3xl`}
          animate={{ rotate: 360, scale: [1, 1.1, 1] }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
        />
        <motion.div
          className={`absolute -bottom-40 -left-40 w-80 h-80 ${darkMode ? 'bg-purple-600/10' : 'bg-purple-400/5'} rounded-full blur-3xl`}
          animate={{ rotate: -360, scale: [1, 0.9, 1] }}
          transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
        />
      </div>

      <div className="relative flex items-center justify-between">
        {/* Left Section - Enhanced */}
        <div className="flex items-center space-x-6">
          {/* Sidebar Toggle */}
          <motion.button
            onClick={onSidebarToggle}
            className={`relative p-3 rounded-xl ${darkMode ? 'bg-gray-800/50 hover:bg-gray-700/50' : 'bg-white/50 hover:bg-white/80'} 
              backdrop-blur-sm border ${darkMode ? 'border-gray-700/50' : 'border-white/50'} 
              shadow-lg transition-all duration-300 group`}
            whileHover={{ scale: 1.05, rotate: 5 }}
            whileTap={{ scale: 0.95 }}
          >
            <motion.i 
              className={`fas fa-bars text-xl ${darkMode ? 'text-blue-400' : 'text-blue-600'}`}
              animate={{ rotate: sidebarOpen ? 180 : 0 }}
              transition={{ duration: 0.3 }}
            />
            <div className={`absolute inset-0 rounded-xl ${darkMode ? 'bg-blue-400/20' : 'bg-blue-600/20'} 
              opacity-0 group-hover:opacity-100 transition-opacity duration-300`} />
          </motion.button>
          
          {/* Title Section */}
          <div className="flex items-center space-x-4">
            <motion.div
              className={`p-3 rounded-xl ${darkMode ? 'bg-gradient-to-br from-blue-600 to-purple-600' : 'bg-gradient-to-br from-blue-500 to-purple-500'} 
                shadow-lg`}
              whileHover={{ scale: 1.05, rotate: 5 }}
              transition={{ duration: 0.3 }}
            >
              <i className="fas fa-bomb text-white text-xl" />
            </motion.div>
            
            <div>
              <motion.h1 
                className={`text-2xl font-bold bg-gradient-to-r ${darkMode ? 'from-white to-gray-300' : 'from-gray-900 to-gray-600'} 
                  bg-clip-text text-transparent`}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 }}
              >
                Surface Blasting Control
              </motion.h1>
              <motion.p 
                className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'} flex items-center space-x-2`}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 }}
              >
                <i className="fas fa-circle text-green-500 animate-pulse text-xs" />
                <span>Live Operations • {currentTime.toLocaleTimeString()}</span>
              </motion.p>
            </div>
          </div>

          {/* Real-time Stats Bar */}
          <motion.div 
            className={`hidden lg:flex items-center space-x-6 px-6 py-3 rounded-xl ${darkMode ? 'bg-gray-800/50' : 'bg-white/50'} 
              backdrop-blur-sm border ${darkMode ? 'border-gray-700/50' : 'border-white/50'} shadow-lg`}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3 }}
          >
            <div className="flex items-center space-x-2">
              <div className="p-2 rounded-lg bg-green-500/20">
                <i className="fas fa-rocket text-green-500 text-sm" />
              </div>
              <div>
                <p className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Active Blasts</p>
                <p className={`font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>{realTimeStats.activeBlasts}</p>
              </div>
            </div>
            
            <div className={`w-px h-8 ${darkMode ? 'bg-gray-700' : 'bg-gray-300'}`} />
            
            <div className="flex items-center space-x-2">
              <div className="p-2 rounded-lg bg-blue-500/20">
                <i className="fas fa-cube text-blue-500 text-sm" />
              </div>
              <div>
                <p className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Production</p>
                <p className={`font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>{realTimeStats.totalProduction}t</p>
              </div>
            </div>
            
            <div className={`w-px h-8 ${darkMode ? 'bg-gray-700' : 'bg-gray-300'}`} />
            
            <div className="flex items-center space-x-2">
              <div className="p-2 rounded-lg bg-purple-500/20">
                <i className="fas fa-chart-line text-purple-500 text-sm" />
              </div>
              <div>
                <p className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Efficiency</p>
                <p className={`font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>{realTimeStats.efficiency}%</p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Right Section - Enhanced */}
        <div className="flex items-center space-x-4">
          {/* Enhanced Search */}
          <div className="relative" ref={searchRef}>
            <motion.button
              onClick={() => setShowSearch(!showSearch)}
              className={`p-3 rounded-xl ${darkMode ? 'bg-gray-800/50 hover:bg-gray-700/50' : 'bg-white/50 hover:bg-white/80'} 
                backdrop-blur-sm border ${darkMode ? 'border-gray-700/50' : 'border-white/50'} 
                shadow-lg transition-all duration-300 group`}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <i className={`fas fa-search ${darkMode ? 'text-gray-300' : 'text-gray-600'} group-hover:text-blue-500 transition-colors`} />
            </motion.button>
            
            <AnimatePresence>
              {showSearch && (
                <motion.div
                  className={`absolute right-0 top-full mt-2 w-80 ${darkMode ? 'bg-gray-800' : 'bg-white'} 
                    rounded-xl shadow-2xl border ${darkMode ? 'border-gray-700' : 'border-gray-200'} 
                    backdrop-blur-xl overflow-hidden z-50`}
                  initial={{ opacity: 0, y: -10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -10, scale: 0.95 }}
                  transition={{ duration: 0.2 }}
                >
                  <div className="p-4">
                    <div className="relative">
                      <input
                        type="text"
                        placeholder="Search operations, equipment, reports..."
                        className={`w-full pl-10 pr-4 py-3 rounded-lg ${darkMode ? 'bg-gray-700 text-white' : 'bg-gray-50 text-gray-900'} 
                          border-0 focus:ring-2 focus:ring-blue-500 focus:outline-none`}
                        value={searchQuery}
                        onChange={(e) => handleSearch(e.target.value)}
                        autoFocus
                      />
                      <i className={`fas fa-search absolute left-3 top-1/2 transform -translate-y-1/2 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`} />
                    </div>
                    
                    {searchResults.length > 0 && (
                      <div className="mt-4 space-y-2">
                        {searchResults.map(result => (
                          <motion.div
                            key={result.id}
                            className={`p-3 rounded-lg ${darkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-50'} 
                              cursor-pointer transition-colors`}
                            whileHover={{ x: 5 }}
                          >
                            <p className={`font-medium ${darkMode ? 'text-white' : 'text-gray-900'}`}>{result.title}</p>
                            <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{result.description}</p>
                          </motion.div>
                        ))}
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Enhanced Notifications */}
          <div className="relative" ref={notificationRef}>
            <motion.button
              onClick={() => setShowNotifications(!showNotifications)}
              className={`relative p-3 rounded-xl ${darkMode ? 'bg-gray-800/50 hover:bg-gray-700/50' : 'bg-white/50 hover:bg-white/80'} 
                backdrop-blur-sm border ${darkMode ? 'border-gray-700/50' : 'border-white/50'} 
                shadow-lg transition-all duration-300 group`}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <i className={`fas fa-bell ${darkMode ? 'text-gray-300' : 'text-gray-600'} group-hover:text-blue-500 transition-colors`} />
              {unreadCount > 0 && (
                <motion.span
                  className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 500 }}
                >
                  {unreadCount}
                </motion.span>
              )}
            </motion.button>
            
            <AnimatePresence>
              {showNotifications && (
                <motion.div
                  className={`absolute right-0 top-full mt-2 w-96 ${darkMode ? 'bg-gray-800' : 'bg-white'} 
                    rounded-xl shadow-2xl border ${darkMode ? 'border-gray-700' : 'border-gray-200'} 
                    backdrop-blur-xl overflow-hidden z-50`}
                  initial={{ opacity: 0, y: -10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -10, scale: 0.95 }}
                  transition={{ duration: 0.2 }}
                >
                  <div className="p-4 border-b border-gray-700">
                    <h3 className={`font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}`}>Notifications</h3>
                  </div>
                  
                  <div className="max-h-80 overflow-y-auto">
                    {notifications.map(notification => (
                      <motion.div
                        key={notification.id}
                        className={`p-4 border-b ${darkMode ? 'border-gray-700 hover:bg-gray-700/50' : 'border-gray-100 hover:bg-gray-50'} 
                          transition-colors cursor-pointer`}
                        whileHover={{ x: 5 }}
                      >
                        <div className="flex items-start space-x-3">
                          <div className={`p-2 rounded-lg bg-${notification.color}-500/20 flex-shrink-0`}>
                            <i className={`${notification.icon} text-${notification.color}-500 text-sm`} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className={`font-medium ${darkMode ? 'text-white' : 'text-gray-900'} ${!notification.read ? 'font-bold' : ''}`}>
                              {notification.title}
                            </p>
                            <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'} mt-1`}>
                              {notification.message}
                            </p>
                            <p className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-400'} mt-2`}>
                              {notification.time.toLocaleTimeString()}
                            </p>
                          </div>
                          {!notification.read && (
                            <div className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0 mt-2" />
                          )}
                        </div>
                      </motion.div>
                    ))}
                  </div>
                  
                  <div className="p-4 border-t border-gray-700">
                    <button className={`w-full py-2 px-4 rounded-lg ${darkMode ? 'bg-blue-600 hover:bg-blue-700' : 'bg-blue-500 hover:bg-blue-600'} 
                      text-white transition-colors font-medium`}>
                      View All Notifications
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Theme Toggle */}
          <motion.button
            onClick={onThemeToggle}
            className={`p-3 rounded-xl ${darkMode ? 'bg-gray-800/50 hover:bg-gray-700/50' : 'bg-white/50 hover:bg-white/80'} 
              backdrop-blur-sm border ${darkMode ? 'border-gray-700/50' : 'border-white/50'} 
              shadow-lg transition-all duration-300 group`}
            whileHover={{ scale: 1.05, rotate: 180 }}
            whileTap={{ scale: 0.95 }}
          >
            <motion.i 
              className={`fas ${darkMode ? 'fa-sun text-yellow-400' : 'fa-moon text-purple-600'} 
                group-hover:text-blue-500 transition-colors`}
              animate={{ rotate: darkMode ? 0 : 180 }}
              transition={{ duration: 0.3 }}
            />
          </motion.button>

          {/* Enhanced User Profile */}
          <div className="relative" ref={userMenuRef}>
            <motion.button
              onClick={() => setShowUserMenu(!showUserMenu)}
              className={`flex items-center space-x-3 p-2 rounded-xl ${darkMode ? 'bg-gray-800/50 hover:bg-gray-700/50' : 'bg-white/50 hover:bg-white/80'} 
                backdrop-blur-sm border ${darkMode ? 'border-gray-700/50' : 'border-white/50'} 
                shadow-lg transition-all duration-300 group`}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <div className="relative">
                <motion.div
                  className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg"
                  whileHover={{ scale: 1.1 }}
                >
                  <span className="text-white font-bold text-sm">
                    {userProfile?.name?.split(' ').map(n => n[0]).join('') || 'JM'}
                  </span>
                </motion.div>
                <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 border-2 border-white rounded-full" />
              </div>
              
              <div className="hidden lg:block text-left">
                <p className={`font-medium ${darkMode ? 'text-white' : 'text-gray-900'} text-sm`}>
                  {userProfile?.name || 'John Martinez'}
                </p>
                <p className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                  {userProfile?.role || 'Operations Manager'}
                </p>
              </div>
              
              <motion.i 
                className={`fas fa-chevron-down text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'} 
                  group-hover:text-blue-500 transition-colors`}
                animate={{ rotate: showUserMenu ? 180 : 0 }}
                transition={{ duration: 0.2 }}
              />
            </motion.button>
            
            <AnimatePresence>
              {showUserMenu && (
                <motion.div
                  className={`absolute right-0 top-full mt-2 w-64 ${darkMode ? 'bg-gray-800' : 'bg-white'} 
                    rounded-xl shadow-2xl border ${darkMode ? 'border-gray-700' : 'border-gray-200'} 
                    backdrop-blur-xl overflow-hidden z-50`}
                  initial={{ opacity: 0, y: -10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -10, scale: 0.95 }}
                  transition={{ duration: 0.2 }}
                >
                  <div className="p-4 border-b border-gray-700">
                    <div className="flex items-center space-x-3">
                      <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center">
                        <span className="text-white font-bold">
                          {userProfile?.name?.split(' ').map(n => n[0]).join('') || 'JM'}
                        </span>
                      </div>
                      <div>
                        <p className={`font-medium ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                          {userProfile?.name || 'John Martinez'}
                        </p>
                        <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                          {userProfile?.role || 'Operations Manager'}
                        </p>
                        <div className="flex items-center space-x-1 mt-1">
                          <div className="w-2 h-2 bg-green-500 rounded-full" />
                          <span className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Online</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="py-2">
                    {[
                      { icon: 'fas fa-user', label: 'Profile Settings', action: onUserProfileClick },
                      { icon: 'fas fa-cog', label: 'Preferences', action: () => {} },
                      { icon: 'fas fa-chart-bar', label: 'Analytics', action: () => {} },
                      { icon: 'fas fa-shield-alt', label: 'Security', action: () => {} },
                      { icon: 'fas fa-question-circle', label: 'Help & Support', action: () => {} },
                    ].map((item, index) => (
                      <motion.button
                        key={index}
                        onClick={item.action}
                        className={`w-full flex items-center space-x-3 px-4 py-3 ${darkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-50'} 
                          transition-colors text-left`}
                        whileHover={{ x: 5 }}
                      >
                        <i className={`${item.icon} ${darkMode ? 'text-gray-400' : 'text-gray-500'} w-4`} />
                        <span className={`${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>{item.label}</span>
                      </motion.button>
                    ))}
                  </div>
                  
                  <div className="p-4 border-t border-gray-700">
                    <button className={`w-full flex items-center justify-center space-x-2 py-2 px-4 rounded-lg 
                      ${darkMode ? 'bg-red-600 hover:bg-red-700' : 'bg-red-500 hover:bg-red-600'} 
                      text-white transition-colors font-medium`}>
                      <i className="fas fa-sign-out-alt" />
                      <span>Sign Out</span>
                    </button>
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
