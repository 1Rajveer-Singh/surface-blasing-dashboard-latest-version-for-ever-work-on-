import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, AreaChart, Area, BarChart, Bar, ScatterChart, Scatter, ComposedChart } from 'recharts';
import { Sun, Moon, Download, TrendingUp, TrendingDown, FileText, BarChart3, Calendar, Database, Brain, Zap, Target, AlertTriangle, CheckCircle, Activity, Lightbulb, Search, MessageSquare, Hammer, Settings, Wrench, X } from 'lucide-react';
import { UnifiedHeader, AIInsightsPanel, KPICard, designSystem, AIService, exportUtilities } from './UnifiedDesignSystem';

const SpecificDrillingDashboard = ({ filteredData, DarkMode }) => {
  // Sample data - in real implementation, this would come from API/CSV
  const sampleData = filteredData || [];

  // Chart reference for export functionality
  const chartRef = React.useRef(null);

  // State management
  const isDarkMode = (!DarkMode);
  const [timeMode, setTimeMode] = useState('daily');
  const [drillingMetric, setDrillingMetric] = useState('specific_drilling');
  const [startDate, setStartDate] = useState('2024-01-01');
  const [endDate, setEndDate] = useState('2024-12-31');
  const [selectedYear, setSelectedYear] = useState('2024');
  const [selectedMonth, setSelectedMonth] = useState('01');
  const [exportMenuOpen, setExportMenuOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [chartType, setChartType] = useState('line');
  const [drillingTarget, setDrillingTarget] = useState(12.5); // m³/m typical target

  // AI related states
  const [showAIInsights, setShowAIInsights] = useState(false);
  const [aiAnalysisMode, setAiAnalysisMode] = useState('drilling_optimization');
  const [isAIProcessing, setIsAIProcessing] = useState(false);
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
      const hasValidDrilling = item.specific_drilling !== undefined &&
                              item.specific_drilling !== null &&
                              item.specific_drilling > 0 &&
                              !isNaN(item.specific_drilling);

      return hasValidDrilling && item.date;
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
          drillingValues: [],
          productions: [],
          holes: [],
          lengths: []
        };
      }

      groupedData[key].drillingValues.push(record.specific_drilling);
      
      if (record.actual_production) {
        groupedData[key].productions.push(record.actual_production);
      }
      if (record.total_holes) {
        groupedData[key].holes.push(record.total_holes);
      }
      if (record.total_drill_length) {
        groupedData[key].lengths.push(record.total_drill_length);
      }
    });

    // Calculate averages and return processed data
    return Object.values(groupedData).map(group => {
      const avgDrilling = group.drillingValues.reduce((sum, val) => sum + val, 0) / group.drillingValues.length;
      const avgProduction = group.productions.length > 0 
        ? group.productions.reduce((sum, val) => sum + val, 0) / group.productions.length 
        : 0;
      const avgHoles = group.holes.length > 0 
        ? group.holes.reduce((sum, val) => sum + val, 0) / group.holes.length 
        : 0;
      const avgLength = group.lengths.length > 0 
        ? group.lengths.reduce((sum, val) => sum + val, 0) / group.lengths.length 
        : 0;

      // Calculate efficiency metrics
      const efficiency = (avgDrilling / drillingTarget) * 100;
      const drillingCategory = avgDrilling > drillingTarget * 1.2 ? 'over' : 
                              avgDrilling > drillingTarget * 0.8 ? 'optimal' : 'under';

      // Calculate drilling intensity (specific drilling per hole)
      const drillingIntensity = avgHoles > 0 ? avgDrilling / avgHoles : 0;

      // Calculate productivity ratio (production per unit drilling)
      const productivityRatio = avgProduction > 0 && avgDrilling > 0 
        ? avgProduction / avgDrilling 
        : 0;

      // Calculate volume metrics
      const volumePerMeter = avgLength > 0 ? avgDrilling / avgLength : 0;

      return {
        date: group.date,
        specificDrilling: avgDrilling,
        avgProduction,
        avgHoles,
        avgLength,
        efficiency: Math.min(200, efficiency), // Cap at 200%
        drillingCategory,
        drillingIntensity,
        productivityRatio,
        volumePerMeter,
        maxDrilling: Math.max(...group.drillingValues),
        minDrilling: Math.min(...group.drillingValues),
        drillingRange: Math.max(...group.drillingValues) - Math.min(...group.drillingValues),
        targetAchieved: Math.abs(avgDrilling - drillingTarget) <= drillingTarget * 0.1,
        drillingTrend: avgDrilling > drillingTarget ? 'above' : avgDrilling < drillingTarget * 0.9 ? 'below' : 'target'
      };
    }).sort((a, b) => new Date(a.date) - new Date(b.date));
  }, [sampleData, timeMode, drillingTarget]);

  // Calculate KPIs
  const kpiData = useMemo(() => {
    if (processedData.length === 0) return {
      avgSpecificDrilling: 0,
      avgEfficiency: 0,
      targetCompliance: 0,
      trend: 0
    };

    const drillingValues = processedData.map(d => d.specificDrilling);
    const avgSpecificDrilling = drillingValues.reduce((sum, val) => sum + val, 0) / drillingValues.length;
    const avgEfficiency = processedData.reduce((sum, d) => sum + d.efficiency, 0) / processedData.length;
    
    const targetCompliantCount = processedData.filter(d => d.targetAchieved).length;
    const targetCompliance = (targetCompliantCount / processedData.length) * 100;

    // Calculate trend
    const halfPoint = Math.floor(drillingValues.length / 2);
    const firstHalf = drillingValues.slice(0, halfPoint);
    const secondHalf = drillingValues.slice(halfPoint);
    
    const firstAvg = firstHalf.reduce((sum, val) => sum + val, 0) / firstHalf.length;
    const secondAvg = secondHalf.reduce((sum, val) => sum + val, 0) / secondHalf.length;
    const trend = ((secondAvg - firstAvg) / firstAvg) * 100;

    return {
      avgSpecificDrilling,
      avgEfficiency,
      targetCompliance,
      trend
    };
  }, [processedData]);

  // AI Analysis
  const runAIAnalysis = useCallback(async () => {
    if (!processedData.length) return;
    
    setIsAIProcessing(true);
    try {
      const result = await aiService.generateInsights(processedData, 'drilling_optimization');
      setAiResults(result);
    } catch (error) {
      console.error('AI Analysis Error:', error);
    } finally {
      setIsAIProcessing(false);
    }
  }, [processedData, aiService]);

  // Export function
  const handleExport = useCallback((format) => {
    const filename = `specific-drilling-${new Date().toISOString().split('T')[0]}`;
    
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

  // Drilling metric options
  const drillingMetrics = [
    { value: 'specific_drilling', label: 'Specific Drilling', unit: 'm³/m' },
    { value: 'efficiency', label: 'Drilling Efficiency', unit: '%' },
    { value: 'intensity', label: 'Drilling Intensity', unit: 'm³/hole' }
  ];

  // Get drilling category color
  const getDrillingCategoryColor = (category) => {
    switch (category) {
      case 'optimal': return '#10b981';
      case 'over': return '#f59e0b';
      case 'under': return '#ef4444';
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
              <linearGradient id="drillingGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.1}/>
              </linearGradient>
            </defs>
            <CartesianGrid {...gridProps} />
            <XAxis dataKey="date" {...axisProps} />
            <YAxis {...axisProps} tickFormatter={(value) => `${value.toFixed(1)} m³/m`} />
            <Tooltip {...tooltipProps} formatter={(value) => [`${value.toFixed(2)} m³/m`, 'Specific Drilling']} />
            <Legend />
            
            {/* Target line */}
            <Line
              type="monotone"
              dataKey={() => drillingTarget}
              stroke="#f59e0b"
              strokeDasharray="5 5"
              strokeWidth={2}
              dot={false}
              name="Target"
            />
            
            <Area
              type="monotone"
              dataKey="specificDrilling"
              stroke="#3b82f6"
              fillOpacity={1}
              fill="url(#drillingGradient)"
              name="Specific Drilling"
              strokeWidth={2}
            />
          </AreaChart>
        );

      case 'line':
        return (
          <LineChart {...commonProps}>
            <CartesianGrid {...gridProps} />
            <XAxis dataKey="date" {...axisProps} />
            <YAxis {...axisProps} tickFormatter={(value) => `${value.toFixed(1)} m³/m`} />
            <Tooltip {...tooltipProps} />
            <Legend />
            
            {/* Target line */}
            <Line
              type="monotone"
              dataKey={() => drillingTarget}
              stroke="#f59e0b"
              strokeDasharray="5 5"
              strokeWidth={2}
              dot={false}
              name="Target"
            />
            
            <Line
              type="monotone"
              dataKey="specificDrilling"
              stroke="#3b82f6"
              strokeWidth={3}
              dot={{ fill: '#3b82f6', strokeWidth: 2, r: 4 }}
              name="Specific Drilling"
            />
            
            <Line
              type="monotone"
              dataKey="maxDrilling"
              stroke="#1d4ed8"
              strokeWidth={1}
              strokeDasharray="3 3"
              dot={false}
              name="Max Drilling"
            />
            
            <Line
              type="monotone"
              dataKey="minDrilling"
              stroke="#ef4444"
              strokeWidth={1}
              strokeDasharray="3 3"
              dot={false}
              name="Min Drilling"
            />
          </LineChart>
        );

      case 'bar':
        return (
          <BarChart {...commonProps}>
            <CartesianGrid {...gridProps} />
            <XAxis dataKey="date" {...axisProps} />
            <YAxis {...axisProps} tickFormatter={(value) => `${value.toFixed(1)} m³/m`} />
            <Tooltip {...tooltipProps} />
            <Legend />
            
            <Bar
              dataKey="specificDrilling"
              fill="#3b82f6"
              name="Specific Drilling"
              radius={[4, 4, 0, 0]}
            />
          </BarChart>
        );

      case 'scatter':
        return (
          <ScatterChart {...commonProps}>
            <CartesianGrid {...gridProps} />
            <XAxis dataKey="avgHoles" name="Holes" unit=" holes" {...axisProps} />
            <YAxis dataKey="specificDrilling" name="Specific Drilling" unit=" m³/m" {...axisProps} />
            <Tooltip {...tooltipProps} />
            <Scatter
              dataKey="efficiency"
              fill="#3b82f6"
              name="Holes vs Drilling"
            />
          </ScatterChart>
        );

      case 'composed':
        return (
          <ComposedChart {...commonProps}>
            <CartesianGrid {...gridProps} />
            <XAxis dataKey="date" {...axisProps} />
            <YAxis yAxisId="left" {...axisProps} tickFormatter={(value) => `${value.toFixed(1)} m³/m`} />
            <YAxis yAxisId="right" orientation="right" {...axisProps} tickFormatter={(value) => `${value.toFixed(0)}%`} />
            <Tooltip {...tooltipProps} />
            <Legend />
            
            <Bar yAxisId="left" dataKey="specificDrilling" fill="#3b82f6" opacity={0.6} name="Specific Drilling" />
            <Line yAxisId="right" type="monotone" dataKey="efficiency" stroke="#10b981" strokeWidth={2} name="Efficiency %" />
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
        : 'bg-gradient-to-br from-blue-50 via-indigo-50 to-cyan-50'
    }`}>
      
      {/* Unified Header */}
      <UnifiedHeader
        title="Specific Drilling Analysis"
        subtitle="Drilling volume optimization and efficiency insights"
        icon={Hammer}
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
        
        {/* Drilling Target Control */}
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
                  Drilling Target
                </h3>
                <p className={`text-sm ${
                  isDarkMode ? 'text-blue-300' : 'text-blue-600'
                }`}>
                  Set specific drilling target for efficiency measurement
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <input
                type="number"
                value={drillingTarget}
                onChange={(e) => setDrillingTarget(Number(e.target.value))}
                className={`w-24 px-3 py-2 rounded-lg border text-sm ${
                  isDarkMode
                    ? 'bg-gray-700 border-gray-600 text-white'
                    : 'bg-white border-gray-300 text-gray-900'
                }`}
                min="0"
                max="50"
                step="0.1"
              />
              <span className={`text-sm ${
                isDarkMode ? 'text-blue-400' : 'text-blue-700'
              }`}>
                m³/m
              </span>
            </div>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <KPICard
            title="Avg Specific Drilling"
            value={kpiData.avgSpecificDrilling.toFixed(2)}
            unit="m³/m"
            change={`${kpiData.trend > 0 ? '+' : ''}${kpiData.trend.toFixed(1)}%`}
            changeType={kpiData.trend > 0 ? 'positive' : 'negative'}
            icon={Hammer}
            isDarkMode={isDarkMode}
          />
          <KPICard
            title="Drilling Efficiency"
            value={kpiData.avgEfficiency.toFixed(1)}
            unit="%"
            change={kpiData.avgEfficiency > 100 ? "Above Target" : kpiData.avgEfficiency > 90 ? "Good" : "Below Target"}
            changeType={kpiData.avgEfficiency > 100 ? 'positive' : kpiData.avgEfficiency > 90 ? 'neutral' : 'negative'}
            icon={Target}
            isDarkMode={isDarkMode}
          />
          <KPICard
            title="Target Compliance"
            value={kpiData.targetCompliance.toFixed(1)}
            unit="%"
            change={kpiData.targetCompliance > 80 ? "Excellent" : kpiData.targetCompliance > 60 ? "Good" : "Needs Improvement"}
            changeType={kpiData.targetCompliance > 80 ? 'positive' : kpiData.targetCompliance > 60 ? 'neutral' : 'negative'}
            icon={CheckCircle}
            isDarkMode={isDarkMode}
          />
          <KPICard
            title="Data Points"
            value={processedData.length.toString()}
            unit="records"
            change="This period"
            changeType="neutral"
            icon={Database}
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
                Specific Drilling Trend Analysis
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
                value={drillingMetric}
                onChange={(e) => setDrillingMetric(e.target.value)}
                className={`px-3 py-2 rounded-lg border text-sm ${
                  isDarkMode
                    ? 'bg-gray-700 border-gray-600 text-white'
                    : 'bg-white border-gray-300 text-gray-900'
                }`}
              >
                {drillingMetrics.map(metric => (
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

        {/* Drilling Category Distribution */}
        <div className={`${
          isDarkMode 
            ? 'bg-gray-800/50 border-gray-700' 
            : 'bg-white/90 border-gray-200'
        } backdrop-blur-sm border rounded-2xl p-6 mb-8`}>
          <h3 className={`text-xl font-semibold mb-4 ${
            isDarkMode ? 'text-white' : 'text-gray-900'
          }`}>
            Drilling Performance Distribution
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
                  Optimal Drilling
                </span>
              </div>
              <p className={`text-sm ${
                isDarkMode ? 'text-green-300' : 'text-green-600'
              }`}>
                Within ±20% of target ({drillingTarget} m³/m)
              </p>
              <div className={`mt-2 text-lg font-bold ${
                isDarkMode ? 'text-green-400' : 'text-green-700'
              }`}>
                {processedData.filter(d => d.drillingCategory === 'optimal').length} records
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
                  Over Drilling
                </span>
              </div>
              <p className={`text-sm ${
                isDarkMode ? 'text-yellow-300' : 'text-yellow-600'
              }`}>
                Above +20% of target
              </p>
              <div className={`mt-2 text-lg font-bold ${
                isDarkMode ? 'text-yellow-400' : 'text-yellow-700'
              }`}>
                {processedData.filter(d => d.drillingCategory === 'over').length} records
              </div>
            </div>

            <div className={`p-4 rounded-xl ${
              isDarkMode ? 'bg-red-800/20 border-red-700' : 'bg-red-50 border-red-200'
            } border`}>
              <div className="flex items-center space-x-2 mb-2">
                <TrendingDown className="h-5 w-5 text-red-500" />
                <span className={`font-medium ${
                  isDarkMode ? 'text-red-400' : 'text-red-700'
                }`}>
                  Under Drilling
                </span>
              </div>
              <p className={`text-sm ${
                isDarkMode ? 'text-red-300' : 'text-red-600'
              }`}>
                Below -20% of target
              </p>
              <div className={`mt-2 text-lg font-bold ${
                isDarkMode ? 'text-red-400' : 'text-red-700'
              }`}>
                {processedData.filter(d => d.drillingCategory === 'under').length} records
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
                  AI Drilling Optimization
                </h3>
                <p className={`${
                  isDarkMode ? 'text-purple-300' : 'text-purple-700'
                }`}>
                  Optimize drilling parameters for maximum efficiency and cost reduction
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
              <span>{isAIProcessing ? 'Optimizing...' : 'Optimize Drilling'}</span>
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
          analysisType="drilling_optimization"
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
                Export Drilling Analysis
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
                      ? 'border-gray-600 hover:border-blue-500 bg-gray-700 hover:bg-gray-600'
                      : 'border-gray-300 hover:border-blue-500 bg-gray-50 hover:bg-gray-100'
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

export default SpecificDrillingDashboard;
