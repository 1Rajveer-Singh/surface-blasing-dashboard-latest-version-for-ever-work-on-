import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, AreaChart, Area, BarChart, Bar, ScatterChart, Scatter, ComposedChart } from 'recharts';
import { Sun, Moon, Download, TrendingUp, TrendingDown, FileText, BarChart3, Calendar, Database, Brain, Zap, Target, AlertTriangle, CheckCircle, Activity, Lightbulb, Search, MessageSquare, Drill, Factory, TrendingDown as TrendDown, X, Maximize2, RefreshCw } from 'lucide-react';
import { UnifiedHeader, AIInsightsPanel, KPICard, designSystem, AIService, exportUtilities, AdvancedExportMenu, AdvancedAnalysisPanel } from './UnifiedDesignSystem';

const ProductionPerHoleDashboard = ({ filteredData, DarkMode }) => {
  // Sample data - in real implementation, this would come from API/CSV
  const sampleData = filteredData || [];

  // Chart reference for export functionality
  const chartRef = React.useRef(null);

  // State management
  const isDarkMode = (!DarkMode);
  const [timeMode, setTimeMode] = useState('daily');
  const [productionMetric, setProductionMetric] = useState('production_per_hole');
  const [startDate, setStartDate] = useState('2024-01-01');
  const [endDate, setEndDate] = useState('2024-12-31');
  const [selectedYear, setSelectedYear] = useState('2024');
  const [selectedMonth, setSelectedMonth] = useState('01');
  const [chartType, setChartType] = useState('line');
  const [targetProductivity, setTargetProductivity] = useState(150); // tons per hole
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Advanced UI States
  const [showAdvancedExport, setShowAdvancedExport] = useState(false);
  const [showAdvancedAnalysis, setShowAdvancedAnalysis] = useState(false);
  const [showAIInsights, setShowAIInsights] = useState(false);
  const [aiAnalysisMode, setAiAnalysisMode] = useState('production_optimization');
  const [isAIProcessing, setIsAIProcessing] = useState(false);
  const [exportMenuOpen, setExportMenuOpen] = useState(false);
  const [aiService] = useState(() => new AIService());
  const [aiResults, setAiResults] = useState(null);

  // Data processing
  const processedData = useMemo(() => {
    const parseDate = (dateStr) => {
      const [day, month, year] = dateStr.split('-');
      return new Date(year, month - 1, day);
    };

    // First filter out invalid records
    const validRecords = sampleData.filter(item => {
      const hasValidProduction = item.actual_production !== undefined &&
                                  item.actual_production !== null &&
                                  item.actual_production > 0 &&
                                  !isNaN(item.actual_production);

      const hasValidHoles = item.total_holes !== undefined &&
                            item.total_holes !== null &&
                            item.total_holes > 0 &&
                            !isNaN(item.total_holes);

      return hasValidProduction && hasValidHoles && item.date;
    });

    if (validRecords.length === 0) {
      return [];
    }

    // Group by time period
    const groupedData = {};
    
    validRecords.forEach(record => {
      let key;
      const date = parseDate(record.date);
      
      switch (timeMode) {
        case 'daily':
          key = record.date;
          break;
        case 'monthly':
          key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
          break;
        case 'yearly':
          key = date.getFullYear().toString();
          break;
        default:
          key = record.date;
      }

      if (!groupedData[key]) {
        groupedData[key] = {
          date: key,
          productions: [],
          holes: [],
          productionPerHole: [],
          depths: [],
          diameters: []
        };
      }

      const productionPerHole = record.actual_production / record.total_holes;
      groupedData[key].productions.push(record.actual_production);
      groupedData[key].holes.push(record.total_holes);
      groupedData[key].productionPerHole.push(productionPerHole);
      
      if (record.hole_depth) {
        groupedData[key].depths.push(record.hole_depth);
      }
      if (record.hole_diameter) {
        groupedData[key].diameters.push(record.hole_diameter);
      }
    });

    // Calculate averages and return processed data
    return Object.values(groupedData).map(group => {
      const avgProduction = group.productions.reduce((sum, val) => sum + val, 0) / group.productions.length;
      const avgHoles = group.holes.reduce((sum, val) => sum + val, 0) / group.holes.length;
      const avgProductionPerHole = group.productionPerHole.reduce((sum, val) => sum + val, 0) / group.productionPerHole.length;
      const avgDepth = group.depths.length > 0 
        ? group.depths.reduce((sum, val) => sum + val, 0) / group.depths.length 
        : 0;
      const avgDiameter = group.diameters.length > 0
        ? group.diameters.reduce((sum, val) => sum + val, 0) / group.diameters.length
        : 0;

      // Calculate efficiency metrics
      const efficiency = (avgProductionPerHole / targetProductivity) * 100;
      const productivity = avgProductionPerHole > targetProductivity ? 'high' : 
                          avgProductionPerHole > targetProductivity * 0.8 ? 'medium' : 'low';

      // Calculate hole utilization
      const holeUtilization = Math.min(100, (avgProductionPerHole / (avgDepth * avgDiameter * 0.1)) * 100);

      return {
        date: group.date,
        avgProduction,
        avgHoles,
        productionPerHole: avgProductionPerHole,
        avgDepth,
        avgDiameter,
        efficiency: Math.min(150, efficiency), // Cap at 150%
        productivity,
        holeUtilization: isNaN(holeUtilization) ? 0 : holeUtilization,
        maxProductionPerHole: Math.max(...group.productionPerHole),
        minProductionPerHole: Math.min(...group.productionPerHole),
        totalProduction: group.productions.reduce((sum, val) => sum + val, 0),
        totalHoles: group.holes.reduce((sum, val) => sum + val, 0),
        targetAchieved: avgProductionPerHole >= targetProductivity
      };
    }).sort((a, b) => new Date(a.date) - new Date(b.date));
  }, [sampleData, timeMode, targetProductivity]);

  // Calculate KPIs
  const kpiData = useMemo(() => {
    if (processedData.length === 0) return {
      avgProductionPerHole: 0,
      totalProduction: 0,
      avgEfficiency: 0,
      targetAchievement: 0,
      trend: 0
    };

    const productionPerHoleValues = processedData.map(d => d.productionPerHole);
    const avgProductionPerHole = productionPerHoleValues.reduce((sum, val) => sum + val, 0) / productionPerHoleValues.length;
    const totalProduction = processedData.reduce((sum, d) => sum + d.totalProduction, 0);
    const avgEfficiency = processedData.reduce((sum, d) => sum + d.efficiency, 0) / processedData.length;
    
    const targetAchievedCount = processedData.filter(d => d.targetAchieved).length;
    const targetAchievement = (targetAchievedCount / processedData.length) * 100;

    // Calculate trend
    const halfPoint = Math.floor(productionPerHoleValues.length / 2);
    const firstHalf = productionPerHoleValues.slice(0, halfPoint);
    const secondHalf = productionPerHoleValues.slice(halfPoint);
    
    const firstAvg = firstHalf.reduce((sum, val) => sum + val, 0) / firstHalf.length;
    const secondAvg = secondHalf.reduce((sum, val) => sum + val, 0) / secondHalf.length;
    const trend = ((secondAvg - firstAvg) / firstAvg) * 100;

    return {
      avgProductionPerHole,
      totalProduction,
      avgEfficiency,
      targetAchievement,
      trend
    };
  }, [processedData]);

  // AI Analysis
  const runAIAnalysis = useCallback(async () => {
    if (!processedData.length) return;
    
    setIsAIProcessing(true);
    try {
      const result = await aiService.generateInsights(processedData, 'production_optimization');
      setAiResults(result);
    } catch (error) {
      console.error('AI Analysis Error:', error);
    } finally {
      setIsAIProcessing(false);
    }
  }, [processedData, aiService]);

  // Export function
  const handleExport = useCallback((format) => {
    const filename = `production-per-hole-${new Date().toISOString().split('T')[0]}`;
    
    switch (format) {
      case 'CSV':
        exportUtilities.exportToCSV(processedData, filename);
        break;
      case 'JSON':
        exportUtilities.exportToJSON(processedData, filename);
        break;
      default:
        console.log(`Export format ${format} not yet implemented`);
    }
  }, [processedData]);

  // Time mode options
  const timeModes = [
    { value: 'daily', label: 'Daily', icon: Calendar },
    { value: 'monthly', label: 'Monthly', icon: BarChart3 },
    { value: 'yearly', label: 'Yearly', icon: TrendingUp }
  ];

  // Chart type options
  const chartTypes = [
    { value: 'line', label: 'Line Chart', icon: TrendingUp },
    { value: 'area', label: 'Area Chart', icon: BarChart3 },
    { value: 'bar', label: 'Bar Chart', icon: BarChart3 },
    { value: 'scatter', label: 'Scatter Plot', icon: Target },
    { value: 'composed', label: 'Combined View', icon: Activity }
  ];

  // Production metric options
  const productionMetrics = [
    { value: 'production_per_hole', label: 'Production per Hole', unit: 'tons/hole' },
    { value: 'efficiency', label: 'Drilling Efficiency', unit: '%' },
    { value: 'hole_utilization', label: 'Hole Utilization', unit: '%' }
  ];

  // Get productivity color
  const getProductivityColor = (productivity) => {
    switch (productivity) {
      case 'high': return '#10b981';
      case 'medium': return '#f59e0b';
      case 'low': return '#ef4444';
      default: return '#6b7280';
    }
  };

  // Render chart based on type
  const renderChart = () => {
    const commonProps = {
      data: processedData,
      ref: chartRef
    };

    const gridProps = {
      strokeDasharray: "3 3",
      stroke: isDarkMode ? '#374151' : '#e5e7eb'
    };

    const axisProps = {
      stroke: isDarkMode ? '#9ca3af' : '#6b7280',
      fontSize: 12
    };

    const tooltipProps = {
      contentStyle: {
        backgroundColor: isDarkMode ? '#1f2937' : '#ffffff',
        border: `1px solid ${isDarkMode ? '#374151' : '#e5e7eb'}`,
        borderRadius: '8px',
        color: isDarkMode ? '#f3f4f6' : '#111827'
      }
    };

    switch (chartType) {
      case 'area':
        return (
          <AreaChart {...commonProps}>
            <defs>
              <linearGradient id="productionGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10b981" stopOpacity={0.8}/>
                <stop offset="95%" stopColor="#10b981" stopOpacity={0.1}/>
              </linearGradient>
            </defs>
            <CartesianGrid {...gridProps} />
            <XAxis dataKey="date" {...axisProps} />
            <YAxis {...axisProps} tickFormatter={(value) => `${value.toFixed(0)} t/h`} />
            <Tooltip {...tooltipProps} formatter={(value) => [`${value.toFixed(2)} tons/hole`, 'Production per Hole']} />
            <Legend />
            
            {/* Target line */}
            <Line
              type="monotone"
              dataKey={() => targetProductivity}
              stroke="#f59e0b"
              strokeDasharray="5 5"
              strokeWidth={2}
              dot={false}
              name="Target"
            />
            
            <Area
              type="monotone"
              dataKey="productionPerHole"
              stroke="#10b981"
              fillOpacity={1}
              fill="url(#productionGradient)"
              name="Production per Hole"
              strokeWidth={2}
            />
          </AreaChart>
        );

      case 'line':
        return (
          <LineChart {...commonProps}>
            <CartesianGrid {...gridProps} />
            <XAxis dataKey="date" {...axisProps} />
            <YAxis {...axisProps} tickFormatter={(value) => `${value.toFixed(0)} t/h`} />
            <Tooltip {...tooltipProps} />
            <Legend />
            
            {/* Target line */}
            <Line
              type="monotone"
              dataKey={() => targetProductivity}
              stroke="#f59e0b"
              strokeDasharray="5 5"
              strokeWidth={2}
              dot={false}
              name="Target"
            />
            
            <Line
              type="monotone"
              dataKey="productionPerHole"
              stroke="#10b981"
              strokeWidth={3}
              dot={{ fill: '#10b981', strokeWidth: 2, r: 4 }}
              name="Production per Hole"
            />
            
            <Line
              type="monotone"
              dataKey="maxProductionPerHole"
              stroke="#059669"
              strokeWidth={1}
              strokeDasharray="3 3"
              dot={false}
              name="Max Production"
            />
            
            <Line
              type="monotone"
              dataKey="minProductionPerHole"
              stroke="#ef4444"
              strokeWidth={1}
              strokeDasharray="3 3"
              dot={false}
              name="Min Production"
            />
          </LineChart>
        );

      case 'bar':
        return (
          <BarChart {...commonProps}>
            <CartesianGrid {...gridProps} />
            <XAxis dataKey="date" {...axisProps} />
            <YAxis {...axisProps} tickFormatter={(value) => `${value.toFixed(0)} t/h`} />
            <Tooltip {...tooltipProps} />
            <Legend />
            
            <Bar
              dataKey="productionPerHole"
              fill="#10b981"
              name="Production per Hole"
              radius={[4, 4, 0, 0]}
            />
          </BarChart>
        );

      case 'scatter':
        return (
          <ScatterChart {...commonProps}>
            <CartesianGrid {...gridProps} />
            <XAxis dataKey="avgHoles" name="Holes" unit=" holes" {...axisProps} />
            <YAxis dataKey="productionPerHole" name="Production per Hole" unit=" t/h" {...axisProps} />
            <Tooltip {...tooltipProps} />
            <Scatter
              dataKey="productionPerHole"
              fill="#10b981"
              name="Holes vs Production"
            />
          </ScatterChart>
        );

      case 'composed':
        return (
          <ComposedChart {...commonProps}>
            <CartesianGrid {...gridProps} />
            <XAxis dataKey="date" {...axisProps} />
            <YAxis yAxisId="left" {...axisProps} tickFormatter={(value) => `${value.toFixed(0)} t/h`} />
            <YAxis yAxisId="right" orientation="right" {...axisProps} tickFormatter={(value) => `${value.toFixed(0)}%`} />
            <Tooltip {...tooltipProps} />
            <Legend />
            
            <Bar yAxisId="left" dataKey="productionPerHole" fill="#10b981" opacity={0.6} name="Production per Hole" />
            <Line yAxisId="right" type="monotone" dataKey="efficiency" stroke="#3b82f6" strokeWidth={2} name="Efficiency %" />
          </ComposedChart>
        );

      default:
        return null;
    }
  };

  return (
    <div className={`min-h-screen transition-all duration-500 ${
      isDarkMode
        ? 'bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900'
        : 'bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50'
    }`}>
      
      {/* Unified Header */}
      <UnifiedHeader
        title="Production per Hole Analysis"
        subtitle="Drilling efficiency and productivity optimization insights"
        icon={Drill}
        onAIToggle={() => setShowAIInsights(!showAIInsights)}
        showAI={showAIInsights}
        onExport={() => setExportMenuOpen(!exportMenuOpen)}
        onRefresh={() => window.location.reload()}
        isDarkMode={isDarkMode}
        customActions={
          <div className="flex items-center space-x-2">
            {timeModes.map((mode) => {
              const Icon = mode.icon;
              return (
                <button
                  key={mode.value}
                  onClick={() => setTimeMode(mode.value)}
                  className={`flex items-center space-x-2 px-3 py-2 rounded-xl transition-all ${
                    timeMode === mode.value
                      ? 'bg-white/20 text-white'
                      : 'bg-white/10 text-white/70 hover:bg-white/15'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span className="text-sm">{mode.label}</span>
                </button>
              );
            })}
          </div>
        }
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Productivity Target Control */}
        <div className={`${
          isDarkMode 
            ? 'bg-blue-800/20 border-blue-700' 
            : 'bg-blue-50 border-blue-200'
        } border rounded-2xl p-4 mb-6`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Target className={`h-6 w-6 ${
                isDarkMode ? 'text-blue-400' : 'text-blue-600'
              }`} />
              <div>
                <h3 className={`font-semibold ${
                  isDarkMode ? 'text-blue-400' : 'text-blue-700'
                }`}>
                  Productivity Target
                </h3>
                <p className={`text-sm ${
                  isDarkMode ? 'text-blue-300' : 'text-blue-600'
                }`}>
                  Set production target per hole for efficiency measurement
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <input
                type="number"
                value={targetProductivity}
                onChange={(e) => setTargetProductivity(Number(e.target.value))}
                className={`w-24 px-3 py-2 rounded-lg border text-sm ${
                  isDarkMode
                    ? 'bg-gray-700 border-gray-600 text-white'
                    : 'bg-white border-gray-300 text-gray-900'
                }`}
                min="0"
                max="1000"
              />
              <span className={`text-sm ${
                isDarkMode ? 'text-blue-400' : 'text-blue-700'
              }`}>
                tons/hole
              </span>
            </div>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <KPICard
            title="Avg Production/Hole"
            value={kpiData.avgProductionPerHole.toFixed(2)}
            unit="tons/hole"
            change={`${kpiData.trend > 0 ? '+' : ''}${kpiData.trend.toFixed(1)}%`}
            changeType={kpiData.trend > 0 ? 'positive' : 'negative'}
            icon={Drill}
            isDarkMode={isDarkMode}
          />
          <KPICard
            title="Total Production"
            value={kpiData.totalProduction.toFixed(0)}
            unit="tons"
            change="This period"
            changeType="neutral"
            icon={Factory}
            isDarkMode={isDarkMode}
          />
          <KPICard
            title="Drilling Efficiency"
            value={kpiData.avgEfficiency.toFixed(1)}
            unit="%"
            change={kpiData.avgEfficiency > 100 ? "Above Target" : kpiData.avgEfficiency > 80 ? "Good" : "Below Target"}
            changeType={kpiData.avgEfficiency > 100 ? 'positive' : kpiData.avgEfficiency > 80 ? 'neutral' : 'negative'}
            icon={Target}
            isDarkMode={isDarkMode}
          />
          <KPICard
            title="Target Achievement"
            value={kpiData.targetAchievement.toFixed(1)}
            unit="%"
            change={kpiData.targetAchievement > 80 ? "Excellent" : kpiData.targetAchievement > 60 ? "Good" : "Improvement Needed"}
            changeType={kpiData.targetAchievement > 80 ? 'positive' : kpiData.targetAchievement > 60 ? 'neutral' : 'negative'}
            icon={CheckCircle}
            isDarkMode={isDarkMode}
          />
        </div>

        {/* Main Chart */}
        <div className={`${
          isDarkMode 
            ? 'bg-gray-800/50 border-gray-700' 
            : 'bg-white/90 border-gray-200'
        } backdrop-blur-sm border rounded-2xl p-6 mb-8`}>
          
          {/* Chart Header */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className={`text-xl font-semibold ${
                isDarkMode ? 'text-white' : 'text-gray-900'
              }`}>
                Production per Hole Trend Analysis
              </h3>
              <p className={`text-sm ${
                isDarkMode ? 'text-gray-400' : 'text-gray-600'
              }`}>
                {timeMode.charAt(0).toUpperCase() + timeMode.slice(1)} view • {processedData.length} data points
              </p>
            </div>

            {/* Controls */}
            <div className="flex items-center space-x-2">
              <select
                value={productionMetric}
                onChange={(e) => setProductionMetric(e.target.value)}
                className={`px-3 py-2 rounded-lg border text-sm ${
                  isDarkMode
                    ? 'bg-gray-700 border-gray-600 text-white'
                    : 'bg-white border-gray-300 text-gray-900'
                }`}
              >
                {productionMetrics.map(metric => (
                  <option key={metric.value} value={metric.value}>
                    {metric.label}
                  </option>
                ))}
              </select>
              
              <select
                value={chartType}
                onChange={(e) => setChartType(e.target.value)}
                className={`px-3 py-2 rounded-lg border text-sm ${
                  isDarkMode
                    ? 'bg-gray-700 border-gray-600 text-white'
                    : 'bg-white border-gray-300 text-gray-900'
                }`}
              >
                {chartTypes.map(type => (
                  <option key={type.value} value={type.value}>
                    {type.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Chart */}
          <div className="h-96">
            <ResponsiveContainer width="100%" height="100%">
              {renderChart()}
            </ResponsiveContainer>
          </div>
        </div>

        {/* Performance Overview */}
        <div className={`${
          isDarkMode 
            ? 'bg-gray-800/50 border-gray-700' 
            : 'bg-white/90 border-gray-200'
        } backdrop-blur-sm border rounded-2xl p-6 mb-8`}>
          <h3 className={`text-xl font-semibold mb-4 ${
            isDarkMode ? 'text-white' : 'text-gray-900'
          }`}>
            Performance Distribution
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className={`p-4 rounded-xl ${
              isDarkMode ? 'bg-green-800/20 border-green-700' : 'bg-green-50 border-green-200'
            } border`}>
              <div className="flex items-center space-x-2 mb-2">
                <CheckCircle className="h-5 w-5 text-green-500" />
                <span className={`font-medium ${
                  isDarkMode ? 'text-green-400' : 'text-green-700'
                }`}>
                  High Performance
                </span>
              </div>
              <p className={`text-sm ${
                isDarkMode ? 'text-green-300' : 'text-green-600'
              }`}>
                Production above {targetProductivity} tons/hole
              </p>
              <div className={`mt-2 text-lg font-bold ${
                isDarkMode ? 'text-green-400' : 'text-green-700'
              }`}>
                {processedData.filter(d => d.productivity === 'high').length} records
              </div>
            </div>

            <div className={`p-4 rounded-xl ${
              isDarkMode ? 'bg-yellow-800/20 border-yellow-700' : 'bg-yellow-50 border-yellow-200'
            } border`}>
              <div className="flex items-center space-x-2 mb-2">
                <AlertTriangle className="h-5 w-5 text-yellow-500" />
                <span className={`font-medium ${
                  isDarkMode ? 'text-yellow-400' : 'text-yellow-700'
                }`}>
                  Medium Performance
                </span>
              </div>
              <p className={`text-sm ${
                isDarkMode ? 'text-yellow-300' : 'text-yellow-600'
              }`}>
                Production 80-100% of target
              </p>
              <div className={`mt-2 text-lg font-bold ${
                isDarkMode ? 'text-yellow-400' : 'text-yellow-700'
              }`}>
                {processedData.filter(d => d.productivity === 'medium').length} records
              </div>
            </div>

            <div className={`p-4 rounded-xl ${
              isDarkMode ? 'bg-red-800/20 border-red-700' : 'bg-red-50 border-red-200'
            } border`}>
              <div className="flex items-center space-x-2 mb-2">
                <TrendDown className="h-5 w-5 text-red-500" />
                <span className={`font-medium ${
                  isDarkMode ? 'text-red-400' : 'text-red-700'
                }`}>
                  Low Performance
                </span>
              </div>
              <p className={`text-sm ${
                isDarkMode ? 'text-red-300' : 'text-red-600'
              }`}>
                Production below 80% of target
              </p>
              <div className={`mt-2 text-lg font-bold ${
                isDarkMode ? 'text-red-400' : 'text-red-700'
              }`}>
                {processedData.filter(d => d.productivity === 'low').length} records
              </div>
            </div>
          </div>
        </div>

        {/* AI Insights Trigger */}
        <div className={`${
          isDarkMode 
            ? 'bg-gradient-to-r from-purple-800/50 to-blue-800/50 border-purple-700' 
            : 'bg-gradient-to-r from-purple-100 to-blue-100 border-purple-200'
        } border rounded-2xl p-6 mb-8`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className={`p-3 rounded-xl ${
                isDarkMode ? 'bg-purple-600/20' : 'bg-purple-600/10'
              }`}>
                <Brain className={`h-8 w-8 ${
                  isDarkMode ? 'text-purple-400' : 'text-purple-600'
                }`} />
              </div>
              <div>
                <h3 className={`text-xl font-semibold ${
                  isDarkMode ? 'text-white' : 'text-gray-900'
                }`}>
                  AI Production Optimization
                </h3>
                <p className={`${
                  isDarkMode ? 'text-purple-300' : 'text-purple-700'
                }`}>
                  Optimize drilling patterns and hole configurations for maximum productivity
                </p>
              </div>
            </div>
            <button
              onClick={runAIAnalysis}
              disabled={isAIProcessing}
              className={`flex items-center space-x-2 px-6 py-3 rounded-xl transition-all ${
                isDarkMode
                  ? 'bg-purple-600 hover:bg-purple-700 text-white'
                  : 'bg-purple-600 hover:bg-purple-700 text-white'
              } ${isAIProcessing ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              {isAIProcessing ? (
                <Activity className="h-5 w-5 animate-spin" />
              ) : (
                <Zap className="h-5 w-5" />
              )}
              <span>{isAIProcessing ? 'Analyzing...' : 'Optimize Production'}</span>
            </button>
          </div>

          {/* AI Results Preview */}
          {aiResults && (
            <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
              {aiResults.insights?.slice(0, 3).map((insight, index) => (
                <div
                  key={index}
                  className={`p-4 rounded-xl ${
                    isDarkMode ? 'bg-gray-800/50' : 'bg-white/80'
                  } backdrop-blur-sm`}
                >
                  <div className="flex items-start space-x-3">
                    <div className={`p-2 rounded-lg ${
                      insight.impact === 'high' 
                        ? 'bg-red-100 text-red-600' 
                        : insight.impact === 'medium' 
                        ? 'bg-yellow-100 text-yellow-600' 
                        : 'bg-green-100 text-green-600'
                    }`}>
                      <Lightbulb className="h-4 w-4" />
                    </div>
                    <div>
                      <h4 className={`font-medium ${
                        isDarkMode ? 'text-white' : 'text-gray-900'
                      }`}>
                        {insight.title}
                      </h4>
                      <p className={`text-sm ${
                        isDarkMode ? 'text-gray-300' : 'text-gray-600'
                      }`}>
                        {insight.description}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>

      {/* AI Insights Panel */}
      {showAIInsights && (
        <AIInsightsPanel
          data={processedData}
          analysisType="production_optimization"
          onClose={() => setShowAIInsights(false)}
        />
      )}

      {/* Export Modal */}
      {exportMenuOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className={`${
            isDarkMode ? 'bg-gray-800' : 'bg-white'
          } rounded-2xl shadow-2xl max-w-md w-full p-6`}>
            <div className="flex items-center justify-between mb-6">
              <h3 className={`text-xl font-semibold ${
                isDarkMode ? 'text-white' : 'text-gray-900'
              }`}>
                Export Production Analysis
              </h3>
              <button
                onClick={() => setExportMenuOpen(false)}
                className={`p-2 rounded-lg ${
                  isDarkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-100'
                }`}
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {['CSV', 'JSON', 'PDF', 'Excel'].map((format) => (
                <button
                  key={format}
                  onClick={() => {
                    handleExport(format);
                    setExportMenuOpen(false);
                  }}
                  className={`p-4 rounded-xl border-2 border-dashed transition-all ${
                    isDarkMode
                      ? 'border-gray-600 hover:border-green-500 bg-gray-700 hover:bg-gray-600'
                      : 'border-gray-300 hover:border-green-500 bg-gray-50 hover:bg-gray-100'
                  }`}
                >
                  <Download className="w-6 h-6 mx-auto mb-2" />
                  <span className="block font-medium">Export as {format}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
      
    </div>
  );
};

export default ProductionPerHoleDashboard;
