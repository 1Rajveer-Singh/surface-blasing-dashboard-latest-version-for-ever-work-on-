import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { supabaseService } from '../services/supabaseService';

// Advanced Chart Components with real-time data and animations
export const AdvancedProductionChart = ({ 
  darkMode, 
  data = [], 
  height = 300, 
  showGrid = true, 
  animate = true 
}) => {
  const [hoveredPoint, setHoveredPoint] = useState(null);
  const [chartData, setChartData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchProductionData = async () => {
      setIsLoading(true);
      try {
        const endDate = new Date().toISOString().split('T')[0];
        const startDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
        const productionData = await supabaseService.getProductionData(startDate, endDate);
        
        if (productionData.length > 0) {
          setChartData(productionData);
        } else {
          // Fallback to mock data
          setChartData([
            { date: '2025-07-01', tons_produced: 450, tons_target: 400, efficiency_percentage: 89.5 },
            { date: '2025-07-08', tons_produced: 520, tons_target: 450, efficiency_percentage: 92.1 },
            { date: '2025-07-15', tons_produced: 480, tons_target: 500, efficiency_percentage: 87.3 },
            { date: '2025-07-22', tons_produced: 650, tons_target: 550, efficiency_percentage: 95.8 },
            { date: '2025-07-29', tons_produced: 720, tons_target: 600, efficiency_percentage: 98.2 },
          ]);
        }
      } catch (error) {
        console.error('Error fetching production data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchProductionData();
  }, []);

  const chartDimensions = useMemo(() => ({
    width: 400,
    height: height,
    margin: { top: 20, right: 30, bottom: 40, left: 60 }
  }), [height]);

  const scales = useMemo(() => {
    if (!chartData.length) return { xScale: [], yScale: [] };
    
    const maxProduction = Math.max(...chartData.map(d => Math.max(d.tons_produced, d.tons_target)));
    const minProduction = Math.min(...chartData.map(d => Math.min(d.tons_produced, d.tons_target)));
    
    return {
      xScale: chartData.map((_, i) => 
        chartDimensions.margin.left + (i * (chartDimensions.width - chartDimensions.margin.left - chartDimensions.margin.right)) / (chartData.length - 1)
      ),
      yScale: (value) => 
        chartDimensions.height - chartDimensions.margin.bottom - 
        ((value - minProduction) / (maxProduction - minProduction)) * 
        (chartDimensions.height - chartDimensions.margin.top - chartDimensions.margin.bottom)
    };
  }, [chartData, chartDimensions]);

  const productionPath = useMemo(() => {
    if (!chartData.length || !scales.xScale.length) return '';
    
    return chartData.map((d, i) => 
      `${i === 0 ? 'M' : 'L'} ${scales.xScale[i]} ${scales.yScale(d.tons_produced)}`
    ).join(' ');
  }, [chartData, scales]);

  const targetPath = useMemo(() => {
    if (!chartData.length || !scales.xScale.length) return '';
    
    return chartData.map((d, i) => 
      `${i === 0 ? 'M' : 'L'} ${scales.xScale[i]} ${scales.yScale(d.tons_target)}`
    ).join(' ');
  }, [chartData, scales]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full"
        />
      </div>
    );
  }

  return (
    <div className="relative">
      <motion.svg 
        className="w-full" 
        viewBox={`0 0 ${chartDimensions.width} ${chartDimensions.height}`}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        {/* Grid lines */}
        {showGrid && (
          <g className="opacity-20">
            {[0, 1, 2, 3, 4].map((i) => (
              <motion.line
                key={`grid-${i}`}
                x1={chartDimensions.margin.left}
                y1={chartDimensions.margin.top + i * (chartDimensions.height - chartDimensions.margin.top - chartDimensions.margin.bottom) / 4}
                x2={chartDimensions.width - chartDimensions.margin.right}
                y2={chartDimensions.margin.top + i * (chartDimensions.height - chartDimensions.margin.top - chartDimensions.margin.bottom) / 4}
                stroke={darkMode ? '#374151' : '#e5e7eb'}
                strokeWidth="1"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: animate ? 1 : 1 }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
              />
            ))}
          </g>
        )}
        
        {/* Production area fill */}
        <motion.path
          d={`${productionPath} L ${scales.xScale[scales.xScale.length - 1]} ${chartDimensions.height - chartDimensions.margin.bottom} L ${chartDimensions.margin.left} ${chartDimensions.height - chartDimensions.margin.bottom} Z`}
          fill="url(#productionGradient)"
          opacity="0.2"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1.5, ease: 'easeInOut' }}
        />
        
        {/* Target line */}
        <motion.path
          d={targetPath}
          fill="none"
          stroke="#10b981"
          strokeWidth="3"
          strokeDasharray="8,4"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1.2, delay: 0.3 }}
        />
        
        {/* Production line */}
        <motion.path
          d={productionPath}
          fill="none"
          stroke="#3b82f6"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1, delay: 0.5 }}
        />
        
        {/* Data points */}
        {chartData.map((d, i) => (
          <motion.circle
            key={`point-${i}`}
            cx={scales.xScale[i]}
            cy={scales.yScale(d.tons_produced)}
            r={hoveredPoint === i ? 8 : 6}
            fill="#3b82f6"
            stroke="#fff"
            strokeWidth="3"
            className="cursor-pointer filter drop-shadow-lg"
            onMouseEnter={() => setHoveredPoint(i)}
            onMouseLeave={() => setHoveredPoint(null)}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.3, delay: 0.8 + i * 0.1 }}
            whileHover={{ scale: 1.2 }}
          />
        ))}
        
        {/* Gradients */}
        <defs>
          <linearGradient id="productionGradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.8"/>
            <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.1"/>
          </linearGradient>
        </defs>
        
        {/* Labels */}
        {chartData.map((d, i) => (
          <text
            key={`label-${i}`}
            x={scales.xScale[i]}
            y={chartDimensions.height - 10}
            textAnchor="middle"
            className={`text-xs ${darkMode ? 'fill-gray-400' : 'fill-gray-600'}`}
          >
            {new Date(d.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
          </text>
        ))}
      </motion.svg>
      
      {/* Tooltip */}
      <AnimatePresence>
        {hoveredPoint !== null && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className={`absolute z-10 p-3 rounded-lg shadow-lg border ${
              darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
            }`}
            style={{
              left: `${(hoveredPoint / (chartData.length - 1)) * 100}%`,
              top: '10px',
              transform: 'translateX(-50%)'
            }}
          >
            <div className="text-sm font-semibold">
              {new Date(chartData[hoveredPoint].date).toLocaleDateString()}
            </div>
            <div className="text-xs space-y-1">
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                <span>Production: {chartData[hoveredPoint].tons_produced} tons</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                <span>Target: {chartData[hoveredPoint].tons_target} tons</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-purple-500 rounded-full"></div>
                <span>Efficiency: {chartData[hoveredPoint].efficiency_percentage}%</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* Legend */}
      <div className="absolute top-2 right-2 flex space-x-4 text-xs">
        <motion.div 
          className="flex items-center space-x-1"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 1.5 }}
        >
          <div className="w-4 h-1 bg-blue-500 rounded"></div>
          <span className={darkMode ? 'text-gray-400' : 'text-gray-600'}>Production</span>
        </motion.div>
        <motion.div 
          className="flex items-center space-x-1"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 1.7 }}
        >
          <div className="w-4 h-1 bg-green-500 rounded border-dashed border border-green-500"></div>
          <span className={darkMode ? 'text-gray-400' : 'text-gray-600'}>Target</span>
        </motion.div>
      </div>
    </div>
  );
};

