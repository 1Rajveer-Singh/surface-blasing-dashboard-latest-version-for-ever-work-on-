import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { supabaseService } from '../services/supabaseService';

// Advanced KPI Card with real-time updates and animations
export const AdvancedKPICard = ({ 
  kpi, 
  index, 
  darkMode, 
  onCardClick, 
  isExpanded = false 
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const [realTimeValue, setRealTimeValue] = useState(kpi.value);
  const [historicalData, setHistoricalData] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const colorMap = {
    blue: {
      gradient: 'from-blue-500 to-blue-600',
      bg: 'bg-blue-500',
      text: 'text-blue-600',
      light: 'bg-blue-50',
      dark: 'bg-blue-900'
    },
    green: {
      gradient: 'from-green-500 to-green-600',
      bg: 'bg-green-500',
      text: 'text-green-600',
      light: 'bg-green-50',
      dark: 'bg-green-900'
    },
    emerald: {
      gradient: 'from-emerald-500 to-emerald-600',
      bg: 'bg-emerald-500',
      text: 'text-emerald-600',
      light: 'bg-emerald-50',
      dark: 'bg-emerald-900'
    },
    purple: {
      gradient: 'from-purple-500 to-purple-600',
      bg: 'bg-purple-500',
      text: 'text-purple-600',
      light: 'bg-purple-50',
      dark: 'bg-purple-900'
    },
    orange: {
      gradient: 'from-orange-500 to-orange-600',
      bg: 'bg-orange-500',
      text: 'text-orange-600',
      light: 'bg-orange-50',
      dark: 'bg-orange-900'
    },
    teal: {
      gradient: 'from-teal-500 to-teal-600',
      bg: 'bg-teal-500',
      text: 'text-teal-600',
      light: 'bg-teal-50',
      dark: 'bg-teal-900'
    },
    indigo: {
      gradient: 'from-indigo-500 to-indigo-600',
      bg: 'bg-indigo-500',
      text: 'text-indigo-600',
      light: 'bg-indigo-50',
      dark: 'bg-indigo-900'
    },
  };

  const colors = colorMap[kpi.color] || colorMap.blue;

  // Simulate real-time updates
  useEffect(() => {
    const interval = setInterval(() => {
      // Simulate small fluctuations in real-time data
      const baseValue = parseFloat(kpi.value.replace(/[^0-9.-]/g, ''));
      if (!isNaN(baseValue)) {
        const fluctuation = (Math.random() - 0.5) * 0.1; // ±5% fluctuation
        const newValue = baseValue * (1 + fluctuation);
        
        // Format the new value based on the original format
        if (kpi.value.includes('$')) {
          setRealTimeValue(`$${newValue.toFixed(2)}`);
        } else if (kpi.value.includes('%')) {
          setRealTimeValue(`${newValue.toFixed(1)}%`);
        } else if (kpi.value.includes('/10')) {
          setRealTimeValue(`${newValue.toFixed(1)}/10`);
        } else {
          setRealTimeValue(Math.round(newValue).toLocaleString());
        }
      }
    }, 10000); // Update every 10 seconds

    return () => clearInterval(interval);
  }, [kpi.value]);

  // Generate mini sparkline data
  const sparklineData = useMemo(() => {
    return Array.from({ length: 20 }, (_, i) => ({
      x: i,
      y: Math.random() * 40 + 30 + (kpi.trend === 'up' ? i * 2 : kpi.trend === 'down' ? -i * 2 : 0)
    }));
  }, [kpi.trend]);

  const SparklineChart = () => {
    const width = 80;
    const height = 30;
    const maxY = Math.max(...sparklineData.map(d => d.y));
    const minY = Math.min(...sparklineData.map(d => d.y));
    
    const pathData = sparklineData.map((d, i) => {
      const x = (i / (sparklineData.length - 1)) * width;
      const y = height - ((d.y - minY) / (maxY - minY)) * height;
      return `${i === 0 ? 'M' : 'L'} ${x} ${y}`;
    }).join(' ');

    return (
      <svg width={width} height={height} className="opacity-60">
        <motion.path
          d={pathData}
          fill="none"
          stroke={colors.bg.replace('bg-', '')}
          strokeWidth="2"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1, delay: 0.5 }}
        />
      </svg>
    );
  };

  const cardVariants = {
    hidden: { 
      opacity: 0, 
      y: 50, 
      scale: 0.9 
    },
    visible: { 
      opacity: 1, 
      y: 0, 
      scale: 1,
      transition: {
        duration: 0.5,
        delay: index * 0.1,
        ease: "easeOut"
      }
    },
    hover: {
      y: -8,
      scale: 1.02,
      transition: {
        duration: 0.2,
        ease: "easeInOut"
      }
    }
  };

  return (
    <motion.div
      variants={cardVariants}
      initial="hidden"
      animate="visible"
      whileHover="hover"
      className={`kpi-card rounded-xl p-6 cursor-pointer relative overflow-hidden ${
        darkMode ? 'bg-gray-900/90' : 'bg-white/90'
      } backdrop-blur-sm border ${
        darkMode ? 'border-gray-700/50' : 'border-gray-200/50'
      } shadow-lg hover:shadow-xl transition-all duration-300`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={() => onCardClick && onCardClick(kpi)}
    >
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute inset-0" style={{
          backgroundImage: `radial-gradient(circle at 1px 1px, ${colors.bg.replace('bg-', '#')} 1px, transparent 0)`,
          backgroundSize: '20px 20px'
        }} />
      </div>

      {/* Animated Background Gradient */}
      <motion.div
        className={`absolute inset-0 bg-gradient-to-br ${colors.gradient} opacity-0`}
        animate={{ opacity: isHovered ? 0.05 : 0 }}
        transition={{ duration: 0.3 }}
      />

      {/* Header Section */}
      <div className="flex items-center justify-between mb-4 relative z-10">
        <motion.div 
          className={`w-12 h-12 rounded-lg bg-gradient-to-r ${colors.gradient} flex items-center justify-center shadow-lg`}
          whileHover={{ scale: 1.1, rotate: 5 }}
          transition={{ duration: 0.2 }}
        >
          <motion.i 
            className={`${kpi.icon} text-white text-xl`}
            animate={{ 
              rotate: isHovered ? [0, -10, 10, 0] : 0 
            }}
            transition={{ duration: 0.5 }}
          />
        </motion.div>
        
        <div className="flex items-center space-x-2">
          {/* Trend Badge */}
          <motion.div 
            className={`text-sm font-medium px-3 py-1 rounded-full flex items-center space-x-1 ${
              kpi.trend === 'up' 
                ? `${colors.light} ${colors.text} dark:${colors.dark} dark:text-green-200` 
                : kpi.trend === 'down' 
                ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                : 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200'
            }`}
            whileHover={{ scale: 1.05 }}
          >
            <motion.i 
              className={`fas ${
                kpi.trend === 'up' ? 'fa-arrow-up' : 
                kpi.trend === 'down' ? 'fa-arrow-down' : 'fa-minus'
              }`}
              animate={{ 
                y: kpi.trend === 'up' ? [-2, 0] : kpi.trend === 'down' ? [2, 0] : 0 
              }}
              transition={{ duration: 1, repeat: Infinity, repeatType: 'reverse' }}
            />
            <span>{kpi.change}</span>
          </motion.div>

          {/* Real-time Indicator */}
          {isHovered && (
            <motion.div
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: 1 }}
              className="w-2 h-2 bg-green-500 rounded-full animate-pulse"
            />
          )}
        </div>
      </div>
      
      {/* Main Content */}
      <div className="space-y-3 relative z-10">
        {/* Value Display */}
        <motion.h3 
          className={`text-3xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}
          animate={{ 
            scale: isHovered ? 1.05 : 1,
            color: isHovered ? colors.text.replace('text-', '#') : undefined
          }}
          transition={{ duration: 0.2 }}
        >
          {realTimeValue}
        </motion.h3>
        
        {/* Title and Description */}
        <div>
          <p className={`text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
            {kpi.title}
          </p>
          <p className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'} mt-1`}>
            {kpi.description}
          </p>
        </div>

        {/* Mini Sparkline */}
        <AnimatePresence>
          {isHovered && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="pt-2 border-t border-gray-200/20"
            >
              <div className="flex items-center justify-between">
                <span className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                  Last 24h trend
                </span>
                <SparklineChart />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Loading Overlay */}
      <AnimatePresence>
        {isLoading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/10 backdrop-blur-sm flex items-center justify-center rounded-xl"
          >
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
              className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full"
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Pulse Effect */}
      <motion.div
        className={`absolute inset-0 rounded-xl border-2 ${colors.text.replace('text-', 'border-')} opacity-0`}
        animate={{ 
          opacity: isHovered ? [0, 0.3, 0] : 0,
          scale: isHovered ? [1, 1.02, 1] : 1
        }}
        transition={{ duration: 2, repeat: Infinity }}
      />
    </motion.div>
  );
};

