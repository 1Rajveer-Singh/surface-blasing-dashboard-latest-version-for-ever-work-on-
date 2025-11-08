import React, { useState, useMemo, useRef, useEffect, useCallback } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line, AreaChart, Area, ComposedChart } from 'recharts';
import { Download, Calendar, TrendingUp, Layers, X, Filter, BarChart3, Brain, Zap, Target, AlertTriangle, TrendingDown, CheckCircle, Activity, Lightbulb, DatabaseZap, Search, MessageSquare, Cloud, ServerCog, DollarSign, Calculator, PieChart, Maximize2, RefreshCw } from 'lucide-react';
import { UnifiedHeader, AIInsightsPanel, KPICard, designSystem, AIService, exportUtilities, AdvancedExportMenu, AdvancedAnalysisPanel } from './UnifiedDesignSystem';

const BlastCostAnalytics = ({ filteredData, DarkMode }) => {
  const isDark = !DarkMode;
  const [timeMode, setTimeMode] = useState('Daily');
  const [chartType, setChartType] = useState('bar');
  const [startYear, setStartYear] = useState(2021);
  const [endYear, setEndYear] = useState(2024);
  const [selectedYear, setSelectedYear] = useState(2024);
  const [selectedMonth, setSelectedMonth] = useState('01');
  const [startDate, setStartDate] = useState('2023-01-01');
  const [endDate, setEndDate] = useState('2024-12-31');
  const [activeStacks, setActiveStacks] = useState({
    drilling: true,
    manpower: true,
    accessories: true,
    explosive: true
  });
  
  // Advanced UI States
  const [showAdvancedExport, setShowAdvancedExport] = useState(false);
  const [showAdvancedAnalysis, setShowAdvancedAnalysis] = useState(false);
  const [showAIInsights, setShowAIInsights] = useState(false);
  const [aiAnalysisMode, setAiAnalysisMode] = useState('cost');
  const [isAIProcessing, setIsAIProcessing] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isExportOpen, setIsExportOpen] = useState(false);

  // AI Service Integration
  const [aiService] = useState(() => new AIService());
  const [aiResults, setAiResults] = useState(null);
  const [aiError, setAiError] = useState(null);
  const [aiConfidence, setAiConfidence] = useState(0);

  const chartRef = useRef(null);

  // Enhanced data processing
  const sampleData = filteredData || [];

  // Enhanced data processing with AI insights
  const processedData = useMemo(() => {
    const isValidCost = (value) => {
      return value !== undefined && value !== null && value !== '' && value !== 0 && !isNaN(value);
    };

    const validData = sampleData.filter(record => {
      const hasValidTotalExpCost = record.total_exp_cost !== undefined &&
                                   record.total_exp_cost !== null &&
                                   record.total_exp_cost !== 0 &&
                                   !isNaN(record.total_exp_cost);

      return hasValidTotalExpCost && record.date;
    });

    if (validData.length === 0) {
      return [];
    }

    // Process data based on time mode
    const groupedData = {};
    
    validData.forEach(record => {
      let key;
      const date = new Date(record.date);
      
      switch (timeMode) {
        case 'Daily':
          key = record.date;
          break;
        case 'Monthly':
          key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
          break;
        case 'Yearly':
          key = date.getFullYear().toString();
          break;
        default:
          key = record.date;
      }

      if (!groupedData[key]) {
        groupedData[key] = {
          date: key,
          drilling: [],
          manpower: [],
          accessories: [],
          explosive: [],
          total: []
        };
      }

      // Add data points
      if (isValidCost(record.drilling_cost)) groupedData[key].drilling.push(record.drilling_cost);
      if (isValidCost(record.manpower_cost)) groupedData[key].manpower.push(record.manpower_cost);
      if (isValidCost(record.accessories_cost)) groupedData[key].accessories.push(record.accessories_cost);
      if (isValidCost(record.explosive_cost)) groupedData[key].explosive.push(record.explosive_cost);
      if (isValidCost(record.total_exp_cost)) groupedData[key].total.push(record.total_exp_cost);
    });

    // Calculate averages
    return Object.values(groupedData).map(group => ({
      date: group.date,
      drilling: group.drilling.length > 0 ? group.drilling.reduce((sum, val) => sum + val, 0) / group.drilling.length : 0,
      manpower: group.manpower.length > 0 ? group.manpower.reduce((sum, val) => sum + val, 0) / group.manpower.length : 0,
      accessories: group.accessories.length > 0 ? group.accessories.reduce((sum, val) => sum + val, 0) / group.accessories.length : 0,
      explosive: group.explosive.length > 0 ? group.explosive.reduce((sum, val) => sum + val, 0) / group.explosive.length : 0,
      total: group.total.length > 0 ? group.total.reduce((sum, val) => sum + val, 0) / group.total.length : 0,
    })).sort((a, b) => new Date(a.date) - new Date(b.date));
  }, [sampleData, timeMode]);

  // Calculate KPIs
  const kpiData = useMemo(() => {
    if (processedData.length === 0) return {
      averageCost: 0,
      totalCost: 0,
      costTrend: 0,
      efficiency: 0
    };

    const costs = processedData.map(d => d.total).filter(c => c > 0);
    const averageCost = costs.reduce((sum, cost) => sum + cost, 0) / costs.length;
    const totalCost = costs.reduce((sum, cost) => sum + cost, 0);
    
    // Calculate trend (comparing first half vs second half)
    const halfPoint = Math.floor(costs.length / 2);
    const firstHalf = costs.slice(0, halfPoint);
    const secondHalf = costs.slice(halfPoint);
    
    const firstAvg = firstHalf.reduce((sum, cost) => sum + cost, 0) / firstHalf.length;
    const secondAvg = secondHalf.reduce((sum, cost) => sum + cost, 0) / secondHalf.length;
    const costTrend = ((secondAvg - firstAvg) / firstAvg) * 100;

    return {
      averageCost: averageCost,
      totalCost: totalCost,
      costTrend: costTrend,
      efficiency: Math.max(0, 100 - Math.abs(costTrend))
    };
  }, [processedData]);

  // AI Analysis
  const runAIAnalysis = useCallback(async () => {
    if (!processedData.length) return;
    
    setIsAIProcessing(true);
    try {
      const result = await aiService.generateInsights(processedData, 'cost');
      setAiResults(result);
      setAiConfidence(result.confidence || 0.85);
    } catch (error) {
      setAiError(error.message);
    } finally {
      setIsAIProcessing(false);
    }
  }, [processedData, aiService]);

  // Export functions
  const handleExport = useCallback((format) => {
    const filename = `blast-cost-analytics-${new Date().toISOString().split('T')[0]}`;
    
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
    { value: 'Daily', label: 'Daily', icon: Calendar },
    { value: 'Monthly', label: 'Monthly', icon: BarChart3 },
    { value: 'Yearly', label: 'Yearly', icon: TrendingUp }
  ];

  // Stack configuration
  const stackConfig = [
    { key: 'drilling', label: 'Drilling Cost', color: '#3b82f6', icon: '🔧' },
    { key: 'manpower', label: 'Manpower Cost', color: '#10b981', icon: '👥' },
    { key: 'accessories', label: 'Accessories Cost', color: '#f59e0b', icon: '⚙️' },
    { key: 'explosive', label: 'Explosive Cost', color: '#ef4444', icon: '💥' }
  ];

  return (
    <div className={`min-h-screen transition-all duration-500 ${
      isDark
        ? 'bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900'
        : 'bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50'
    }`}>
      
      {/* Unified Header */}
      <UnifiedHeader
        title="Average Blasting Cost Analytics"
        subtitle="Comprehensive cost analysis and optimization insights"
        icon={DollarSign}
        onAIToggle={() => setShowAIInsights(!showAIInsights)}
        showAI={showAIInsights}
        onExport={() => setIsExportOpen(!isExportOpen)}
        onRefresh={() => window.location.reload()}
        isDarkMode={isDark}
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
        
        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <KPICard
            title="Average Cost"
            value={kpiData.averageCost.toFixed(2)}
            unit="₹"
            change={`${kpiData.costTrend > 0 ? '+' : ''}${kpiData.costTrend.toFixed(1)}%`}
            changeType={kpiData.costTrend > 0 ? 'negative' : 'positive'}
            icon={Calculator}
            isDarkMode={isDark}
          />
          <KPICard
            title="Total Investment"
            value={kpiData.totalCost.toFixed(0)}
            unit="₹"
            change="This period"
            changeType="neutral"
            icon={DollarSign}
            isDarkMode={isDark}
          />
          <KPICard
            title="Cost Efficiency"
            value={kpiData.efficiency.toFixed(1)}
            unit="%"
            change={kpiData.efficiency > 85 ? "Excellent" : kpiData.efficiency > 70 ? "Good" : "Needs Improvement"}
            changeType={kpiData.efficiency > 85 ? 'positive' : kpiData.efficiency > 70 ? 'neutral' : 'negative'}
            icon={Target}
            isDarkMode={isDark}
          />
          <KPICard
            title="Data Points"
            value={processedData.length}
            unit="records"
            change="Available"
            changeType="neutral"
            icon={DatabaseZap}
            isDarkMode={isDark}
          />
        </div>

        {/* Enhanced Main Chart Container */}
        <div className={`${
          isDark 
            ? 'bg-gray-800/50 border-gray-700' 
            : 'bg-white/90 border-gray-200'
        } backdrop-blur-sm border rounded-2xl p-6 mb-8 ${
          isFullscreen ? 'fixed inset-4 z-50' : ''
        }`}>
          
          {/* Enhanced Chart Header */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className={`text-xl font-semibold ${
                isDark ? 'text-white' : 'text-gray-900'
              }`}>
                Advanced Cost Breakdown Analysis
              </h3>
              <p className={`text-sm ${
                isDark ? 'text-gray-400' : 'text-gray-600'
              }`}>
                {timeMode} view • {processedData.length} data points • AI-Enhanced Analytics
              </p>
            </div>

            {/* Enhanced Controls */}
            <div className="flex items-center space-x-3">
              {/* Chart Type Selector */}
              <select
                value={chartType}
                onChange={(e) => setChartType(e.target.value)}
                className={`px-3 py-2 rounded-lg text-sm border ${
                  isDark 
                    ? 'bg-gray-700 border-gray-600 text-white' 
                    : 'bg-white border-gray-300 text-gray-900'
                }`}
              >
                <option value="bar">Bar Chart</option>
                <option value="line">Line Chart</option>
                <option value="area">Area Chart</option>
                <option value="composed">Composed Chart</option>
              </select>

              {/* Advanced Controls */}
              <button
                onClick={() => setShowAdvancedAnalysis(true)}
                className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-sm transition-all ${
                  isDark
                    ? 'bg-purple-600 hover:bg-purple-700 text-white'
                    : 'bg-purple-100 hover:bg-purple-200 text-purple-700'
                }`}
              >
                <Brain className="h-4 w-4" />
                <span>AI Analysis</span>
              </button>

              <button
                onClick={() => setShowAdvancedExport(true)}
                className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-sm transition-all ${
                  isDark
                    ? 'bg-blue-600 hover:bg-blue-700 text-white'
                    : 'bg-blue-100 hover:bg-blue-200 text-blue-700'
                }`}
              >
                <Download className="h-4 w-4" />
                <span>Export</span>
              </button>

              <button
                onClick={() => setIsFullscreen(!isFullscreen)}
                className={`p-2 rounded-lg transition-all ${
                  isDark
                    ? 'bg-gray-700 hover:bg-gray-600 text-white'
                    : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                }`}
              >
                <Maximize2 className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Stack Controls */}
          <div className="flex flex-wrap items-center gap-2 mb-6">
            {stackConfig.map((stack) => (
              <button
                key={stack.key}
                onClick={() => setActiveStacks(prev => ({
                  ...prev,
                  [stack.key]: !prev[stack.key]
                }))}
                className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-sm transition-all ${
                  activeStacks[stack.key]
                    ? isDark
                      ? 'bg-blue-600 text-white'
                      : 'bg-blue-100 text-blue-700'
                    : isDark
                      ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                <span>{stack.icon}</span>
                <span>{stack.label}</span>
                {activeStacks[stack.key] && <CheckCircle className="h-3 w-3" />}
              </button>
            ))}
          </div>

          {/* Enhanced Chart */}
          <div className={`${isFullscreen ? 'h-[calc(100vh-200px)]' : 'h-96'}`}>
            <ResponsiveContainer width="100%" height="100%">
              {chartType === 'bar' && (
                <BarChart data={processedData} ref={chartRef}>
                  <CartesianGrid 
                    strokeDasharray="3 3" 
                    stroke={isDark ? '#374151' : '#e5e7eb'} 
                  />
                  <XAxis 
                    dataKey="date" 
                    stroke={isDark ? '#9ca3af' : '#6b7280'}
                    fontSize={12}
                  />
                  <YAxis 
                    stroke={isDark ? '#9ca3af' : '#6b7280'}
                    fontSize={12}
                    tickFormatter={(value) => `₹${value.toFixed(0)}`}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: isDark ? '#1f2937' : '#ffffff',
                      border: `1px solid ${isDark ? '#374151' : '#e5e7eb'}`,
                      borderRadius: '8px',
                      color: isDark ? '#f3f4f6' : '#111827'
                    }}
                    formatter={(value, name) => [`₹${value.toFixed(2)}`, name]}
                  />
                  <Legend />

                  {stackConfig.map((stack) => (
                    activeStacks[stack.key] && (
                      <Bar
                        key={stack.key}
                        dataKey={stack.key}
                        stackId="cost"
                        fill={stack.color}
                        name={stack.label}
                        radius={[0, 0, 4, 4]}
                      />
                    )
                  ))}
                </BarChart>
              )}

              {chartType === 'line' && (
                <LineChart data={processedData} ref={chartRef}>
                  <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#374151' : '#e5e7eb'} />
                  <XAxis dataKey="date" stroke={isDark ? '#9ca3af' : '#6b7280'} fontSize={12} />
                  <YAxis stroke={isDark ? '#9ca3af' : '#6b7280'} fontSize={12} tickFormatter={(value) => `₹${value.toFixed(0)}`} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: isDark ? '#1f2937' : '#ffffff',
                      border: `1px solid ${isDark ? '#374151' : '#e5e7eb'}`,
                      borderRadius: '8px',
                      color: isDark ? '#f3f4f6' : '#111827'
                    }}
                    formatter={(value, name) => [`₹${value.toFixed(2)}`, name]}
                  />
                  <Legend />

                  {stackConfig.map((stack) => (
                    activeStacks[stack.key] && (
                      <Line
                        key={stack.key}
                        type="monotone"
                        dataKey={stack.key}
                        stroke={stack.color}
                        strokeWidth={3}
                        name={stack.label}
                        dot={{ fill: stack.color, strokeWidth: 2, r: 4 }}
                      />
                    )
                  ))}
                </LineChart>
              )}

              {chartType === 'area' && (
                <AreaChart data={processedData} ref={chartRef}>
                  <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#374151' : '#e5e7eb'} />
                  <XAxis dataKey="date" stroke={isDark ? '#9ca3af' : '#6b7280'} fontSize={12} />
                  <YAxis stroke={isDark ? '#9ca3af' : '#6b7280'} fontSize={12} tickFormatter={(value) => `₹${value.toFixed(0)}`} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: isDark ? '#1f2937' : '#ffffff',
                      border: `1px solid ${isDark ? '#374151' : '#e5e7eb'}`,
                      borderRadius: '8px',
                      color: isDark ? '#f3f4f6' : '#111827'
                    }}
                    formatter={(value, name) => [`₹${value.toFixed(2)}`, name]}
                  />
                  <Legend />

                  {stackConfig.map((stack) => (
                    activeStacks[stack.key] && (
                      <Area
                        key={stack.key}
                        type="monotone"
                        dataKey={stack.key}
                        stackId="cost"
                        stroke={stack.color}
                        fill={stack.color}
                        fillOpacity={0.6}
                        name={stack.label}
                      />
                    )
                  ))}
                </AreaChart>
              )}

              {chartType === 'composed' && (
                <ComposedChart data={processedData} ref={chartRef}>
                  <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#374151' : '#e5e7eb'} />
                  <XAxis dataKey="date" stroke={isDark ? '#9ca3af' : '#6b7280'} fontSize={12} />
                  <YAxis stroke={isDark ? '#9ca3af' : '#6b7280'} fontSize={12} tickFormatter={(value) => `₹${value.toFixed(0)}`} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: isDark ? '#1f2937' : '#ffffff',
                      border: `1px solid ${isDark ? '#374151' : '#e5e7eb'}`,
                      borderRadius: '8px',
                      color: isDark ? '#f3f4f6' : '#111827'
                    }}
                    formatter={(value, name) => [`₹${value.toFixed(2)}`, name]}
                  />
                  <Legend />

                  {stackConfig.slice(0, 2).map((stack) => (
                    activeStacks[stack.key] && (
                      <Bar
                        key={stack.key}
                        dataKey={stack.key}
                        fill={stack.color}
                        name={stack.label}
                      />
                    )
                  ))}

                  <Line
                    type="monotone"
                    dataKey="total"
                    stroke="#dc2626"
                    strokeWidth={3}
                    name="Total Cost Trend"
                    dot={{ fill: "#dc2626", strokeWidth: 2, r: 4 }}
                  />
                </ComposedChart>
              )}
            </ResponsiveContainer>
          </div>
        </div>

        {/* Advanced Export Menu */}
        <AdvancedExportMenu
          isOpen={showAdvancedExport}
          onClose={() => setShowAdvancedExport(false)}
          data={processedData}
          chartRef={chartRef}
          filename="average_blasting_cost_analysis"
          insights={aiResults}
          isDarkMode={isDark}
        />

        {/* Advanced Analysis Panel */}
        <AdvancedAnalysisPanel
          data={processedData}
          onAnalysisComplete={(results) => setAiResults(results)}
          isDarkMode={isDark}
          isOpen={showAdvancedAnalysis}
          onClose={() => setShowAdvancedAnalysis(false)}
        />

        {/* AI Insights Trigger */}
        <div className={`${
          isDark 
            ? 'bg-gradient-to-r from-purple-800/50 to-blue-800/50 border-purple-700' 
            : 'bg-gradient-to-r from-purple-100 to-blue-100 border-purple-200'
        } border rounded-2xl p-6 mb-8`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className={`p-3 rounded-xl ${
                isDark ? 'bg-purple-600/20' : 'bg-purple-600/10'
              }`}>
                <Brain className={`h-8 w-8 ${
                  isDark ? 'text-purple-400' : 'text-purple-600'
                }`} />
              </div>
              <div>
                <h3 className={`text-xl font-semibold ${
                  isDark ? 'text-white' : 'text-gray-900'
                }`}>
                  AI-Powered Cost Analysis
                </h3>
                <p className={`${
                  isDark ? 'text-purple-300' : 'text-purple-700'
                }`}>
                  Get intelligent insights and optimization recommendations
                </p>
              </div>
            </div>
            <button
              onClick={runAIAnalysis}
              disabled={isAIProcessing}
              className={`flex items-center space-x-2 px-6 py-3 rounded-xl transition-all ${
                isDark
                  ? 'bg-purple-600 hover:bg-purple-700 text-white'
                  : 'bg-purple-600 hover:bg-purple-700 text-white'
              } ${isAIProcessing ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              {isAIProcessing ? (
                <Activity className="h-5 w-5 animate-spin" />
              ) : (
                <Zap className="h-5 w-5" />
              )}
              <span>{isAIProcessing ? 'Analyzing...' : 'Analyze Costs'}</span>
            </button>
          </div>

          {/* AI Results Preview */}
          {aiResults && (
            <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
              {aiResults.insights?.slice(0, 3).map((insight, index) => (
                <div
                  key={index}
                  className={`p-4 rounded-xl ${
                    isDark ? 'bg-gray-800/50' : 'bg-white/80'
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
                        isDark ? 'text-white' : 'text-gray-900'
                      }`}>
                        {insight.title}
                      </h4>
                      <p className={`text-sm ${
                        isDark ? 'text-gray-300' : 'text-gray-600'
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
          analysisType="cost"
          onClose={() => setShowAIInsights(false)}
        />
      )}

      {/* Export Modal */}
      {isExportOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className={`${
            isDark ? 'bg-gray-800' : 'bg-white'
          } rounded-2xl shadow-2xl max-w-md w-full p-6`}>
            <div className="flex items-center justify-between mb-6">
              <h3 className={`text-xl font-semibold ${
                isDark ? 'text-white' : 'text-gray-900'
              }`}>
                Export Data
              </h3>
              <button
                onClick={() => setIsExportOpen(false)}
                className={`p-2 rounded-lg ${
                  isDark ? 'hover:bg-gray-700' : 'hover:bg-gray-100'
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
                    setIsExportOpen(false);
                  }}
                  className={`p-4 rounded-xl border-2 border-dashed transition-all ${
                    isDark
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

export default BlastCostAnalytics;