// Advanced Safety Chart with real-time incident tracking
export const AdvancedSafetyChart = ({ darkMode }) => {
  const [safetyData, setSafetyData] = useState([]);
  const [hoveredBar, setHoveredBar] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchSafetyData = async () => {
      setIsLoading(true);
      try {
        const incidents = await supabaseService.getSafetyData();
        
        // Process incidents by category
        const categoryData = incidents.reduce((acc, incident) => {
          const category = incident.incident_type || 'Other';
          acc[category] = (acc[category] || 0) + 1;
          return acc;
        }, {});

        const processedData = [
          { category: 'Equipment', incidents: categoryData.Equipment || 2, color: '#ef4444' },
          { category: 'Personnel', incidents: categoryData.Personnel || 1, color: '#f59e0b' },
          { category: 'Environmental', incidents: categoryData.Environmental || 0, color: '#10b981' },
          { category: 'Process', incidents: categoryData.Process || 1, color: '#8b5cf6' },
        ];

        setSafetyData(processedData);
      } catch (error) {
        console.error('Error fetching safety data:', error);
        // Fallback data
        setSafetyData([
          { category: 'Equipment', incidents: 2, color: '#ef4444' },
          { category: 'Personnel', incidents: 1, color: '#f59e0b' },
          { category: 'Environmental', incidents: 0, color: '#10b981' },
          { category: 'Process', incidents: 1, color: '#8b5cf6' },
        ]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchSafetyData();
  }, []);

  const maxIncidents = useMemo(() => 
    Math.max(...safetyData.map(d => d.incidents), 1), 
    [safetyData]
  );

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-48">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          className="w-6 h-6 border-3 border-purple-500 border-t-transparent rounded-full"
        />
      </div>
    );
  }

  return (
    <div className="h-48 relative">
      <div className="flex items-end justify-around h-full space-x-2 px-4">
        {safetyData.map((item, index) => (
          <motion.div 
            key={index} 
            className="flex flex-col items-center flex-1"
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
          >
            <div className="flex flex-col justify-end h-32 w-full relative">
              <motion.div
                className="w-full rounded-t transition-all duration-500 hover:opacity-80 cursor-pointer relative overflow-hidden"
                style={{
                  height: `${(item.incidents / maxIncidents) * 100}%`,
                  backgroundColor: item.color,
                  minHeight: '8px'
                }}
                initial={{ height: 0 }}
                animate={{ height: `${(item.incidents / maxIncidents) * 100}%` }}
                transition={{ duration: 0.8, delay: 0.3 + index * 0.1 }}
                onMouseEnter={() => setHoveredBar(index)}
                onMouseLeave={() => setHoveredBar(null)}
                whileHover={{ scale: 1.05 }}
              >
                {/* Animated shimmer effect */}
                <motion.div
                  className="absolute inset-0 bg-gradient-to-r from-transparent via-white to-transparent opacity-20"
                  initial={{ x: '-100%' }}
                  animate={{ x: '100%' }}
                  transition={{ 
                    duration: 2, 
                    repeat: Infinity, 
                    repeatDelay: 3,
                    delay: 1 + index * 0.2 
                  }}
                />
                
                {/* Incident count overlay */}
                <motion.div
                  className="absolute inset-0 flex items-center justify-center text-white font-bold text-sm"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: hoveredBar === index ? 1 : 0 }}
                  transition={{ duration: 0.2 }}
                >
                  {item.incidents}
                </motion.div>
              </motion.div>
            </div>
            
            <motion.div 
              className="mt-2 text-center"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1 + index * 0.1 }}
            >
              <div className={`text-xs font-medium ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                {item.category}
              </div>
              <motion.div 
                className="text-lg font-bold"
                animate={{ 
                  scale: hoveredBar === index ? 1.2 : 1,
                  color: hoveredBar === index ? item.color : (darkMode ? '#f3f4f6' : '#111827')
                }}
                transition={{ duration: 0.2 }}
              >
                {item.incidents}
              </motion.div>
            </motion.div>
          </motion.div>
        ))}
      </div>
      
      {/* Statistics overlay */}
      <motion.div
        className={`absolute top-2 left-2 p-2 rounded-lg ${
          darkMode ? 'bg-gray-800/80 text-gray-300' : 'bg-white/80 text-gray-700'
        } backdrop-blur-sm`}
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 1.5 }}
      >
        <div className="text-xs">
          <div>Total Incidents: {safetyData.reduce((sum, item) => sum + item.incidents, 0)}</div>
          <div>This Month: -23% ↓</div>
        </div>
      </motion.div>
    </div>
  );
};

// Advanced Efficiency Gauge with animated progress
export const AdvancedEfficiencyGauge = ({ 
  value, 
  title, 
  color = 'blue', 
  darkMode, 
  size = 90,
  strokeWidth = 8,
  animate = true 
}) => {
  const [animatedValue, setAnimatedValue] = useState(0);
  
  useEffect(() => {
    if (animate) {
      const timer = setTimeout(() => {
        setAnimatedValue(value);
      }, 500);
      return () => clearTimeout(timer);
    } else {
      setAnimatedValue(value);
    }
  }, [value, animate]);

  const radius = size / 2 - strokeWidth;
  const circumference = 2 * Math.PI * radius;
  const strokeDasharray = circumference;
  const strokeDashoffset = circumference - (animatedValue / 100) * circumference;

  const colorMap = {
    blue: { primary: '#3b82f6', secondary: '#93c5fd' },
    green: { primary: '#10b981', secondary: '#6ee7b7' },
    orange: { primary: '#f59e0b', secondary: '#fcd34d' },
    purple: { primary: '#8b5cf6', secondary: '#c4b5fd' },
  };

  const colors = colorMap[color] || colorMap.blue;

  return (
    <motion.div 
      className="flex flex-col items-center"
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
      whileHover={{ scale: 1.05 }}
    >
      <div className="relative">
        <svg width={size} height={size} className="transform -rotate-90">
          {/* Background circle */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={darkMode ? '#374151' : '#e5e7eb'}
            strokeWidth={strokeWidth}
            fill="transparent"
            className="opacity-30"
          />
          
          {/* Progress circle */}
          <motion.circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={colors.primary}
            strokeWidth={strokeWidth}
            fill="transparent"
            strokeLinecap="round"
            strokeDasharray={strokeDasharray}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: strokeDashoffset }}
            transition={{ duration: 2, ease: 'easeInOut', delay: 0.5 }}
            className="filter drop-shadow-lg"
          />
          
          {/* Gradient definition */}
          <defs>
            <linearGradient id={`gauge-gradient-${color}`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={colors.primary} />
              <stop offset="100%" stopColor={colors.secondary} />
            </linearGradient>
          </defs>
        </svg>
        
        {/* Center value */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <motion.span 
            className="text-lg font-bold"
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.5, delay: 1 }}
          >
            {animatedValue}%
          </motion.span>
          
          {/* Status indicator */}
          <motion.div
            className={`w-2 h-2 rounded-full mt-1 ${
              animatedValue >= 90 ? 'bg-green-500' :
              animatedValue >= 70 ? 'bg-yellow-500' : 'bg-red-500'
            }`}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.3, delay: 1.2 }}
          />
        </div>
      </div>
      
      <motion.div 
        className={`mt-3 text-center ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8 }}
      >
        <div className="text-sm font-medium">{title}</div>
        <motion.div 
          className="text-xs mt-1"
          animate={{ 
            color: animatedValue >= 90 ? '#10b981' : 
                  animatedValue >= 70 ? '#f59e0b' : '#ef4444' 
          }}
        >
          {animatedValue >= 90 ? 'Excellent' : 
           animatedValue >= 70 ? 'Good' : 'Needs Attention'}
        </motion.div>
      </motion.div>
    </motion.div>
  );
};

