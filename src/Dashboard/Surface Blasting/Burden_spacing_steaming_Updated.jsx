import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line, AreaChart, Area, ScatterChart, Scatter, ComposedChart } from 'recharts';
import { Sun, Moon, Download, TrendingUp, TrendingDown, FileText, BarChart3, Calendar, Database, Brain, Zap, Target, AlertTriangle, CheckCircle, Activity, Lightbulb, Search, MessageSquare, Layers, Ruler, Settings, X } from 'lucide-react';
import { UnifiedHeader, AIInsightsPanel, KPICard, designSystem, AIService, exportUtilities } from './UnifiedDesignSystem';

const BurdenSpacingStemmingDashboard = ({ filteredData, DarkMode }) => {
  // Sample data - in real implementation, this would come from API/CSV
  const sampleData = filteredData || [];

  // Chart reference for export functionality
  const chartRef = React.useRef(null);

  // State management
  const isDarkMode = (!DarkMode);
  const [timeMode, setTimeMode] = useState('daily');
  const [burdenMetric, setBurdenMetric] = useState('burden');
  const [startDate, setStartDate] = useState('2024-01-01');
  const [endDate, setEndDate] = useState('2024-12-31');
  const [selectedYear, setSelectedYear] = useState('2024');
  const [selectedMonth, setSelectedMonth] = useState('01');
  const [exportMenuOpen, setExportMenuOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [chartType, setChartType] = useState('bar');
  const [activeBars, setActiveBars] = useState({
    burden: true,
    spacing: true,
    stemming: true
  });

  // Optimization targets
  const [targetBurden, setTargetBurden] = useState(4.5);
  const [targetSpacing, setTargetSpacing] = useState(5.0);
  const [targetStemming, setTargetStemming] = useState(3.0);

  // AI related states
  const [showAIInsights, setShowAIInsights] = useState(false);
  const [aiAnalysisMode, setAiAnalysisMode] = useState('pattern_optimization');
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
      const hasValidBurden = item.burden !== undefined &&
                            item.burden !== null &&
                            item.burden > 0 &&
                            !isNaN(item.burden);

      const hasValidSpacing = item.spacing !== undefined &&
                             item.spacing !== null &&
                             item.spacing > 0 &&
                             !isNaN(item.spacing);

      const hasValidStemming = (item.sremming_length !== undefined &&
                               item.sremming_length !== null &&
                               !isNaN(item.sremming_length)) ||
                              (item.stemming_length !== undefined &&
                               item.stemming_length !== null &&
                               !isNaN(item.stemming_length));

      return hasValidBurden && hasValidSpacing && hasValidStemming && item.blastdate;
    });

    if (validRecords.length === 0) {
      return [];
    }

    // Group by time period
    const groupedData = {};
    
    validRecords.forEach(record => {
      let key;
      const date = parseDate(record.blastdate);
      
      switch (timeMode) {
        case 'daily':
          key = record.blastdate;
          break;
        case 'monthly':
          key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
          break;
        case 'yearly':
          key = date.getFullYear().toString();
          break;
        default:
          key = record.blastdate;
      }

      if (!groupedData[key]) {
        groupedData[key] = {
          date: key,
          burdens: [],
          spacings: [],
          stemmings: [],
          productions: []
        };
      }

      groupedData[key].burdens.push(record.burden);
      groupedData[key].spacings.push(record.spacing);
      // Handle both field names for stemming
      const stemmingValue = record.sremming_length || record.stemming_length;
      if (stemmingValue) {
        groupedData[key].stemmings.push(stemmingValue);
      }
      
      if (record.actual_production) {
        groupedData[key].productions.push(record.actual_production);
      }
    });

    // Calculate averages and return processed data
    return Object.values(groupedData).map(group => {
      const avgBurden = group.burdens.reduce((sum, val) => sum + val, 0) / group.burdens.length;
      const avgSpacing = group.spacings.reduce((sum, val) => sum + val, 0) / group.spacings.length;
      const avgStemming = group.stemmings.length > 0 
        ? group.stemmings.reduce((sum, val) => sum + val, 0) / group.stemmings.length 
        : 0;
      const avgProduction = group.productions.length > 0
        ? group.productions.reduce((sum, val) => sum + val, 0) / group.productions.length
        : 0;

      // Calculate optimization metrics
      const burdenEfficiency = (avgBurden / targetBurden) * 100;
      const spacingEfficiency = (avgSpacing / targetSpacing) * 100;
      const stemmingEfficiency = avgStemming > 0 ? (avgStemming / targetStemming) * 100 : 0;

      // Calculate pattern optimization score
      const patternScore = Math.min(100, (
        Math.min(100, Math.abs(100 - Math.abs(burdenEfficiency - 100))) +
        Math.min(100, Math.abs(100 - Math.abs(spacingEfficiency - 100))) +
        Math.min(100, Math.abs(100 - Math.abs(stemmingEfficiency - 100)))
      ) / 3);

      // Calculate B/S ratio (Burden to Spacing ratio)
      const bsRatio = avgSpacing > 0 ? avgBurden / avgSpacing : 0;
      const optimalBSRatio = 0.8; // Typical optimal ratio
      const bsOptimality = Math.max(0, 100 - Math.abs(bsRatio - optimalBSRatio) * 100);

      return {
        date: group.date,
        burden: avgBurden,
        spacing: avgSpacing,
        stemming: avgStemming,
        production: avgProduction,
        burdenEfficiency: Math.min(150, burdenEfficiency),
        spacingEfficiency: Math.min(150, spacingEfficiency),
        stemmingEfficiency: Math.min(150, stemmingEfficiency),
        patternScore,
        bsRatio,
        bsOptimality,
        maxBurden: Math.max(...group.burdens),
        minBurden: Math.min(...group.burdens),
        maxSpacing: Math.max(...group.spacings),
        minSpacing: Math.min(...group.spacings),
        maxStemming: group.stemmings.length > 0 ? Math.max(...group.stemmings) : 0,
        minStemming: group.stemmings.length > 0 ? Math.min(...group.stemmings) : 0,
        targetCompliance: {
          burden: Math.abs(avgBurden - targetBurden) <= targetBurden * 0.1,
          spacing: Math.abs(avgSpacing - targetSpacing) <= targetSpacing * 0.1,
          stemming: Math.abs(avgStemming - targetStemming) <= targetStemming * 0.1
        }
      };
    }).sort((a, b) => new Date(a.date) - new Date(b.date));
  }, [sampleData, timeMode, targetBurden, targetSpacing, targetStemming]);

  // Calculate KPIs
  const kpiData = useMemo(() => {
    if (processedData.length === 0) return {
      avgBurden: 0,
      avgSpacing: 0,
      avgStemming: 0,
      avgPatternScore: 0,
      trend: 0
    };

    const avgBurden = processedData.reduce((sum, d) => sum + d.burden, 0) / processedData.length;
    const avgSpacing = processedData.reduce((sum, d) => sum + d.spacing, 0) / processedData.length;
    const avgStemming = processedData.reduce((sum, d) => sum + d.stemming, 0) / processedData.length;
    const avgPatternScore = processedData.reduce((sum, d) => sum + d.patternScore, 0) / processedData.length;

    // Calculate compliance
    const totalCompliance = processedData.reduce((sum, d) => {
      const compliance = Object.values(d.targetCompliance).filter(Boolean).length / 3;
      return sum + compliance;
    }, 0);
    const complianceRate = (totalCompliance / processedData.length) * 100;

    // Calculate trend
    const halfPoint = Math.floor(processedData.length / 2);
    const firstHalf = processedData.slice(0, halfPoint);
    const secondHalf = processedData.slice(halfPoint);
    
    const firstAvgScore = firstHalf.reduce((sum, d) => sum + d.patternScore, 0) / firstHalf.length;
    const secondAvgScore = secondHalf.reduce((sum, d) => sum + d.patternScore, 0) / secondHalf.length;
    const trend = ((secondAvgScore - firstAvgScore) / firstAvgScore) * 100;

    return {
      avgBurden,
      avgSpacing,
      avgStemming,
      avgPatternScore,
      complianceRate,
      trend
    };
  }, [processedData]);

  // AI Analysis
  const runAIAnalysis = useCallback(async () => {
    if (!processedData.length) return;
    
    setIsAIProcessing(true);
    try {
      const result = await aiService.generateInsights(processedData, 'pattern_optimization');
      setAiResults(result);
    } catch (error) {
      console.error('AI Analysis Error:', error);
    } finally {
      setIsAIProcessing(false);
    }
  }, [processedData, aiService]);

  // Export function
  const handleExport = useCallback((format) => {
    const filename = `burden-spacing-stemming-${new Date().toISOString().split('T')[0]}`;
    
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
    { value: 'bar', label: 'Bar Chart', icon: BarChart3 },
    { value: 'line', label: 'Line Chart', icon: TrendingUp },
    { value: 'area', label: 'Area Chart', icon: BarChart3 },
    { value: 'scatter', label: 'Scatter Plot', icon: Target },
    { value: 'composed', label: 'Combined View', icon: Activity }
  ];

  // Get compliance color
  const getComplianceColor = (isCompliant) => {
    return isCompliant ? '#10b981' : '#ef4444';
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
              <linearGradient id="burdenGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.1}/>
              </linearGradient>
              <linearGradient id="spacingGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10b981" stopOpacity={0.8}/>
                <stop offset="95%" stopColor="#10b981" stopOpacity={0.1}/>
              </linearGradient>
              <linearGradient id="stemmingGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.8}/>
                <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.1}/>
              </linearGradient>
            </defs>
            <CartesianGrid {...gridProps} />
            <XAxis dataKey="date" {...axisProps} />
            <YAxis {...axisProps} tickFormatter={(value) => `${value.toFixed(1)}m`} />
            <Tooltip {...tooltipProps} />
            <Legend />
            
            {activeBars.burden && (
              <Area
                type="monotone"
                dataKey="burden"
                stackId="1"
                stroke="#3b82f6"
                fill="url(#burdenGradient)"
                name="Burden"
              />
            )}
            {activeBars.spacing && (
              <Area
                type="monotone"
                dataKey="spacing"
                stackId="2"
                stroke="#10b981"
                fill="url(#spacingGradient)"
                name="Spacing"
              />
            )}
            {activeBars.stemming && (
              <Area
                type="monotone"
                dataKey="stemming"
                stackId="3"
                stroke="#f59e0b"
                fill="url(#stemmingGradient)"
                name="Stemming"
              />
            )}
          </AreaChart>
        );

      case 'line':
        return (
          <LineChart {...commonProps}>
            <CartesianGrid {...gridProps} />
            <XAxis dataKey="date" {...axisProps} />
            <YAxis {...axisProps} tickFormatter={(value) => `${value.toFixed(1)}m`} />
            <Tooltip {...tooltipProps} />
            <Legend />
            
            {/* Target lines */}
            <Line
              type="monotone"
              dataKey={() => targetBurden}
              stroke="#3b82f6"
              strokeDasharray="5 5"
              strokeWidth={1}
              dot={false}
              name="Burden Target"
            />
            <Line
              type="monotone"
              dataKey={() => targetSpacing}
              stroke="#10b981"
              strokeDasharray="5 5"
              strokeWidth={1}
              dot={false}
              name="Spacing Target"
            />
            <Line
              type="monotone"
              dataKey={() => targetStemming}
              stroke="#f59e0b"
              strokeDasharray="5 5"
              strokeWidth={1}
              dot={false}
              name="Stemming Target"
            />
            
            {activeBars.burden && (
              <Line
                type="monotone"
                dataKey="burden"
                stroke="#3b82f6"
                strokeWidth={3}
                dot={{ fill: '#3b82f6', strokeWidth: 2, r: 4 }}
                name="Burden"
              />
            )}
            {activeBars.spacing && (
              <Line
                type="monotone"
                dataKey="spacing"
                stroke="#10b981"
                strokeWidth={3}
                dot={{ fill: '#10b981', strokeWidth: 2, r: 4 }}
                name="Spacing"
              />
            )}
            {activeBars.stemming && (
              <Line
                type="monotone"
                dataKey="stemming"
                stroke="#f59e0b"
                strokeWidth={3}
                dot={{ fill: '#f59e0b', strokeWidth: 2, r: 4 }}
                name="Stemming"
              />
            )}
          </LineChart>
        );

      case 'bar':
        return (
          <BarChart {...commonProps}>
            <CartesianGrid {...gridProps} />
            <XAxis dataKey="date" {...axisProps} />
            <YAxis {...axisProps} tickFormatter={(value) => `${value.toFixed(1)}m`} />
            <Tooltip {...tooltipProps} />
            <Legend />
            
            {activeBars.burden && (
              <Bar
                dataKey="burden"
                fill="#3b82f6"
                name="Burden (m)"
                radius={[2, 2, 0, 0]}
              />
            )}
            {activeBars.spacing && (
              <Bar
                dataKey="spacing"
                fill="#10b981"
                name="Spacing (m)"
                radius={[2, 2, 0, 0]}
              />
            )}
            {activeBars.stemming && (
              <Bar
                dataKey="stemming"
                fill="#f59e0b"
                name="Stemming (m)"
                radius={[2, 2, 0, 0]}
              />
            )}
          </BarChart>
        );

      case 'scatter':
        return (
          <ScatterChart {...commonProps}>
            <CartesianGrid {...gridProps} />
            <XAxis dataKey="burden" name="Burden" unit=" m" {...axisProps} />
            <YAxis dataKey="spacing" name="Spacing" unit=" m" {...axisProps} />
            <Tooltip {...tooltipProps} />
            <Scatter
              dataKey="patternScore"
              fill="#3b82f6"
              name="Pattern Optimization Score"
            />
          </ScatterChart>
        );

      case 'composed':
        return (
          <ComposedChart {...commonProps}>
            <CartesianGrid {...gridProps} />
            <XAxis dataKey="date" {...axisProps} />
            <YAxis yAxisId="left" {...axisProps} tickFormatter={(value) => `${value.toFixed(1)}m`} />
            <YAxis yAxisId="right" orientation="right" {...axisProps} tickFormatter={(value) => `${value.toFixed(0)}%`} />
            <Tooltip {...tooltipProps} />
            <Legend />
            
            <Bar yAxisId="left" dataKey="burden" fill="#3b82f6" opacity={0.6} name="Burden" />
            <Bar yAxisId="left" dataKey="spacing" fill="#10b981" opacity={0.6} name="Spacing" />
            <Line yAxisId="right" type="monotone" dataKey="patternScore" stroke="#ef4444" strokeWidth={2} name="Pattern Score %" />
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
        title="Burden, Spacing & Stemming Analysis"
        subtitle="Blast pattern optimization and drilling parameter insights"
        icon={Layers}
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
        
        {/* Target Parameters Control */}
        <div className={`${
          isDarkMode 
            ? 'bg-blue-800/20 border-blue-700' 
            : 'bg-blue-50 border-blue-200'
        } border rounded-2xl p-6 mb-6`}>
          <div className="flex items-center space-x-3 mb-4">
            <Target className={`h-6 w-6 ${
              isDarkMode ? 'text-blue-400' : 'text-blue-600'
            }`} />
            <h3 className={`text-lg font-semibold ${
              isDarkMode ? 'text-blue-400' : 'text-blue-700'
            }`}>
              Optimization Targets
            </h3>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className={`block text-sm font-medium mb-2 ${
                isDarkMode ? 'text-blue-300' : 'text-blue-600'
              }`}>
                Target Burden (m)
              </label>
              <input
                type="number"
                value={targetBurden}
                onChange={(e) => setTargetBurden(Number(e.target.value))}
                className={`w-full px-3 py-2 rounded-lg border ${
                  isDarkMode
                    ? 'bg-gray-700 border-gray-600 text-white'
                    : 'bg-white border-gray-300 text-gray-900'
                }`}
                min="0"
                max="10"
                step="0.1"
              />
            </div>
            <div>
              <label className={`block text-sm font-medium mb-2 ${
                isDarkMode ? 'text-blue-300' : 'text-blue-600'
              }`}>
                Target Spacing (m)
              </label>
              <input
                type="number"
                value={targetSpacing}
                onChange={(e) => setTargetSpacing(Number(e.target.value))}
                className={`w-full px-3 py-2 rounded-lg border ${
                  isDarkMode
                    ? 'bg-gray-700 border-gray-600 text-white'
                    : 'bg-white border-gray-300 text-gray-900'
                }`}
                min="0"
                max="10"
                step="0.1"
              />
            </div>
            <div>
              <label className={`block text-sm font-medium mb-2 ${
                isDarkMode ? 'text-blue-300' : 'text-blue-600'
              }`}>
                Target Stemming (m)
              </label>
              <input
                type="number"
                value={targetStemming}
                onChange={(e) => setTargetStemming(Number(e.target.value))}
                className={`w-full px-3 py-2 rounded-lg border ${
                  isDarkMode
                    ? 'bg-gray-700 border-gray-600 text-white'
                    : 'bg-white border-gray-300 text-gray-900'
                }`}
                min="0"
                max="10"
                step="0.1"
              />
            </div>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <KPICard
            title="Avg Burden"
            value={kpiData.avgBurden.toFixed(2)}
            unit="meters"
            change={`Target: ${targetBurden}m`}
            changeType={Math.abs(kpiData.avgBurden - targetBurden) <= targetBurden * 0.1 ? 'positive' : 'negative'}
            icon={Ruler}
            isDarkMode={isDarkMode}
          />
          <KPICard
            title="Avg Spacing"
            value={kpiData.avgSpacing.toFixed(2)}
            unit="meters"
            change={`Target: ${targetSpacing}m`}
            changeType={Math.abs(kpiData.avgSpacing - targetSpacing) <= targetSpacing * 0.1 ? 'positive' : 'negative'}
            icon={Layers}
            isDarkMode={isDarkMode}
          />
          <KPICard
            title="Avg Stemming"
            value={kpiData.avgStemming.toFixed(2)}
            unit="meters"
            change={`Target: ${targetStemming}m`}
            changeType={Math.abs(kpiData.avgStemming - targetStemming) <= targetStemming * 0.1 ? 'positive' : 'negative'}
            icon={Settings}
            isDarkMode={isDarkMode}
          />
          <KPICard
            title="Pattern Score"
            value={kpiData.avgPatternScore.toFixed(1)}
            unit="%"
            change={`${kpiData.trend > 0 ? '+' : ''}${kpiData.trend.toFixed(1)}%`}
            changeType={kpiData.trend > 0 ? 'positive' : 'negative'}
            icon={Target}
            isDarkMode={isDarkMode}
          />
        </div>

        {/* Chart Controls */}
        <div className={`${
          isDarkMode 
            ? 'bg-gray-800/50 border-gray-700' 
            : 'bg-white/90 border-gray-200'
        } backdrop-blur-sm border rounded-2xl p-4 mb-6`}>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center space-x-4">
              <h3 className={`font-medium ${
                isDarkMode ? 'text-white' : 'text-gray-900'
              }`}>
                Display Parameters:
              </h3>
              {Object.entries(activeBars).map(([key, value]) => (
                <label key={key} className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={value}
                    onChange={(e) => setActiveBars(prev => ({
                      ...prev,
                      [key]: e.target.checked
                    }))}
                    className="rounded border-gray-300"
                  />
                  <span className={`text-sm capitalize ${
                    isDarkMode ? 'text-gray-300' : 'text-gray-700'
                  }`}>
                    {key}
                  </span>
                </label>
              ))}
            </div>
            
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
                Blast Pattern Analysis
              </h3>
              <p className={`text-sm ${
                isDarkMode ? 'text-gray-400' : 'text-gray-600'
              }`}>
                {timeMode.charAt(0).toUpperCase() + timeMode.slice(1)} view • {processedData.length} data points
              </p>
            </div>
          </div>

          {/* Chart */}
          <div className="h-96">
            <ResponsiveContainer width="100%" height="100%">
              {renderChart()}
            </ResponsiveContainer>
          </div>
        </div>

        {/* Compliance Overview */}
        <div className={`${
          isDarkMode 
            ? 'bg-gray-800/50 border-gray-700' 
            : 'bg-white/90 border-gray-200'
        } backdrop-blur-sm border rounded-2xl p-6 mb-8`}>
          <h3 className={`text-xl font-semibold mb-4 ${
            isDarkMode ? 'text-white' : 'text-gray-900'
          }`}>
            Target Compliance Analysis
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className={`p-4 rounded-xl ${
              isDarkMode ? 'bg-blue-800/20 border-blue-700' : 'bg-blue-50 border-blue-200'
            } border`}>
              <div className="flex items-center space-x-2 mb-2">
                <Ruler className="h-5 w-5 text-blue-500" />
                <span className={`font-medium ${
                  isDarkMode ? 'text-blue-400' : 'text-blue-700'
                }`}>
                  Burden Compliance
                </span>
              </div>
              <p className={`text-sm ${
                isDarkMode ? 'text-blue-300' : 'text-blue-600'
              }`}>
                Within ±10% of target ({targetBurden}m)
              </p>
              <div className={`mt-2 text-lg font-bold ${
                isDarkMode ? 'text-blue-400' : 'text-blue-700'
              }`}>
                {processedData.filter(d => d.targetCompliance.burden).length}/{processedData.length} records
              </div>
            </div>

            <div className={`p-4 rounded-xl ${
              isDarkMode ? 'bg-green-800/20 border-green-700' : 'bg-green-50 border-green-200'
            } border`}>
              <div className="flex items-center space-x-2 mb-2">
                <Layers className="h-5 w-5 text-green-500" />
                <span className={`font-medium ${
                  isDarkMode ? 'text-green-400' : 'text-green-700'
                }`}>
                  Spacing Compliance
                </span>
              </div>
              <p className={`text-sm ${
                isDarkMode ? 'text-green-300' : 'text-green-600'
              }`}>
                Within ±10% of target ({targetSpacing}m)
              </p>
              <div className={`mt-2 text-lg font-bold ${
                isDarkMode ? 'text-green-400' : 'text-green-700'
              }`}>
                {processedData.filter(d => d.targetCompliance.spacing).length}/{processedData.length} records
              </div>
            </div>

            <div className={`p-4 rounded-xl ${
              isDarkMode ? 'bg-yellow-800/20 border-yellow-700' : 'bg-yellow-50 border-yellow-200'
            } border`}>
              <div className="flex items-center space-x-2 mb-2">
                <Settings className="h-5 w-5 text-yellow-500" />
                <span className={`font-medium ${
                  isDarkMode ? 'text-yellow-400' : 'text-yellow-700'
                }`}>
                  Stemming Compliance
                </span>
              </div>
              <p className={`text-sm ${
                isDarkMode ? 'text-yellow-300' : 'text-yellow-600'
              }`}>
                Within ±10% of target ({targetStemming}m)
              </p>
              <div className={`mt-2 text-lg font-bold ${
                isDarkMode ? 'text-yellow-400' : 'text-yellow-700'
              }`}>
                {processedData.filter(d => d.targetCompliance.stemming).length}/{processedData.length} records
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
                  AI Pattern Optimization
                </h3>
                <p className={`${
                  isDarkMode ? 'text-purple-300' : 'text-purple-700'
                }`}>
                  Optimize burden, spacing, and stemming patterns for maximum efficiency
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
              <span>{isAIProcessing ? 'Optimizing...' : 'Optimize Patterns'}</span>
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
          analysisType="pattern_optimization"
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
                Export Pattern Analysis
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

export default BurdenSpacingStemmingDashboard;
