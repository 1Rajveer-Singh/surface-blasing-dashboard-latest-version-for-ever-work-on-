import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, AreaChart, Area, BarChart, Bar, ScatterChart, Scatter, ComposedChart } from 'recharts';
import { Sun, Moon, Download, TrendingUp, TrendingDown, FileText, BarChart3, Calendar, Database, Brain, Zap, Target, AlertTriangle, CheckCircle, Activity, Lightbulb, Search, MessageSquare, Shield, Wind, Mountain, X } from 'lucide-react';
import { UnifiedHeader, AIInsightsPanel, KPICard, designSystem, AIService, exportUtilities } from './UnifiedDesignSystem';

const FlyrockDashboard = ({ filteredData, DarkMode }) => {
  // Sample data - in real implementation, this would come from API/CSV
  const sampleData = filteredData || [];

  // Chart reference for export functionality
  const chartRef = React.useRef(null);

  // State management
  const isDarkMode = (!DarkMode);
  const [timeMode, setTimeMode] = useState('daily');
  const [analysisType, setAnalysisType] = useState('distance');
  const [startDate, setStartDate] = useState('2024-01-01');
  const [endDate, setEndDate] = useState('2024-12-31');
  const [selectedYear, setSelectedYear] = useState('2024');
  const [selectedMonth, setSelectedMonth] = useState('01');
  const [exportMenuOpen, setExportMenuOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [chartType, setChartType] = useState('area');
  const [safetyThreshold, setSafetyThreshold] = useState(200); // meters

  // AI related states
  const [showAIInsights, setShowAIInsights] = useState(false);
  const [aiAnalysisMode, setAiAnalysisMode] = useState('flyrock_safety');
  const [isAIProcessing, setIsAIProcessing] = useState(false);
  const [aiService] = useState(() => new AIService());
  const [aiResults, setAiResults] = useState(null);

  // Data processing
  const processedData = useMemo(() => {
    const parseDate = (dateStr) => {
      const [day, month, year] = dateStr.split('-');
      return new Date(year, month - 1, day);
    };

    // First filter out invalid records - using flyrock_distance field
    const validRecords = sampleData.filter(item => {
      const hasValidFlyrock = item.flyrock_distance !== undefined &&
                              item.flyrock_distance !== null &&
                              item.flyrock_distance >= 0 &&
                              !isNaN(item.flyrock_distance);

      const hasValidBlastData = item.total_holes !== undefined &&
                                 item.total_holes !== null &&
                                 item.total_holes > 0 &&
                                 !isNaN(item.total_holes);

      return hasValidFlyrock && hasValidBlastData && item.date;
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
          flyrockDistances: [],
          blastCounts: [],
          safetyViolations: 0,
          totalBlasts: 0
        };
      }

      groupedData[key].flyrockDistances.push(record.flyrock_distance);
      groupedData[key].blastCounts.push(record.total_holes || 1);
      groupedData[key].totalBlasts += 1;
      
      // Count safety violations (flyrock beyond threshold)
      if (record.flyrock_distance > safetyThreshold) {
        groupedData[key].safetyViolations += 1;
      }
    });

    // Calculate averages and return processed data
    return Object.values(groupedData).map(group => {
      const avgFlyrockDistance = group.flyrockDistances.reduce((sum, val) => sum + val, 0) / group.flyrockDistances.length;
      const maxFlyrockDistance = Math.max(...group.flyrockDistances);
      const minFlyrockDistance = Math.min(...group.flyrockDistances);
      const avgBlastSize = group.blastCounts.reduce((sum, val) => sum + val, 0) / group.blastCounts.length;
      
      // Calculate safety metrics
      const safetyScore = Math.max(0, 100 - ((group.safetyViolations / group.totalBlasts) * 100));
      const riskLevel = avgFlyrockDistance > safetyThreshold ? 'high' : 
                       avgFlyrockDistance > safetyThreshold * 0.8 ? 'medium' : 'low';

      // Calculate variability
      const variance = group.flyrockDistances.reduce((sum, val) => sum + Math.pow(val - avgFlyrockDistance, 2), 0) / group.flyrockDistances.length;
      const variability = Math.sqrt(variance);

      return {
        date: group.date,
        avgFlyrockDistance,
        maxFlyrockDistance,
        minFlyrockDistance,
        avgBlastSize,
        safetyViolations: group.safetyViolations,
        totalBlasts: group.totalBlasts,
        safetyScore,
        riskLevel,
        variability,
        safetyThreshold,
        exceedsThreshold: avgFlyrockDistance > safetyThreshold
      };
    }).sort((a, b) => new Date(a.date) - new Date(b.date));
  }, [sampleData, timeMode, safetyThreshold]);

  // Calculate KPIs
  const kpiData = useMemo(() => {
    if (processedData.length === 0) return {
      avgFlyrockDistance: 0,
      maxFlyrockDistance: 0,
      safetyScore: 100,
      totalViolations: 0,
      riskTrend: 0
    };

    const flyrockDistances = processedData.map(d => d.avgFlyrockDistance);
    const avgFlyrockDistance = flyrockDistances.reduce((sum, val) => sum + val, 0) / flyrockDistances.length;
    const maxFlyrockDistance = Math.max(...processedData.map(d => d.maxFlyrockDistance));
    const totalViolations = processedData.reduce((sum, d) => sum + d.safetyViolations, 0);
    const totalBlasts = processedData.reduce((sum, d) => sum + d.totalBlasts, 0);
    const safetyScore = Math.max(0, 100 - ((totalViolations / totalBlasts) * 100));

    // Calculate risk trend
    const halfPoint = Math.floor(flyrockDistances.length / 2);
    const firstHalf = flyrockDistances.slice(0, halfPoint);
    const secondHalf = flyrockDistances.slice(halfPoint);
    
    const firstAvg = firstHalf.reduce((sum, val) => sum + val, 0) / firstHalf.length;
    const secondAvg = secondHalf.reduce((sum, val) => sum + val, 0) / secondHalf.length;
    const riskTrend = ((secondAvg - firstAvg) / firstAvg) * 100;

    return {
      avgFlyrockDistance,
      maxFlyrockDistance,
      safetyScore,
      totalViolations,
      riskTrend
    };
  }, [processedData]);

  // AI Analysis
  const runAIAnalysis = useCallback(async () => {
    if (!processedData.length) return;
    
    setIsAIProcessing(true);
    try {
      const result = await aiService.generateInsights(processedData, 'flyrock_safety');
      setAiResults(result);
    } catch (error) {
      console.error('AI Analysis Error:', error);
    } finally {
      setIsAIProcessing(false);
    }
  }, [processedData, aiService]);

  // Export function
  const handleExport = useCallback((format) => {
    const filename = `flyrock-safety-analysis-${new Date().toISOString().split('T')[0]}`;
    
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
    { value: 'area', label: 'Area Chart', icon: BarChart3 },
    { value: 'line', label: 'Line Chart', icon: TrendingUp },
    { value: 'scatter', label: 'Safety Plot', icon: Target },
    { value: 'composed', label: 'Risk Analysis', icon: Shield }
  ];

  // Risk level colors
  const getRiskColor = (riskLevel) => {
    switch (riskLevel) {
      case 'high': return '#ef4444';
      case 'medium': return '#f59e0b';
      case 'low': return '#10b981';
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
              <linearGradient id="flyrockGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#ef4444" stopOpacity={0.8}/>
                <stop offset="95%" stopColor="#ef4444" stopOpacity={0.1}/>
              </linearGradient>
              <linearGradient id="safetyGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10b981" stopOpacity={0.8}/>
                <stop offset="95%" stopColor="#10b981" stopOpacity={0.1}/>
              </linearGradient>
            </defs>
            <CartesianGrid {...gridProps} />
            <XAxis dataKey="date" {...axisProps} />
            <YAxis {...axisProps} tickFormatter={(value) => `${value} m`} />
            <Tooltip {...tooltipProps} formatter={(value) => [`${value.toFixed(1)} m`, 'Flyrock Distance']} />
            <Legend />
            
            {/* Safety threshold line */}
            <Area
              type="monotone"
              dataKey="safetyThreshold"
              stroke="#f59e0b"
              fill="transparent"
              strokeDasharray="5 5"
              strokeWidth={2}
              name="Safety Threshold"
            />
            
            <Area
              type="monotone"
              dataKey="avgFlyrockDistance"
              stroke="#ef4444"
              fillOpacity={1}
              fill="url(#flyrockGradient)"
              name="Avg Flyrock Distance"
              strokeWidth={2}
            />
          </AreaChart>
        );

      case 'line':
        return (
          <LineChart {...commonProps}>
            <CartesianGrid {...gridProps} />
            <XAxis dataKey="date" {...axisProps} />
            <YAxis {...axisProps} tickFormatter={(value) => `${value} m`} />
            <Tooltip {...tooltipProps} />
            <Legend />
            
            <Line
              type="monotone"
              dataKey="safetyThreshold"
              stroke="#f59e0b"
              strokeDasharray="5 5"
              strokeWidth={2}
              dot={false}
              name="Safety Threshold"
            />
            
            <Line
              type="monotone"
              dataKey="avgFlyrockDistance"
              stroke="#ef4444"
              strokeWidth={3}
              dot={{ fill: '#ef4444', strokeWidth: 2, r: 4 }}
              name="Avg Flyrock"
            />
            
            <Line
              type="monotone"
              dataKey="maxFlyrockDistance"
              stroke="#dc2626"
              strokeWidth={2}
              dot={false}
              name="Max Flyrock"
            />
            
            <Line
              type="monotone"
              dataKey="minFlyrockDistance"
              stroke="#10b981"
              strokeWidth={1}
              strokeDasharray="3 3"
              dot={false}
              name="Min Flyrock"
            />
          </LineChart>
        );

      case 'scatter':
        return (
          <ScatterChart {...commonProps}>
            <CartesianGrid {...gridProps} />
            <XAxis dataKey="avgBlastSize" name="Blast Size" unit=" holes" {...axisProps} />
            <YAxis dataKey="avgFlyrockDistance" name="Flyrock Distance" unit=" m" {...axisProps} />
            <Tooltip {...tooltipProps} />
            <Scatter
              dataKey="avgFlyrockDistance"
              fill="#ef4444"
              name="Blast Size vs Flyrock"
            />
          </ScatterChart>
        );

      case 'composed':
        return (
          <ComposedChart {...commonProps}>
            <CartesianGrid {...gridProps} />
            <XAxis dataKey="date" {...axisProps} />
            <YAxis yAxisId="left" {...axisProps} tickFormatter={(value) => `${value} m`} />
            <YAxis yAxisId="right" orientation="right" {...axisProps} tickFormatter={(value) => `${value}%`} />
            <Tooltip {...tooltipProps} />
            <Legend />
            
            <Bar yAxisId="left" dataKey="avgFlyrockDistance" fill="#ef4444" opacity={0.6} name="Flyrock Distance" />
            <Line yAxisId="right" type="monotone" dataKey="safetyScore" stroke="#10b981" strokeWidth={2} name="Safety Score %" />
            <Line yAxisId="left" type="monotone" dataKey="safetyThreshold" stroke="#f59e0b" strokeDasharray="5 5" strokeWidth={2} name="Safety Threshold" />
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
        : 'bg-gradient-to-br from-red-50 via-orange-50 to-yellow-50'
    }`}>
      
      {/* Unified Header */}
      <UnifiedHeader
        title="Flyrock Safety Analysis"
        subtitle="Blast safety monitoring and risk assessment dashboard"
        icon={Shield}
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
        
        {/* Safety Threshold Control */}
        <div className={`${
          isDarkMode 
            ? 'bg-yellow-800/20 border-yellow-700' 
            : 'bg-yellow-50 border-yellow-200'
        } border rounded-2xl p-4 mb-6`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <AlertTriangle className={`h-6 w-6 ${
                isDarkMode ? 'text-yellow-400' : 'text-yellow-600'
              }`} />
              <div>
                <h3 className={`font-semibold ${
                  isDarkMode ? 'text-yellow-400' : 'text-yellow-700'
                }`}>
                  Safety Threshold
                </h3>
                <p className={`text-sm ${
                  isDarkMode ? 'text-yellow-300' : 'text-yellow-600'
                }`}>
                  Maximum allowable flyrock distance
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <input
                type="number"
                value={safetyThreshold}
                onChange={(e) => setSafetyThreshold(Number(e.target.value))}
                className={`w-20 px-3 py-2 rounded-lg border text-sm ${
                  isDarkMode
                    ? 'bg-gray-700 border-gray-600 text-white'
                    : 'bg-white border-gray-300 text-gray-900'
                }`}
                min="0"
                max="1000"
              />
              <span className={`text-sm ${
                isDarkMode ? 'text-yellow-400' : 'text-yellow-700'
              }`}>
                meters
              </span>
            </div>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <KPICard
            title="Avg Flyrock Distance"
            value={kpiData.avgFlyrockDistance.toFixed(1)}
            unit="m"
            change={`${kpiData.riskTrend > 0 ? '+' : ''}${kpiData.riskTrend.toFixed(1)}%`}
            changeType={kpiData.riskTrend > 0 ? 'negative' : 'positive'}
            icon={Wind}
            isDarkMode={isDarkMode}
          />
          <KPICard
            title="Max Flyrock Distance"
            value={kpiData.maxFlyrockDistance.toFixed(1)}
            unit="m"
            change={kpiData.maxFlyrockDistance > safetyThreshold ? "Above Threshold" : "Within Limits"}
            changeType={kpiData.maxFlyrockDistance > safetyThreshold ? 'negative' : 'positive'}
            icon={Mountain}
            isDarkMode={isDarkMode}
          />
          <KPICard
            title="Safety Score"
            value={kpiData.safetyScore.toFixed(1)}
            unit="%"
            change={kpiData.safetyScore > 95 ? "Excellent" : kpiData.safetyScore > 85 ? "Good" : "Needs Improvement"}
            changeType={kpiData.safetyScore > 95 ? 'positive' : kpiData.safetyScore > 85 ? 'neutral' : 'negative'}
            icon={Shield}
            isDarkMode={isDarkMode}
          />
          <KPICard
            title="Safety Violations"
            value={kpiData.totalViolations}
            unit="incidents"
            change={kpiData.totalViolations === 0 ? "Zero violations" : "Action required"}
            changeType={kpiData.totalViolations === 0 ? 'positive' : 'negative'}
            icon={AlertTriangle}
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
                Flyrock Safety Trend Analysis
              </h3>
              <p className={`text-sm ${
                isDarkMode ? 'text-gray-400' : 'text-gray-600'
              }`}>
                {timeMode.charAt(0).toUpperCase() + timeMode.slice(1)} view • {processedData.length} data points
              </p>
            </div>

            {/* Chart Type Selector */}
            <div className="flex items-center space-x-2">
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

        {/* Safety Status Grid */}
        <div className={`${
          isDarkMode 
            ? 'bg-gray-800/50 border-gray-700' 
            : 'bg-white/90 border-gray-200'
        } backdrop-blur-sm border rounded-2xl p-6 mb-8`}>
          <h3 className={`text-xl font-semibold mb-4 ${
            isDarkMode ? 'text-white' : 'text-gray-900'
          }`}>
            Safety Status Overview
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
                  Low Risk Zone
                </span>
              </div>
              <p className={`text-sm ${
                isDarkMode ? 'text-green-300' : 'text-green-600'
              }`}>
                Flyrock distance {"<"} {Math.round(safetyThreshold * 0.6)}m - Safe operations
              </p>
              <div className={`mt-2 text-lg font-bold ${
                isDarkMode ? 'text-green-400' : 'text-green-700'
              }`}>
                {processedData.filter(d => d.avgFlyrockDistance < safetyThreshold * 0.6).length} records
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
                  Medium Risk Zone
                </span>
              </div>
              <p className={`text-sm ${
                isDarkMode ? 'text-yellow-300' : 'text-yellow-600'
              }`}>
                Flyrock distance {Math.round(safetyThreshold * 0.6)}m - {safetyThreshold}m - Caution needed
              </p>
              <div className={`mt-2 text-lg font-bold ${
                isDarkMode ? 'text-yellow-400' : 'text-yellow-700'
              }`}>
                {processedData.filter(d => d.avgFlyrockDistance >= safetyThreshold * 0.6 && d.avgFlyrockDistance <= safetyThreshold).length} records
              </div>
            </div>

            <div className={`p-4 rounded-xl ${
              isDarkMode ? 'bg-red-800/20 border-red-700' : 'bg-red-50 border-red-200'
            } border`}>
              <div className="flex items-center space-x-2 mb-2">
                <AlertTriangle className="h-5 w-5 text-red-500" />
                <span className={`font-medium ${
                  isDarkMode ? 'text-red-400' : 'text-red-700'
                }`}>
                  High Risk Zone
                </span>
              </div>
              <p className={`text-sm ${
                isDarkMode ? 'text-red-300' : 'text-red-600'
              }`}>
                Flyrock distance {">"} {safetyThreshold}m - Immediate action required
              </p>
              <div className={`mt-2 text-lg font-bold ${
                isDarkMode ? 'text-red-400' : 'text-red-700'
              }`}>
                {processedData.filter(d => d.avgFlyrockDistance > safetyThreshold).length} records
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
                  AI Safety Optimization
                </h3>
                <p className={`${
                  isDarkMode ? 'text-purple-300' : 'text-purple-700'
                }`}>
                  Predict and prevent flyrock incidents with AI insights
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
              <span>{isAIProcessing ? 'Analyzing...' : 'Safety Analysis'}</span>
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
          analysisType="flyrock_safety"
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
                Export Safety Analysis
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
                      ? 'border-gray-600 hover:border-red-500 bg-gray-700 hover:bg-gray-600'
                      : 'border-gray-300 hover:border-red-500 bg-gray-50 hover:bg-gray-100'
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

export default FlyrockDashboard;