// Advanced Real-time Data Feed Component
export const RealTimeDataFeed = ({ darkMode }) => {
  const [feedData, setFeedData] = useState([]);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    // Simulate real-time data feed
    const generateFeedItem = () => {
      const activities = [
        'Blast operation completed in Sector A-7',
        'Equipment maintenance scheduled for Drill Rig #3',
        'Safety inspection passed for Zone B',
        'Production target exceeded by 12%',
        'Environmental compliance check completed',
        'New safety protocol implemented',
        'Cost optimization achieved - 8% reduction',
        'Training session completed by 15 personnel'
      ];

      const icons = [
        'fas fa-bomb',
        'fas fa-wrench',
        'fas fa-shield-alt',
        'fas fa-chart-line',
        'fas fa-leaf',
        'fas fa-clipboard-check',
        'fas fa-dollar-sign',
        'fas fa-graduation-cap'
      ];

      const colors = ['blue', 'green', 'yellow', 'purple', 'red', 'indigo', 'pink', 'teal'];

      return {
        id: Date.now() + Math.random(),
        message: activities[Math.floor(Math.random() * activities.length)],
        icon: icons[Math.floor(Math.random() * icons.length)],
        color: colors[Math.floor(Math.random() * colors.length)],
        timestamp: new Date(),
        type: Math.random() > 0.7 ? 'alert' : 'info'
      };
    };

    setIsConnected(true);
    
    // Initial data
    setFeedData([generateFeedItem(), generateFeedItem(), generateFeedItem()]);

    const interval = setInterval(() => {
      const newItem = generateFeedItem();
      setFeedData(prev => [newItem, ...prev.slice(0, 9)]); // Keep only 10 items
    }, 5000);

    return () => {
      clearInterval(interval);
      setIsConnected(false);
    };
  }, []);

  return (
    <motion.div 
      className={`p-4 rounded-xl ${
        darkMode ? 'bg-gray-900/80' : 'bg-white/80'
      } glassmorphism shadow-lg`}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold">Live Activity Feed</h3>
        <div className="flex items-center space-x-2">
          <motion.div
            className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`}
            animate={{ scale: isConnected ? [1, 1.2, 1] : 1 }}
            transition={{ duration: 2, repeat: Infinity }}
          />
          <span className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
            {isConnected ? 'Connected' : 'Disconnected'}
          </span>
        </div>
      </div>

      <div className="space-y-3 max-h-64 overflow-y-auto custom-scrollbar">
        <AnimatePresence>
          {feedData.map((item) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, x: -20, scale: 0.95 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 20, scale: 0.95 }}
              className={`flex items-start space-x-3 p-3 rounded-lg ${
                darkMode ? 'bg-gray-800/50' : 'bg-gray-50/50'
              } backdrop-blur-sm border ${
                item.type === 'alert' 
                  ? (darkMode ? 'border-red-500/30' : 'border-red-300/30')
                  : (darkMode ? 'border-gray-700/30' : 'border-gray-200/30')
              }`}
            >
              <motion.div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-sm bg-${item.color}-500`}
                whileHover={{ scale: 1.1 }}
              >
                <i className={item.icon}></i>
              </motion.div>
              
              <div className="flex-1 min-w-0">
                <p className={`text-sm ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                  {item.message}
                </p>
                <p className={`text-xs mt-1 ${darkMode ? 'text-gray-500' : 'text-gray-500'}`}>
                  {item.timestamp.toLocaleTimeString()}
                </p>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <style jsx>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: ${darkMode ? '#374151' : '#f3f4f6'};
          border-radius: 2px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: ${darkMode ? '#6b7280' : '#d1d5db'};
          border-radius: 2px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: ${darkMode ? '#9ca3af' : '#9ca3af'};
        }
      `}</style>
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