// Advanced KPI Grid Container
export const AdvancedKPIGrid = ({ kpiData, darkMode, onKPIClick }) => {
  const [selectedKPI, setSelectedKPI] = useState(null);

  const handleKPIClick = (kpi) => {
    setSelectedKPI(kpi);
    onKPIClick && onKPIClick(kpi);
  };

  return (
    <div className="space-y-6">
      {/* Grid Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <div>
          <h2 className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>
            Key Performance Indicators
          </h2>
          <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'} mt-1`}>
            Real-time operational metrics and performance data
          </p>
        </div>
        
        <motion.div
          className="flex items-center space-x-2"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
        >
          <div className="flex items-center space-x-1">
            <motion.div
              className="w-2 h-2 bg-green-500 rounded-full"
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
            />
            <span className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
              Live Data
            </span>
          </div>
          
          <button className={`px-3 py-1 text-xs rounded-lg ${
            darkMode ? 'bg-gray-800 text-gray-300 hover:bg-gray-700' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          } transition-colors`}>
            <i className="fas fa-refresh mr-1"></i>
            Refresh
          </button>
        </div>
      </motion.div>

      {/* KPI Grid - 2 cards per row */}
      <motion.div 
        className="grid grid-cols-1 md:grid-cols-2 gap-6"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
      >
        {kpiData.map((kpi, index) => (
          <AdvancedKPICard
            key={`kpi-${index}`}
            kpi={kpi}
            index={index}
            darkMode={darkMode}
            onCardClick={handleKPIClick}
            isExpanded={selectedKPI?.title === kpi.title}
          />
        ))}
      </motion.div>

      {/* Summary Statistics */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1 }}
        className={`mt-8 p-4 rounded-xl ${
          darkMode ? 'bg-gray-900/50' : 'bg-gray-50/50'
        } backdrop-blur-sm border ${
          darkMode ? 'border-gray-700/30' : 'border-gray-200/30'
        }`}
      >
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
          <div>
            <div className={`text-lg font-bold ${darkMode ? 'text-green-400' : 'text-green-600'}`}>
              {kpiData.filter(kpi => kpi.trend === 'up').length}
            </div>
            <div className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
              Improving Metrics
            </div>
          </div>
          <div>
            <div className={`text-lg font-bold ${darkMode ? 'text-yellow-400' : 'text-yellow-600'}`}>
              {kpiData.filter(kpi => kpi.trend === 'neutral').length}
            </div>
            <div className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
              Stable Metrics
            </div>
          </div>
          <div>
            <div className={`text-lg font-bold ${darkMode ? 'text-red-400' : 'text-red-600'}`}>
              {kpiData.filter(kpi => kpi.trend === 'down').length}
            </div>
            <div className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
              Declining Metrics
            </div>
          </div>
          <div>
            <div className={`text-lg font-bold ${darkMode ? 'text-blue-400' : 'text-blue-600'}`}>
              {((kpiData.filter(kpi => kpi.trend === 'up').length / kpiData.length) * 100).toFixed(0)}%
            </div>
            <div className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
              Performance Score
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

// Main AdvancedKPI component that combines grid and header
export const AdvancedKPI = ({ darkMode }) => {
  const [kpiData, setKpiData] = useState([
    {
      id: 1,
      title: 'Total Production',
      value: '2,847',
      unit: 'tons',
      trend: 'up',
      change: '+12.5%',
      target: 3000,
      icon: 'fas fa-industry',
      color: 'blue',
      category: 'production'
    },
    {
      id: 2,
      title: 'Blast Efficiency',
      value: '94.2',
      unit: '%',
      trend: 'up',
      change: '+2.1%',
      target: 95,
      icon: 'fas fa-bomb',
      color: 'green',
      category: 'efficiency'
    },
    {
      id: 3,
      title: 'Cost per Ton',
      value: '$24.50',
      unit: '',
      trend: 'down',
      change: '-5.2%',
      target: 25,
      icon: 'fas fa-dollar-sign',
      color: 'red',
      category: 'cost'
    },
    {
      id: 4,
      title: 'Safety Score',
      value: '98.7',
      unit: '%',
      trend: 'up',
      change: '+0.3%',
      target: 99,
      icon: 'fas fa-shield-alt',
      color: 'yellow',
      category: 'safety'
    },
    {
      id: 5,
      title: 'Equipment Uptime',
      value: '89.4',
      unit: '%',
      trend: 'down',
      change: '-1.8%',
      target: 92,
      icon: 'fas fa-cogs',
      color: 'purple',
      category: 'equipment'
    },
    {
      id: 6,
      title: 'Material Moved',
      value: '15,240',
      unit: 'm³',
      trend: 'up',
      change: '+8.7%',
      target: 16000,
      icon: 'fas fa-truck',
      color: 'indigo',
      category: 'production'
    },
    {
      id: 7,
      title: 'Powder Factor',
      value: '0.85',
      unit: 'kg/m³',
      trend: 'steady',
      change: '0.0%',
      target: 0.9,
      icon: 'fas fa-flask',
      color: 'orange',
      category: 'efficiency'
    },
    {
      id: 8,
      title: 'Vibration Level',
      value: '2.1',
      unit: 'mm/s',
      trend: 'down',
      change: '-15.2%',
      target: 5,
      icon: 'fas fa-wave-square',
      color: 'teal',
      category: 'safety'
    }
  ]);

  const handleKPIClick = (kpi) => {
    console.log('KPI clicked:', kpi);
  };

  return (
    <AdvancedKPIGrid 
      kpiData={kpiData}
      darkMode={darkMode}
      onKPIClick={handleKPIClick}
    />
  );
};
