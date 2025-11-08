import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { localDataService } from '../services/localDataService';

// Super Advanced Production Chart Component
export const AdvancedProductionChart = ({ darkMode }) => {
  const [chartData, setChartData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [hoveredPoint, setHoveredPoint] = useState(null);
  const [viewMode, setViewMode] = useState('week'); // week, month, year

  useEffect(() => {
    const fetchProductionData = async () => {
      setIsLoading(true);
      try {
        const endDate = new Date().toISOString().split('T')[0];
        const startDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
        const productionData = await localDataService.getProductionData(startDate, endDate);
        
        if (productionData.length > 0) {
          setChartData(productionData);
        } else {
          // Enhanced mock data
          setChartData([
            { date: '2025-08-01', tons_produced: 450, tons_target: 400, efficiency_percentage: 89.5, cost: 125000 },
            { date: '2025-08-02', tons_produced: 520, tons_target: 450, efficiency_percentage: 92.1, cost: 135000 },
            { date: '2025-08-03', tons_produced: 480, tons_target: 500, efficiency_percentage: 87.3, cost: 128000 },
            { date: '2025-08-04', tons_produced: 650, tons_target: 550, efficiency_percentage: 95.8, cost: 145000 },
            { date: '2025-08-05', tons_produced: 720, tons_target: 600, efficiency_percentage: 98.2, cost: 155000 },
            { date: '2025-08-06', tons_produced: 580, tons_target: 550, efficiency_percentage: 91.4, cost: 140000 },
            { date: '2025-08-07', tons_produced: 690, tons_target: 650, efficiency_percentage: 94.7, cost: 148000 },
          ]);
        }
      } catch (error) {
        console.error('Error fetching production data:', error);
        setChartData([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchProductionData();
  }, [viewMode]);

  const maxValue = Math.max(...chartData.map(d => Math.max(d.tons_produced, d.tons_target))) * 1.1;

  if (isLoading) {
    return (
      <motion.div 
        className={`${darkMode ? 'bg-gradient-to-br from-gray-800 to-gray-900' : 'bg-gradient-to-br from-white to-blue-50'} 
          rounded-2xl p-6 shadow-2xl border ${darkMode ? 'border-gray-700/50' : 'border-blue-200/50'} backdrop-blur-xl`}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="flex items-center justify-center h-80">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
            className={`w-12 h-12 border-4 ${darkMode ? 'border-blue-500' : 'border-blue-600'} border-t-transparent rounded-full`}
          />
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div 
      className={`${darkMode ? 'bg-gradient-to-br from-gray-800 to-gray-900' : 'bg-gradient-to-br from-white to-blue-50'} 
        rounded-2xl p-6 shadow-2xl border ${darkMode ? 'border-gray-700/50' : 'border-blue-200/50'} 
        backdrop-blur-xl overflow-hidden relative group`}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.01 }}
      transition={{ duration: 0.3 }}
    >
      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden">
        <motion.div
          className={`absolute -top-40 -right-40 w-80 h-80 ${darkMode ? 'bg-blue-600/5' : 'bg-blue-400/5'} rounded-full blur-3xl`}
          animate={{ rotate: 360, scale: [1, 1.1, 1] }}
          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
        />
      </div>

      <div className="relative z-10">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <motion.div
              className="p-3 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 shadow-lg"
              whileHover={{ scale: 1.1, rotate: 5 }}
            >
              <i className="fas fa-chart-area text-white text-xl" />
            </motion.div>
            <div>
              <h3 className={`text-xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
                Production Analytics
              </h3>
              <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                Real-time production monitoring
              </p>
            </div>
          </div>
          
          {/* View Mode Toggle */}
          <div className={`flex items-center space-x-1 p-1 rounded-lg ${darkMode ? 'bg-gray-700/50' : 'bg-gray-100/50'} backdrop-blur-sm`}>
            {['week', 'month', 'year'].map(mode => (
              <motion.button
                key={mode}
                onClick={() => setViewMode(mode)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                  viewMode === mode 
                    ? `${darkMode ? 'bg-blue-600 text-white' : 'bg-blue-500 text-white'} shadow-lg` 
                    : `${darkMode ? 'text-gray-400 hover:text-white' : 'text-gray-600 hover:text-gray-900'}`
                }`}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                {mode.charAt(0).toUpperCase() + mode.slice(1)}
              </motion.button>
            ))}
          </div>
        </div>

        {/* Chart Area */}
        <div className="h-80 relative">
          <svg viewBox="0 0 800 300" className="w-full h-full">
            {/* Grid Lines */}
            <defs>
              <linearGradient id="productionGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.8"/>
                <stop offset="100%" stopColor="#3B82F6" stopOpacity="0.1"/>
              </linearGradient>
              <linearGradient id="targetGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#10B981" stopOpacity="0.8"/>
                <stop offset="100%" stopColor="#10B981" stopOpacity="0.1"/>
              </linearGradient>
            </defs>

            {/* Grid */}
            {[...Array(6)].map((_, i) => (
              <motion.line
                key={i}
                x1="100"
                y1={50 + i * 40}
                x2="700"
                y2={50 + i * 40}
                stroke={darkMode ? '#374151' : '#E5E7EB'}
                strokeWidth="1"
                opacity="0.5"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ delay: i * 0.1 }}
              />
            ))}

            {/* Production Area */}
            {chartData.length > 0 && (
              <motion.path
                d={`M 100 ${250 - (chartData[0].tons_produced / maxValue) * 200} 
                    ${chartData.map((d, i) => 
                      `L ${100 + (i * 600) / (chartData.length - 1)} ${250 - (d.tons_produced / maxValue) * 200}`
                    ).join(' ')} 
                    L 700 250 L 100 250 Z`}
                fill="url(#productionGradient)"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 2, ease: "easeOut" }}
              />
            )}

            {/* Target Line */}
            {chartData.length > 0 && (
              <motion.path
                d={`M 100 ${250 - (chartData[0].tons_target / maxValue) * 200} 
                    ${chartData.map((d, i) => 
                      `L ${100 + (i * 600) / (chartData.length - 1)} ${250 - (d.tons_target / maxValue) * 200}`
                    ).join(' ')}`}
                stroke="#10B981"
                strokeWidth="3"
                strokeDasharray="5,5"
                fill="none"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 2, delay: 0.5 }}
              />
            )}

            {/* Data Points */}
            {chartData.map((d, i) => (
              <motion.g key={i}>
                <motion.circle
                  cx={100 + (i * 600) / (chartData.length - 1)}
                  cy={250 - (d.tons_produced / maxValue) * 200}
                  r="6"
                  fill="#3B82F6"
                  stroke="white"
                  strokeWidth="2"
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: i * 0.1 + 1 }}
                  onMouseEnter={() => setHoveredPoint(i)}
                  onMouseLeave={() => setHoveredPoint(null)}
                  style={{ cursor: 'pointer' }}
                  whileHover={{ scale: 1.3 }}
                />
                
                {/* Tooltip */}
                {hoveredPoint === i && (
                  <motion.g
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                  >
                    <rect
                      x={100 + (i * 600) / (chartData.length - 1) - 60}
                      y={250 - (d.tons_produced / maxValue) * 200 - 60}
                      width="120"
                      height="50"
                      rx="8"
                      fill={darkMode ? '#1F2937' : '#FFFFFF'}
                      stroke={darkMode ? '#374151' : '#E5E7EB'}
                      strokeWidth="1"
                      filter="drop-shadow(0 4px 6px rgba(0, 0, 0, 0.1))"
                    />
                    <text
                      x={100 + (i * 600) / (chartData.length - 1)}
                      y={250 - (d.tons_produced / maxValue) * 200 - 40}
                      textAnchor="middle"
                      fill={darkMode ? '#FFFFFF' : '#1F2937'}
                      fontSize="12"
                      fontWeight="bold"
                    >
                      {d.tons_produced} tons
                    </text>
                    <text
                      x={100 + (i * 600) / (chartData.length - 1)}
                      y={250 - (d.tons_produced / maxValue) * 200 - 25}
                      textAnchor="middle"
                      fill={darkMode ? '#9CA3AF' : '#6B7280'}
                      fontSize="10"
                    >
                      {d.efficiency_percentage}% efficient
                    </text>
                  </motion.g>
                )}
              </motion.g>
            ))}

            {/* Axis Labels */}
            <text x="50" y="150" textAnchor="middle" fill={darkMode ? '#9CA3AF' : '#6B7280'} fontSize="12" transform="rotate(-90 50 150)">
              Production (tons)
            </text>
            <text x="400" y="290" textAnchor="middle" fill={darkMode ? '#9CA3AF' : '#6B7280'} fontSize="12">
              Time Period
            </text>
          </svg>
        </div>

        {/* Legend */}
        <div className="flex items-center justify-center space-x-6 mt-4">
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-gradient-to-r from-blue-500 to-blue-600 rounded-full"></div>
            <span className={`text-sm ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>Actual Production</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-1 bg-green-500 rounded-full" style={{ borderStyle: 'dashed' }}></div>
            <span className={`text-sm ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>Target Production</span>
          </div>
        </div>

        {/* Summary Stats */}
        <div className={`mt-6 grid grid-cols-3 gap-4 p-4 rounded-xl ${darkMode ? 'bg-gray-700/30' : 'bg-gray-100/30'} backdrop-blur-sm`}>
          <div className="text-center">
            <div className={`text-lg font-bold ${darkMode ? 'text-blue-400' : 'text-blue-600'}`}>
              {chartData.reduce((sum, d) => sum + d.tons_produced, 0).toLocaleString()}
            </div>
            <div className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Total Production</div>
          </div>
          <div className="text-center">
            <div className={`text-lg font-bold ${darkMode ? 'text-green-400' : 'text-green-600'}`}>
              {Math.round(chartData.reduce((sum, d) => sum + d.efficiency_percentage, 0) / chartData.length)}%
            </div>
            <div className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Avg Efficiency</div>
          </div>
          <div className="text-center">
            <div className={`text-lg font-bold ${darkMode ? 'text-purple-400' : 'text-purple-600'}`}>
              {chartData.length}
            </div>
            <div className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Active Days</div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

// Advanced Safety Chart Component
export const AdvancedSafetyChart = ({ darkMode }) => {
  const [safetyData, setSafetyData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchSafetyData = async () => {
      setIsLoading(true);
      try {
        const data = await localDataService.getSafetyData();
        setSafetyData(data.slice(-10));
      } catch (error) {
        console.error('Error fetching safety data:', error);
        setSafetyData([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchSafetyData();
  }, []);

  return (
    <motion.div 
      className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-xl p-6 shadow-lg`}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className={`text-lg font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
          Safety Incidents
        </h3>
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 bg-red-500 rounded-full"></div>
          <span className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>High</span>
          <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
          <span className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Medium</span>
          <div className="w-3 h-3 bg-green-500 rounded-full"></div>
          <span className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Low</span>
        </div>
      </div>
      
      <div className="h-64 flex items-center justify-center">
        <div className="text-center">
          <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
            Safety monitoring based on blast data
          </p>
          <p className={`text-lg font-bold mt-2 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
            {safetyData.length} incidents tracked
          </p>
        </div>
      </div>
    </motion.div>
  );
};

// Advanced Efficiency Gauge Component  
export const AdvancedEfficiencyGauge = ({ darkMode }) => {
  const [efficiency, setEfficiency] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchEfficiencyData = async () => {
      setIsLoading(true);
      try {
        const productionData = await localDataService.getProductionData();
        if (productionData.length > 0) {
          const avgEfficiency = productionData.reduce((sum, day) => sum + day.efficiency_percentage, 0) / productionData.length;
          setEfficiency(Math.round(avgEfficiency));
        } else {
          setEfficiency(85);
        }
      } catch (error) {
        console.error('Error fetching efficiency data:', error);
        setEfficiency(85);
      } finally {
        setIsLoading(false);
      }
    };

    fetchEfficiencyData();
  }, []);

  return (
    <motion.div 
      className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-xl p-6 shadow-lg`}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <h3 className={`text-lg font-semibold mb-4 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
        Overall Efficiency
      </h3>
      
      <div className="flex items-center justify-center h-48">
        <div className="text-center">
          <motion.div 
            className={`text-6xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.5 }}
          >
            {efficiency}%
          </motion.div>
          <div className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'} mt-2`}>
            Blast Efficiency
          </div>
          <div className={`text-xs mt-2 ${
            efficiency >= 90 ? 'text-green-500' : 
            efficiency >= 70 ? 'text-yellow-500' : 'text-red-500'
          }`}>
            {efficiency >= 90 ? 'Excellent' : efficiency >= 70 ? 'Good' : 'Needs Improvement'}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

// Advanced Real-time Data Feed Component
export const AdvancedRealTimeDataFeed = ({ darkMode }) => {
  const [realtimeData, setRealtimeData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchRealtimeData = async () => {
      setIsLoading(true);
      try {
        const operationsData = await localDataService.getOperationsData();
        const recentOperations = operationsData.slice(-5).map((op, index) => ({
          id: op.id || index,
          timestamp: new Date(Date.now() - index * 300000),
          message: `Blast operation ${op.id || index} completed`,
          type: 'success',
          value: '850 tons',
          icon: 'fas fa-bomb'
        }));
        
        setRealtimeData(recentOperations);
      } catch (error) {
        console.error('Error fetching realtime data:', error);
        setRealtimeData([
          {
            id: 1,
            timestamp: new Date(),
            message: 'Blast operation completed',
            type: 'success',
            value: '850 tons',
            icon: 'fas fa-bomb'
          }
        ]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchRealtimeData();
  }, []);

  return (
    <motion.div 
      className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-xl p-6 shadow-lg`}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className={`text-lg font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
          Live Operations Feed
        </h3>
        <motion.div
          className="w-2 h-2 bg-green-500 rounded-full"
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ duration: 2, repeat: Infinity }}
        />
      </div>
      
      <div className="space-y-3 max-h-48 overflow-y-auto">
        <AnimatePresence>
          {realtimeData.map((item, index) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ delay: index * 0.1 }}
              className={`flex items-start space-x-3 p-3 rounded-lg ${
                darkMode ? 'bg-gray-700/50' : 'bg-gray-50/50'
              }`}
            >
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                item.type === 'success' ? 'bg-green-100 dark:bg-green-900' : 'bg-blue-100 dark:bg-blue-900'
              }`}>
                <i className={`${item.icon} text-sm ${
                  item.type === 'success' ? 'text-green-600 dark:text-green-400' : 'text-blue-600 dark:text-blue-400'
                }`}></i>
              </div>
              
              <div className="flex-1 min-w-0">
                <p className={`text-sm ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                  {item.message}
                </p>
                <p className={`text-xs mt-1 ${darkMode ? 'text-gray-500' : 'text-gray-500'}`}>
                  {item.timestamp.toLocaleTimeString()} • {item.value}
                </p>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};

// Main AdvancedCharts component that combines all charts
export const AdvancedCharts = ({ darkMode }) => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <AdvancedProductionChart darkMode={darkMode} />
      <AdvancedSafetyChart darkMode={darkMode} />
      <AdvancedEfficiencyGauge darkMode={darkMode} />
      <AdvancedRealTimeDataFeed darkMode={darkMode} />
    </div>
  );
};

// Default export for compatibility
export default AdvancedCharts;
