import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, AreaChart, Area, BarChart, Bar, ScatterChart, Scatter, ComposedChart } from 'recharts';
import { Sun, Moon, Download, TrendingUp, TrendingDown, FileText, BarChart3, Calendar, Database, Brain, Zap, Target, AlertTriangle, CheckCircle, Activity, Lightbulb, Search, MessageSquare, Volume2, Waves, Speaker, X } from 'lucide-react';
import { UnifiedHeader, AIInsightsPanel, KPICard, designSystem, AIService, exportUtilities } from './UnifiedDesignSystem';

const VibrationDashboard = ({ filteredData, DarkMode }) => {
  // Sample data - in real implementation, this would come from API/CSV
  const sampleData = filteredData || [];

  // Chart reference for export functionality
  const chartRef = React.useRef(null);

  // State management
  const isDarkMode = (!DarkMode);
  const [timeMode, setTimeMode] = useState('daily');
  const [vibrationMetric, setVibrationMetric] = useState('ppv');
  const [startDate, setStartDate] = useState('2024-01-01');
  const [endDate, setEndDate] = useState('2024-12-31');
  const [selectedYear, setSelectedYear] = useState('2024');
  const [selectedMonth, setSelectedMonth] = useState('01');
  const [exportMenuOpen, setExportMenuOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [chartType, setChartType] = useState('line');
  const [safetyLimits, setSafetyLimits] = useState({
    ppv: 25, // mm/s
    airBlast: 133 // dB
  });

  // AI related states
  const [showAIInsights, setShowAIInsights] = useState(false);
  const [aiAnalysisMode, setAiAnalysisMode] = useState('vibration_monitoring');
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
      const hasValidPPV = item.ppv !== undefined &&
                          item.ppv !== null &&
                          item.ppv >= 0 &&
                          !isNaN(item.ppv);

      const hasValidAirBlast = item.air_blast !== undefined &&
                               item.air_blast !== null &&
                               item.air_blast >= 0 &&
                               !isNaN(item.air_blast);

      return (hasValidPPV || hasValidAirBlast) && item.date;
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
          ppvValues: [],
          airBlastValues: [],
          distances: [],
          charges: []
        };
      }

      if (record.ppv !== undefined && record.ppv !== null && !isNaN(record.ppv)) {
        groupedData[key].ppvValues.push(record.ppv);
      }
      if (record.air_blast !== undefined && record.air_blast !== null && !isNaN(record.air_blast)) {
        groupedData[key].airBlastValues.push(record.air_blast);
      }
      if (record.distance !== undefined && record.distance !== null && !isNaN(record.distance)) {
        groupedData[key].distances.push(record.distance);
      }
      if (record.total_explosive_consumption !== undefined && record.total_explosive_consumption !== null && !isNaN(record.total_explosive_consumption)) {
        groupedData[key].charges.push(record.total_explosive_consumption);
      }
    });

    // Calculate averages and return processed data
    return Object.values(groupedData).map(group => {
      const avgPPV = group.ppvValues.length > 0 
        ? group.ppvValues.reduce((sum, val) => sum + val, 0) / group.ppvValues.length 
        : 0;
      const avgAirBlast = group.airBlastValues.length > 0
        ? group.airBlastValues.reduce((sum, val) => sum + val, 0) / group.airBlastValues.length
        : 0;
      const avgDistance = group.distances.length > 0
        ? group.distances.reduce((sum, val) => sum + val, 0) / group.distances.length
        : 0;
      const avgCharge = group.charges.length > 0
        ? group.charges.reduce((sum, val) => sum + val, 0) / group.charges.length
        : 0;

      // Calculate safety compliance
      const ppvCompliant = group.ppvValues.every(val => val <= safetyLimits.ppv);
      const airBlastCompliant = group.airBlastValues.every(val => val <= safetyLimits.airBlast);
      const overallCompliance = ppvCompliant && airBlastCompliant;

      // Calculate risk levels
      const ppvRisk = avgPPV > safetyLimits.ppv * 0.9 ? 'high' : 
                     avgPPV > safetyLimits.ppv * 0.7 ? 'medium' : 'low';
      const airBlastRisk = avgAirBlast > safetyLimits.airBlast * 0.9 ? 'high' :
                          avgAirBlast > safetyLimits.airBlast * 0.7 ? 'medium' : 'low';

      return {
        date: group.date,
        ppv: avgPPV,
        airBlast: avgAirBlast,
        distance: avgDistance,
        charge: avgCharge,
        maxPPV: group.ppvValues.length > 0 ? Math.max(...group.ppvValues) : 0,
        maxAirBlast: group.airBlastValues.length > 0 ? Math.max(...group.airBlastValues) : 0,
        minPPV: group.ppvValues.length > 0 ? Math.min(...group.ppvValues) : 0,
        minAirBlast: group.airBlastValues.length > 0 ? Math.min(...group.airBlastValues) : 0,
        ppvCompliant,
        airBlastCompliant,
        overallCompliance,
        ppvRisk,
        airBlastRisk,
        safetyScore: overallCompliance ? 100 : (ppvCompliant ? 50 : 0) + (airBlastCompliant ? 50 : 0)
      };
    }).sort((a, b) => new Date(a.date) - new Date(b.date));
  }, [sampleData, timeMode, safetyLimits]);

  // Calculate KPIs
  const kpiData = useMemo(() => {
    if (processedData.length === 0) return {
      avgPPV: 0,
      avgAirBlast: 0,
      complianceRate: 100,
      maxVibration: 0,
      trend: 0
    };

    const ppvValues = processedData.map(d => d.ppv).filter(v => v > 0);
    const airBlastValues = processedData.map(d => d.airBlast).filter(v => v > 0);
    
    const avgPPV = ppvValues.length > 0 
      ? ppvValues.reduce((sum, val) => sum + val, 0) / ppvValues.length 
      : 0;
    const avgAirBlast = airBlastValues.length > 0
      ? airBlastValues.reduce((sum, val) => sum + val, 0) / airBlastValues.length
      : 0;
    
    const compliantRecords = processedData.filter(d => d.overallCompliance).length;
    const complianceRate = (compliantRecords / processedData.length) * 100;
    
    const maxVibration = Math.max(...processedData.map(d => d.maxPPV));

    // Calculate trend
    const halfPoint = Math.floor(ppvValues.length / 2);
    const firstHalf = ppvValues.slice(0, halfPoint);
    const secondHalf = ppvValues.slice(halfPoint);
    
    const firstAvg = firstHalf.length > 0 ? firstHalf.reduce((sum, val) => sum + val, 0) / firstHalf.length : 0;
    const secondAvg = secondHalf.length > 0 ? secondHalf.reduce((sum, val) => sum + val, 0) / secondHalf.length : 0;
    const trend = firstAvg > 0 ? ((secondAvg - firstAvg) / firstAvg) * 100 : 0;

    return {
      avgPPV,
      avgAirBlast,
      complianceRate,
      maxVibration,
      trend
    };
  }, [processedData]);

  // AI Analysis
  const runAIAnalysis = useCallback(async () => {
    if (!processedData.length) return;
    
    setIsAIProcessing(true);
    try {
      const result = await aiService.generateInsights(processedData, 'vibration_monitoring');
      setAiResults(result);
    } catch (error) {
      console.error('AI Analysis Error:', error);
    } finally {
      setIsAIProcessing(false);
    }
  }, [processedData, aiService]);

  // Export function
  const handleExport = useCallback((format) => {
    const filename = `vibration-monitoring-${new Date().toISOString().split('T')[0]}`;
    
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
    { value: 'scatter', label: 'Scatter Plot', icon: Target },
    { value: 'composed', label: 'Combined View', icon: Activity }
  ];

  // Vibration metric options
  const vibrationMetrics = [
    { value: 'ppv', label: 'Peak Particle Velocity', unit: 'mm/s' },
    { value: 'airBlast', label: 'Air Blast Overpressure', unit: 'dB' },
    { value: 'both', label: 'Both Metrics', unit: '' }
  ];

  // Get risk color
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
              <linearGradient id="ppvGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#ef4444" stopOpacity={0.8}/>
                <stop offset="95%" stopColor="#ef4444" stopOpacity={0.1}/>
              </linearGradient>
              <linearGradient id="airBlastGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.1}/>
              </linearGradient>
            </defs>
            <CartesianGrid {...gridProps} />
            <XAxis dataKey="date" {...axisProps} />
            <YAxis {...axisProps} />
            <Tooltip {...tooltipProps} />
            <Legend />
            
            {(vibrationMetric === 'ppv' || vibrationMetric === 'both') && (
              <Area
                type="monotone"
                dataKey="ppv"
                stroke="#ef4444"
                fillOpacity={1}
                fill="url(#ppvGradient)"
                name="PPV (mm/s)"
                strokeWidth={2}
              />
            )}
            
            {(vibrationMetric === 'airBlast' || vibrationMetric === 'both') && (
              <Area
                type="monotone"
                dataKey="airBlast"
                stroke="#3b82f6"
                fillOpacity={1}
                fill="url(#airBlastGradient)"
                name="Air Blast (dB)"
                strokeWidth={2}
              />
            )}
          </AreaChart>
        );

      case 'line':
        return (
          <LineChart {...commonProps}>
            <CartesianGrid {...gridProps} />
            <XAxis dataKey="date" {...axisProps} />
            <YAxis {...axisProps} />
            <Tooltip {...tooltipProps} />
            <Legend />
            
            {/* Safety limit lines */}
            <Line
              type="monotone"
              dataKey={() => safetyLimits.ppv}
              stroke="#f59e0b"
              strokeDasharray="5 5"
              strokeWidth={2}
              dot={false}
              name="PPV Limit"
            />
            
            {(vibrationMetric === 'ppv' || vibrationMetric === 'both') && (
              <>
                <Line
                  type="monotone"
                  dataKey="ppv"
                  stroke="#ef4444"
                  strokeWidth={3}
                  dot={{ fill: '#ef4444', strokeWidth: 2, r: 4 }}
                  name="PPV (mm/s)"
                />
                <Line
                  type="monotone"
                  dataKey="maxPPV"
                  stroke="#dc2626"
                  strokeWidth={1}
                  strokeDasharray="3 3"
                  dot={false}
                  name="Max PPV"
                />
              </>
            )}
            
            {(vibrationMetric === 'airBlast' || vibrationMetric === 'both') && (
              <>
                <Line
                  type="monotone"
                  dataKey="airBlast"
                  stroke="#3b82f6"
                  strokeWidth={3}
                  dot={{ fill: '#3b82f6', strokeWidth: 2, r: 4 }}
                  name="Air Blast (dB)"
                />
                <Line
                  type="monotone"
                  dataKey="maxAirBlast"
                  stroke="#1d4ed8"
                  strokeWidth={1}
                  strokeDasharray="3 3"
                  dot={false}
                  name="Max Air Blast"
                />
              </>
            )}
          </LineChart>
        );

      case 'scatter':
        return (
          <ScatterChart {...commonProps}>
            <CartesianGrid {...gridProps} />
            <XAxis dataKey="distance" name="Distance" unit="m" {...axisProps} />
            <YAxis dataKey="ppv" name="PPV" unit="mm/s" {...axisProps} />
            <Tooltip {...tooltipProps} />
            <Scatter
              dataKey="ppv"
              fill="#ef4444"
              name="Distance vs PPV"
            />
          </ScatterChart>
        );

      case 'composed':
        return (
          <ComposedChart {...commonProps}>
            <CartesianGrid {...gridProps} />
            <XAxis dataKey="date" {...axisProps} />
            <YAxis yAxisId="left" {...axisProps} />
            <YAxis yAxisId="right" orientation="right" {...axisProps} />
            <Tooltip {...tooltipProps} />
            <Legend />
            
            <Bar yAxisId="left" dataKey="ppv" fill="#ef4444" opacity={0.6} name="PPV (mm/s)" />
            <Line yAxisId="right" type="monotone" dataKey="safetyScore" stroke="#10b981" strokeWidth={2} name="Safety Score %" />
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
        title="Ground & Air Vibration Monitoring"
        subtitle="Real-time vibration analysis and safety compliance monitoring"
        icon={Waves}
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
        
        {/* Safety Limits Control */}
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
                  Safety Limits Configuration
                </h3>
                <p className={`text-sm ${
                  isDarkMode ? 'text-yellow-300' : 'text-yellow-600'
                }`}>
                  Set regulatory compliance thresholds
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <label className={`text-sm ${
                  isDarkMode ? 'text-yellow-400' : 'text-yellow-700'
                }`}>
                  PPV Limit:
                </label>
                <input
                  type="number"
                  value={safetyLimits.ppv}
                  onChange={(e) => setSafetyLimits(prev => ({ ...prev, ppv: Number(e.target.value) }))}
                  className={`w-20 px-3 py-2 rounded-lg border text-sm ${
                    isDarkMode
                      ? 'bg-gray-700 border-gray-600 text-white'
                      : 'bg-white border-gray-300 text-gray-900'
                  }`}
                  min="0"
                  max="100"
                />
                <span className={`text-sm ${
                  isDarkMode ? 'text-yellow-400' : 'text-yellow-700'
                }`}>
                  mm/s
                </span>
              </div>
              <div className="flex items-center space-x-2">
                <label className={`text-sm ${
                  isDarkMode ? 'text-yellow-400' : 'text-yellow-700'
                }`}>
                  Air Blast Limit:
                </label>
                <input
                  type="number"
                  value={safetyLimits.airBlast}
                  onChange={(e) => setSafetyLimits(prev => ({ ...prev, airBlast: Number(e.target.value) }))}
                  className={`w-20 px-3 py-2 rounded-lg border text-sm ${
                    isDarkMode
                      ? 'bg-gray-700 border-gray-600 text-white'
                      : 'bg-white border-gray-300 text-gray-900'
                  }`}
                  min="0"
                  max="200"
                />
                <span className={`text-sm ${
                  isDarkMode ? 'text-yellow-400' : 'text-yellow-700'
                }`}>
                  dB
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <KPICard
            title="Avg PPV"
            value={kpiData.avgPPV.toFixed(2)}
            unit="mm/s"
            change={`${kpiData.trend > 0 ? '+' : ''}${kpiData.trend.toFixed(1)}%`}
            changeType={kpiData.trend > 0 ? 'negative' : 'positive'}
            icon={Waves}
            isDarkMode={isDarkMode}
          />
          <KPICard
            title="Avg Air Blast"
            value={kpiData.avgAirBlast.toFixed(1)}
            unit="dB"
            change={kpiData.avgAirBlast > safetyLimits.airBlast ? "Above Limit" : "Within Limits"}
            changeType={kpiData.avgAirBlast > safetyLimits.airBlast ? 'negative' : 'positive'}
            icon={Speaker}
            isDarkMode={isDarkMode}
          />
          <KPICard
            title="Compliance Rate"
            value={kpiData.complianceRate.toFixed(1)}
            unit="%"
            change={kpiData.complianceRate > 95 ? "Excellent" : kpiData.complianceRate > 85 ? "Good" : "Needs Improvement"}
            changeType={kpiData.complianceRate > 95 ? 'positive' : kpiData.complianceRate > 85 ? 'neutral' : 'negative'}
            icon={CheckCircle}
            isDarkMode={isDarkMode}
          />
          <KPICard
            title="Max Vibration"
            value={kpiData.maxVibration.toFixed(2)}
            unit="mm/s"
            change={kpiData.maxVibration > safetyLimits.ppv ? "Exceeded Limit" : "Within Limits"}
            changeType={kpiData.maxVibration > safetyLimits.ppv ? 'negative' : 'positive'}
            icon={Volume2}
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
                Vibration Monitoring Analysis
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
                value={vibrationMetric}
                onChange={(e) => setVibrationMetric(e.target.value)}
                className={`px-3 py-2 rounded-lg border text-sm ${
                  isDarkMode
                    ? 'bg-gray-700 border-gray-600 text-white'
                    : 'bg-white border-gray-300 text-gray-900'
                }`}
              >
                {vibrationMetrics.map(metric => (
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

        {/* Compliance Overview */}
        <div className={`${
          isDarkMode 
            ? 'bg-gray-800/50 border-gray-700' 
            : 'bg-white/90 border-gray-200'
        } backdrop-blur-sm border rounded-2xl p-6 mb-8`}>
          <h3 className={`text-xl font-semibold mb-4 ${
            isDarkMode ? 'text-white' : 'text-gray-900'
          }`}>
            Safety Compliance Overview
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
                  Compliant Readings
                </span>
              </div>
              <p className={`text-sm ${
                isDarkMode ? 'text-green-300' : 'text-green-600'
              }`}>
                All vibration levels within regulatory limits
              </p>
              <div className={`mt-2 text-lg font-bold ${
                isDarkMode ? 'text-green-400' : 'text-green-700'
              }`}>
                {processedData.filter(d => d.overallCompliance).length} records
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
                  Partial Compliance
                </span>
              </div>
              <p className={`text-sm ${
                isDarkMode ? 'text-yellow-300' : 'text-yellow-600'
              }`}>
                One parameter exceeds safety limits
              </p>
              <div className={`mt-2 text-lg font-bold ${
                isDarkMode ? 'text-yellow-400' : 'text-yellow-700'
              }`}>
                {processedData.filter(d => !d.overallCompliance && (d.ppvCompliant || d.airBlastCompliant)).length} records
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
                  Non-Compliant
                </span>
              </div>
              <p className={`text-sm ${
                isDarkMode ? 'text-red-300' : 'text-red-600'
              }`}>
                Multiple parameters exceed safety limits
              </p>
              <div className={`mt-2 text-lg font-bold ${
                isDarkMode ? 'text-red-400' : 'text-red-700'
              }`}>
                {processedData.filter(d => !d.ppvCompliant && !d.airBlastCompliant).length} records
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
                  AI Vibration Analysis
                </h3>
                <p className={`${
                  isDarkMode ? 'text-purple-300' : 'text-purple-700'
                }`}>
                  Predict and optimize blast patterns for minimal environmental impact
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
              <span>{isAIProcessing ? 'Analyzing...' : 'Vibration Analysis'}</span>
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
          analysisType="vibration_monitoring"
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
                Export Vibration Analysis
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

export default VibrationDashboard;
