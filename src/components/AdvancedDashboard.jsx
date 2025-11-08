import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AdvancedHeader } from './AdvancedHeader.jsx';
import { AdvancedSidebar } from './AdvancedSidebar.jsx';
import { AdvancedKPI } from './AdvancedKPI.jsx';
import { AdvancedCharts } from './AdvancedCharts.jsx';
import { localDataService } from '../services/localDataService';


export const AdvancedDashboard = () => {
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem('darkMode');
    return saved ? JSON.parse(saved) : true;
  });
  
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [currentView, setCurrentView] = useState('overview');
  const [userProfile, setUserProfile] = useState({
    name: 'John Martinez',
    role: 'Operations Manager',
    avatar: null,
    email: 'john.martinez@blasting.com'
  });
  
  const [dashboardData, setDashboardData] = useState({});
  const [loading, setLoading] = useState(true);
  const [connectionStatus, setConnectionStatus] = useState('connecting');

  // Initialize dark mode
  useEffect(() => {
    localStorage.setItem('darkMode', JSON.stringify(darkMode));
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  // Initialize local data service connection and fetch data
  useEffect(() => {
    const initializeDashboard = async () => {
      try {
        setConnectionStatus('connecting');
        
        // Initialize local data service
        await localDataService.initialize();
        setConnectionStatus('connected');

        // Fetch initial dashboard data
        const [
          equipmentData,
          productionData,
          safetyData,
          operationsData
        ] = await Promise.all([
          localDataService.getEquipmentStatus(),
          localDataService.getProductionData(),
          localDataService.getSafetyData(),
          localDataService.getOperationsData()
        ]);

        setDashboardData({
          equipment: equipmentData,
          production: productionData,
          safety: safetyData,
          operations: operationsData,
          lastUpdated: new Date()
        });

        setLoading(false);

        // Set up real-time subscriptions
        const unsubscribeEquipment = localDataService.subscribeToEquipmentUpdates((data) => {
          setDashboardData(prev => ({
            ...prev,
            equipment: data,
            lastUpdated: new Date()
          }));
        });

        const unsubscribeProduction = localDataService.subscribeToProductionUpdates((data) => {
          setDashboardData(prev => ({
            ...prev,
            production: data,
            lastUpdated: new Date()
          }));
        });

        return () => {
          unsubscribeEquipment?.();
          unsubscribeProduction?.();
        };

      } catch (error) {
        console.error('Dashboard initialization error:', error);
        setConnectionStatus('error');
        setLoading(false);
      }
    };

    initializeDashboard();
  }, []);

  // Handle keyboard shortcuts
  useEffect(() => {
    const handleKeyPress = (e) => {
      if (e.ctrlKey || e.metaKey) {
        switch (e.key) {
          case 'b':
            e.preventDefault();
            setSidebarOpen(!sidebarOpen);
            break;
          case 'd':
            e.preventDefault();
            setDarkMode(!darkMode);
            break;
          case 'k':
            e.preventDefault();
            // Focus search (implement in header)
            break;
          default:
            break;
        }
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [sidebarOpen, darkMode]);

  const handleThemeToggle = () => {
    setDarkMode(!darkMode);
  };

  const handleSidebarToggle = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const handleViewChange = (view) => {
    setCurrentView(view);
  };

  const handleUserProfileClick = () => {
    // Implement user profile modal/page
    console.log('User profile clicked');
  };

  // Loading screen
  if (loading) {
    return (
      <div className={`min-h-screen ${darkMode ? 'bg-gray-900' : 'bg-gray-50'} flex items-center justify-center`}>
        <motion.div 
          className="text-center"
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
        >
          <motion.div 
            className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full mx-auto mb-4"
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          />
          <h2 className={`text-xl font-semibold ${darkMode ? 'text-white' : 'text-gray-900'} mb-2`}>
            Initializing Dashboard
          </h2>
          <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
            Connecting to local data and loading real-time information...
          </p>
          <div className="mt-4 flex items-center justify-center space-x-2">
            <div className={`w-2 h-2 rounded-full ${
              connectionStatus === 'connected' ? 'bg-green-500' : 
              connectionStatus === 'error' ? 'bg-red-500' : 'bg-yellow-500'
            }`} />
            <span className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
              {connectionStatus === 'connected' ? 'Connected' :
               connectionStatus === 'error' ? 'Connection Error' : 'Connecting...'}
            </span>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen ${darkMode ? 'bg-gray-900' : 'bg-gray-50'} transition-colors duration-300`}>
      {/* Header */}
      <AdvancedHeader
        darkMode={darkMode}
        onThemeToggle={handleThemeToggle}
        sidebarOpen={sidebarOpen}
        onSidebarToggle={handleSidebarToggle}
        userProfile={userProfile}
        onUserProfileClick={handleUserProfileClick}
      />

      <div className="flex h-[calc(100vh-80px)]">
        {/* Sidebar */}
        <AdvancedSidebar
          darkMode={darkMode}
          isOpen={sidebarOpen}
          currentView={currentView}
          onViewChange={handleViewChange}
          dashboardData={dashboardData}
        />

        {/* Main Content */}
        <motion.main 
          className={`flex-1 overflow-hidden transition-all duration-300 ${
            sidebarOpen ? 'ml-0' : 'ml-0'
          }`}
          layout
        >
          <div className="h-full overflow-y-auto">
            <div className="p-6 space-y-6">
              {/* Connection Status Banner */}
              <AnimatePresence>
                {connectionStatus === 'error' && (
                  <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    className="bg-red-500/10 border border-red-500/20 rounded-lg p-4 flex items-center space-x-3"
                  >
                    <i className="fas fa-exclamation-triangle text-red-500"></i>
                    <div>
                      <p className={`font-medium ${darkMode ? 'text-red-400' : 'text-red-600'}`}>
                        Connection Error
                      </p>
                      <p className={`text-sm ${darkMode ? 'text-red-300' : 'text-red-500'}`}>
                        Unable to connect to data source. Some features may be limited.
                      </p>
                    </div>
                    <button 
                      onClick={() => window.location.reload()}
                      className="ml-auto px-3 py-1 bg-red-500 text-white rounded text-sm hover:bg-red-600 transition-colors"
                    >
                      Retry
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* View Content */}
              <AnimatePresence mode="wait">
                {currentView === 'overview' && (
                  <motion.div
                    key="overview"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.3 }}
                    className="space-y-6"
                  >
                    {/* KPI Grid */}
                    <AdvancedKPI 
                      darkMode={darkMode}
                      data={dashboardData}
                    />
                    
                    {/* Charts Section */}
                    <AdvancedCharts 
                      darkMode={darkMode}
                      data={dashboardData}
                    />
                  </motion.div>
                )}

                {currentView === 'production' && (
                  <motion.div
                    key="production"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.3 }}
                    className="space-y-6"
                  >
                    <motion.div 
                      className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-xl p-6 shadow-lg`}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                    >
                      <h2 className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'} mb-4`}>
                        Production Analytics
                      </h2>
                      <p className={`${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                        Detailed production metrics and performance analysis
                      </p>
                    </motion.div>
                    
                    <AdvancedCharts 
                      darkMode={darkMode}
                      data={dashboardData}
                      focusMode="production"
                    />
                  </motion.div>
                )}

                {currentView === 'safety' && (
                  <motion.div
                    key="safety"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.3 }}
                    className="space-y-6"
                  >
                    <motion.div 
                      className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-xl p-6 shadow-lg`}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                    >
                      <h2 className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'} mb-4`}>
                        Safety Management
                      </h2>
                      <p className={`${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                        Safety metrics, incident tracking, and compliance monitoring
                      </p>
                    </motion.div>
                    
                    <AdvancedCharts 
                      darkMode={darkMode}
                      data={dashboardData}
                      focusMode="safety"
                    />
                  </motion.div>
                )}

                {currentView === 'equipment' && (
                  <motion.div
                    key="equipment"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.3 }}
                    className="space-y-6"
                  >
                    <motion.div 
                      className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-xl p-6 shadow-lg`}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                    >
                      <h2 className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'} mb-4`}>
                        Equipment Management
                      </h2>
                      <p className={`${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                        Real-time equipment status, maintenance schedules, and performance metrics
                      </p>
                    </motion.div>
                    
                    <AdvancedCharts 
                      darkMode={darkMode}
                      data={dashboardData}
                      focusMode="equipment"
                    />
                  </motion.div>
                )}

                {currentView === 'analytics' && (
                  <motion.div
                    key="analytics"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.3 }}
                    className="space-y-6"
                  >
                    <motion.div 
                      className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-xl p-6 shadow-lg`}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                    >
                      <h2 className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'} mb-4`}>
                        Advanced Analytics
                      </h2>
                      <p className={`${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                        Comprehensive data analysis and performance insights
                      </p>
                    </motion.div>
                    
                    <AdvancedCharts 
                      darkMode={darkMode}
                      data={dashboardData}
                      focusMode="analytics"
                    />
                  </motion.div>
                )}

                {currentView === 'operations' && (
                  <motion.div
                    key="operations"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.3 }}
                    className="space-y-6"
                  >
                    <motion.div 
                      className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-xl p-6 shadow-lg`}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                    >
                      <h2 className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'} mb-4`}>
                        Operations Management
                      </h2>
                      <p className={`${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                        Real-time operations monitoring and control
                      </p>
                    </motion.div>
                    
                    <AdvancedCharts 
                      darkMode={darkMode}
                      data={dashboardData}
                      focusMode="operations"
                    />
                  </motion.div>
                )}

                {currentView === 'settings' && (
                  <motion.div
                    key="settings"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.3 }}
                    className="space-y-6"
                  >
                    <motion.div 
                      className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-xl p-6 shadow-lg`}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                    >
                      <h2 className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'} mb-4`}>
                        System Settings
                      </h2>
                      <p className={`${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                        Configure system preferences and user settings
                      </p>
                    </motion.div>
                    
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      {[
                        { title: 'User Preferences', icon: 'fas fa-user-cog', color: 'blue' },
                        { title: 'System Configuration', icon: 'fas fa-cogs', color: 'purple' },
                        { title: 'Data Management', icon: 'fas fa-database', color: 'green' },
                        { title: 'Security Settings', icon: 'fas fa-shield-alt', color: 'red' }
                      ].map((setting, index) => (
                        <motion.div
                          key={index}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: index * 0.1 }}
                          className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-xl p-6 shadow-lg hover:shadow-xl transition-all cursor-pointer`}
                          whileHover={{ scale: 1.02, y: -2 }}
                        >
                          <div className="flex items-center space-x-4">
                            <div className={`w-12 h-12 bg-${setting.color}-100 dark:bg-${setting.color}-900 rounded-lg flex items-center justify-center`}>
                              <i className={`${setting.icon} text-${setting.color}-600 dark:text-${setting.color}-400 text-xl`}></i>
                            </div>
                            <div>
                              <h3 className={`font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                                {setting.title}
                              </h3>
                              <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                                Configure {setting.title.toLowerCase()}
                              </p>
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </motion.div>
                )}

                {currentView === 'reports' && (
                  <motion.div
                    key="reports"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.3 }}
                    className="space-y-6"
                  >
                    <motion.div 
                      className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-xl p-6 shadow-lg`}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                    >
                      <h2 className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'} mb-4`}>
                        Reports & Analytics
                      </h2>
                      <p className={`${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                        Comprehensive reporting suite with advanced analytics and insights
                      </p>
                    </motion.div>
                    
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      {/* Report Cards */}
                      {[
                        { title: 'Daily Operations Report', icon: 'fas fa-calendar-day', color: 'blue' },
                        { title: 'Weekly Production Summary', icon: 'fas fa-chart-bar', color: 'green' },
                        { title: 'Monthly Safety Audit', icon: 'fas fa-shield-alt', color: 'orange' },
                        { title: 'Equipment Maintenance Log', icon: 'fas fa-tools', color: 'purple' }
                      ].map((report, index) => (
                        <motion.div
                          key={index}
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: index * 0.1 }}
                          className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-xl p-6 shadow-lg hover:shadow-xl transition-all cursor-pointer border-l-4 border-${report.color}-500`}
                          whileHover={{ scale: 1.02, y: -2 }}
                        >
                          <div className="flex items-center space-x-4">
                            <div className={`w-12 h-12 bg-${report.color}-100 dark:bg-${report.color}-900 rounded-lg flex items-center justify-center`}>
                              <i className={`${report.icon} text-${report.color}-600 dark:text-${report.color}-400 text-xl`}></i>
                            </div>
                            <div>
                              <h3 className={`font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                                {report.title}
                              </h3>
                              <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                                Last updated: {new Date().toLocaleDateString()}
                              </p>
                            </div>
                            <div className="ml-auto">
                              <i className={`fas fa-chevron-right ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}></i>
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Last Updated Info */}
              {dashboardData.lastUpdated && (
                <motion.div 
                  className={`text-center py-4 ${darkMode ? 'text-gray-500' : 'text-gray-400'} text-sm`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.5 }}
                >
                  <i className="fas fa-clock mr-2"></i>
                  Last updated: {dashboardData.lastUpdated.toLocaleString()}
                </motion.div>
              )}
            </div>
          </div>
        </motion.main>
      </div>

      {/* Keyboard Shortcuts Help */}
      <motion.div 
        className="fixed bottom-4 right-4 z-50"
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 1 }}
      >
        <motion.div 
          className={`${darkMode ? 'bg-gray-800 text-gray-300' : 'bg-white text-gray-700'} px-3 py-2 rounded-lg shadow-lg text-xs`}
          whileHover={{ scale: 1.05 }}
        >
          <div className="flex items-center space-x-4">
            <span><kbd className="px-1 py-0.5 bg-gray-200 dark:bg-gray-700 rounded text-xs">Ctrl+B</kbd> Toggle Sidebar</span>
            <span><kbd className="px-1 py-0.5 bg-gray-200 dark:bg-gray-700 rounded text-xs">Ctrl+D</kbd> Dark Mode</span>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
};
