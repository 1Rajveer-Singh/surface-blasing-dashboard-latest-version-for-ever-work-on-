import React, { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Calendar, Download, Filter, BarChart3, Menu, X, Brain, Zap, Target, AlertTriangle, CheckCircle, Activity, Lightbulb, Search, MessageSquare, TrendingUp, TrendingDown, Database } from 'lucide-react';

const BlastMeasurementAnalytics = ({ filteredData, DarkMode = false }) => {
  // State management
  const isDark = (!DarkMode);
  const [timeMode, setTimeMode] = useState('Daily');
  const [startYear, setStartYear] = useState(2021);
  const [endYear, setEndYear] = useState(2024);
  const [startDate, setStartDate] = useState('2023-06-29');
  const [endDate, setEndDate] = useState('2023-06-30');
  const [activeBars, setActiveBars] = useState({
    burden: true,
    spacing: true,
    stemming_length: true
  });
  const [isExportOpen, setIsExportOpen] = useState(false);
  const [selectedYear, setSelectedYear] = useState('2024');
  const [selectedMonth, setSelectedMonth] = useState('01');
  const [isExporting, setIsExporting] = useState(false);

  // AI related states
  const [showAIInsights, setShowAIInsights] = useState(false);
  const [aiAnalysisMode, setAiAnalysisMode] = useState('insights');
  const [isAIProcessing, setIsAIProcessing] = useState(false);
  const [aiAlerts, setAiAlerts] = useState([]);
  const [aiConfidence, setAiConfidence] = useState(0);
  const [aiModelVersion, setAiModelVersion] = useState('v3.1.0');

  const exportRef = useRef(null);
  const chartRef = useRef(null);

  // Click outside handler for export dropdown
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (exportRef.current && !exportRef.current.contains(event.target)) {
        setIsExportOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Data processing with memoization
  const processedData = useMemo(() => {
    const parseDate = (dateStr) => {
      const [day, month, year] = dateStr.split('-');
      return new Date(year, month - 1, day);
    };

    if (!filteredData || filteredData.length === 0) return [];

    let filtered = filteredData;

    // Time-based filtering
    if (timeMode === 'Daily') {
      const start = new Date(startDate);
      const end = new Date(endDate);
      filtered = filtered.filter(item => {
        const itemDate = parseDate(item.date);
        return itemDate >= start && itemDate <= end;
      });
    } else if (timeMode === 'Yearly') {
      filtered = filtered.filter(item => {
        const itemDate = parseDate(item.date);
        return itemDate.getFullYear() >= startYear && itemDate.getFullYear() <= endYear;
      });
    } else if (timeMode === 'Monthly') {
      filtered = filtered.filter(item => {
        const itemDate = parseDate(item.date);
        return itemDate.getFullYear() === parseInt(selectedYear) && 
               itemDate.getMonth() === parseInt(selectedMonth) - 1;
      });
    }

    return filtered.map(item => ({
      ...item,
      burden: parseFloat(item.burden) || 0,
      spacing: parseFloat(item.spacing) || 0,
      stemming_length: parseFloat(item.stemming_length) || 0,
      period: timeMode === 'Daily' ? item.date : 
              timeMode === 'Monthly' ? `${selectedYear}-${selectedMonth}` :
              item.date
    }));
  }, [filteredData, timeMode, startDate, endDate, startYear, endYear, selectedYear, selectedMonth]);

  // Calculate totals with error handling
  const totals = useMemo(() => {
    if (!processedData.length) return { burden: 0, spacing: 0, stemming_length: 0 };
    
    return processedData.reduce((acc, item) => ({
      burden: acc.burden + (item.burden || 0),
      spacing: acc.spacing + (item.spacing || 0),
      stemming_length: acc.stemming_length + (item.stemming_length || 0)
    }), { burden: 0, spacing: 0, stemming_length: 0 });
  }, [processedData]);

  const totalMeasurement = totals.burden + totals.spacing + totals.stemming_length;

  // AI Analysis Logic
  const aiAnalysis = useMemo(() => {
    try {
      if (!processedData || processedData.length < 5) return null;

      const burdenData = processedData.map(item => item.burden).filter(m => !isNaN(m) && m > 0 && isFinite(m));
      const spacingData = processedData.map(item => item.spacing).filter(m => !isNaN(m) && m > 0 && isFinite(m));
      const stemmingData = processedData.map(item => item.stemming_length).filter(m => !isNaN(m) && m > 0 && isFinite(m));

      if (burdenData.length < 5 || spacingData.length < 5 || stemmingData.length < 5) return null;

      const n = processedData.length;

      // Statistical Analysis
      const calculateStats = (data) => {
        const mean = data.reduce((sum, val) => sum + val, 0) / data.length;
        const variance = data.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / data.length;
        const stdDev = Math.sqrt(variance);
        const cv = mean > 0 ? stdDev / mean : 0;
        return { mean, stdDev, cv };
      };

      const burdenStats = calculateStats(burdenData);
      const spacingStats = calculateStats(spacingData);
      const stemmingStats = calculateStats(stemmingData);

      // Trend Analysis
      const calculateTrend = (data, meanVal) => {
        const xValues = data.map((_, i) => i);
        const yValues = data;
        const sumX = xValues.reduce((sum, x) => sum + x, 0);
        const sumY = yValues.reduce((sum, y) => sum + y, 0);
        const sumXY = xValues.reduce((sum, x, i) => sum + x * yValues[i], 0);
        const sumX2 = xValues.reduce((sum, x) => sum + x * x, 0);

        const denominator = (n * sumX2 - sumX * sumX);
        const slope = denominator !== 0 ? (n * sumXY - sumX * sumY) / denominator : 0;
        const direction = slope > 0.01 ? 'increasing' : (slope < -0.01 ? 'decreasing' : 'stable');
        const strength = Math.abs(slope * (n / meanVal));
        return { slope, direction, strength };
      };

      const burdenTrend = calculateTrend(burdenData, burdenStats.mean);
      const spacingTrend = calculateTrend(spacingData, spacingStats.mean);
      const stemmingTrend = calculateTrend(stemmingData, stemmingStats.mean);

      // Anomaly Detection
      const detectAnomalies = (data, stats, dataName) => {
        const anomalies = [];
        const zScoreThreshold = 2.5;

        data.forEach((value, i) => {
          if (stats.stdDev > 0) {
            const zScore = Math.abs(value - stats.mean) / stats.stdDev;
            if (zScore > zScoreThreshold) {
              anomalies.push({ 
                type: 'Z-Score', 
                value, 
                index: i, 
                severity: zScore > 3.5 ? 'high' : 'medium', 
                dataName 
              });
            }
          }
        });

        return anomalies;
      };

      const allAnomalies = [
        ...detectAnomalies(burdenData, burdenStats, 'Burden'),
        ...detectAnomalies(spacingData, spacingStats, 'Spacing'),
        ...detectAnomalies(stemmingData, stemmingStats, 'Stemming Length')
      ];

      // Predictive Analytics
      const predictFuture = (data, trendStats, currentStats, numPeriods = 3) => {
        const predictions = [];
        const xValues = data.map((_, i) => i);
        const sumX = xValues.reduce((sum, x) => sum + x, 0);
        const sumY = data.reduce((sum, y) => sum + y, 0);
        const sumXY = xValues.reduce((sum, x, i) => sum + x * data[i], 0);
        const sumX2 = xValues.reduce((sum, x) => sum + x * x, 0);

        const denominator = (n * sumX2 - sumX * sumX);
        const slope = denominator !== 0 ? (n * sumXY - sumX * sumY) / denominator : 0;
        const intercept = (sumY - slope * sumX) / n;

        const linearWeight = Math.min(0.8, 0.5 + (trendStats.strength * 2));
        const expSmoothWeight = 1 - linearWeight;

        for (let i = 1; i <= numPeriods; i++) {
          const futureIndex = n + i - 1;
          const linearPrediction = slope * futureIndex + intercept;
          const exponentialPrediction = data[data.length - 1];

          const finalPrediction = (linearPrediction * linearWeight) + (exponentialPrediction * expSmoothWeight);

          const baseConfidence = 0.95 - (i * 0.15);
          const stabilityBonus = Math.max(0, 0.1 - currentStats.cv);
          const dataQualityBonus = Math.min(0.1, n / 100);
          const confidence = Math.max(0.2, baseConfidence + stabilityBonus + dataQualityBonus);

          const upperBound = finalPrediction + (currentStats.stdDev * 1.96);
          const lowerBound = Math.max(0, finalPrediction - (currentStats.stdDev * 1.96));

          predictions.push({
            period: `Next Period ${i}`,
            predictedValue: Math.max(0, finalPrediction),
            confidence: confidence,
            upperBound,
            lowerBound
          });
        }
        return predictions;
      };

      const burdenPredictions = predictFuture(burdenData, burdenTrend, burdenStats);
      const spacingPredictions = predictFuture(spacingData, spacingTrend, spacingStats);
      const stemmingPredictions = predictFuture(stemmingData, stemmingTrend, stemmingStats);

      // Risk Assessment
      const calculateRiskScore = (stats, trend, anomalies) => {
        let score = 0;
        if (stats.cv > 0.3) score += 3;
        else if (stats.cv > 0.15) score += 2;

        if (trend.direction !== 'stable' && trend.strength > 0.2) score += 3;
        else if (trend.direction !== 'stable' && trend.strength > 0.1) score += 2;
        
        score += anomalies.filter(a => a.severity === 'high').length * 2;
        return score;
      };

      const burdenRiskScore = calculateRiskScore(burdenStats, burdenTrend, allAnomalies.filter(a => a.dataName === 'Burden'));
      const spacingRiskScore = calculateRiskScore(spacingStats, spacingTrend, allAnomalies.filter(a => a.dataName === 'Spacing'));
      const stemmingRiskScore = calculateRiskScore(stemmingStats, stemmingTrend, allAnomalies.filter(a => a.dataName === 'Stemming Length'));

      const overallRiskScore = burdenRiskScore + spacingRiskScore + stemmingRiskScore;
      const overallRiskLevel = overallRiskScore > 10 ? 'High' : (overallRiskScore > 5 ? 'Medium' : 'Low');

      // Recommendations
      const recommendations = [];

      const addRecommendation = (type, priority, message, action, impact, rootCauseHint) => {
        recommendations.push({ type, priority, message, action, impact, rootCauseHint });
      };

      if (burdenStats.cv > 0.2) {
        addRecommendation('Burden Consistency', 'high', 
          `Burden measurements show high variability (${(burdenStats.cv * 100).toFixed(1)}%). Inconsistent burden can affect blast performance.`, 
          'Review drilling patterns and quality control for burden measurements. Implement stricter checks.', 
          'Improved fragmentation and reduced flyrock.', 
          'Inaccurate drilling, geological variations, or measurement errors.');
      }

      if (spacingStats.cv > 0.2) {
        addRecommendation('Spacing Uniformity', 'high', 
          `Spacing measurements show high variability (${(spacingStats.cv * 100).toFixed(1)}%). Uniform spacing is crucial for efficient energy distribution.`, 
          'Ensure consistent marking and drilling of blast holes. Calibrate drilling equipment regularly.', 
          'Better energy distribution and reduced ground vibration.', 
          'Manual marking errors, drill deviation, or uneven bench faces.');
      }

      if (stemmingStats.cv > 0.2) {
        addRecommendation('Stemming Length Control', 'high', 
          `Stemming length measurements show high variability (${(stemmingStats.cv * 100).toFixed(1)}%). Inadequate stemming leads to gas escape and poor fragmentation.`, 
          'Implement strict procedures for measuring and loading stemming material. Use appropriate stemming material.', 
          'Improved blast efficiency and reduced air blast.', 
          'Inconsistent loading practices, or varying hole depths.');
      }

      if (allAnomalies.length > 0) {
        const highSeverityAnomalies = allAnomalies.filter(a => a.severity === 'high');
        if (highSeverityAnomalies.length > 0) {
          addRecommendation('Anomaly Investigation', 'critical', 
            `${highSeverityAnomalies.length} high-severity measurement anomalies detected. These indicate significant operational deviations.`, 
            'Conduct immediate root cause analysis for blasts on affected dates/periods.', 
            'Prevent recurrence of critical issues.', 
            'Equipment malfunction, human error, or unexpected geological conditions.');
        }
      }

      // Real-time Alerts
      const realTimeAlerts = [];
      if (burdenData.length > 0) {
        const latestBurden = burdenData[burdenData.length - 1];
        const latestSpacing = spacingData[spacingData.length - 1];
        const latestStemming = stemmingData[stemmingData.length - 1];

        if (burdenStats.stdDev > 0 && Math.abs(latestBurden - burdenStats.mean) > 2 * burdenStats.stdDev) {
          realTimeAlerts.push({ 
            type: 'Burden Deviation', 
            severity: 'high', 
            message: `Latest Burden (${latestBurden.toFixed(2)}m) is significantly off average.`, 
            timestamp: new Date().toISOString() 
          });
        }
        if (spacingStats.stdDev > 0 && Math.abs(latestSpacing - spacingStats.mean) > 2 * spacingStats.stdDev) {
          realTimeAlerts.push({ 
            type: 'Spacing Deviation', 
            severity: 'high', 
            message: `Latest Spacing (${latestSpacing.toFixed(2)}m) is significantly off average.`, 
            timestamp: new Date().toISOString() 
          });
        }
        if (stemmingStats.stdDev > 0 && Math.abs(latestStemming - stemmingStats.mean) > 2 * stemmingStats.stdDev) {
          realTimeAlerts.push({ 
            type: 'Stemming Deviation', 
            severity: 'high', 
            message: `Latest Stemming Length (${latestStemming.toFixed(2)}m) is significantly off average.`, 
            timestamp: new Date().toISOString() 
          });
        }
      }

      return {
        burdenStats, spacingStats, stemmingStats,
        burdenTrend, spacingTrend, stemmingTrend,
        allAnomalies,
        burdenPredictions, spacingPredictions, stemmingPredictions,
        overallRisk: overallRiskLevel,
        recommendations,
        realTimeAlerts,
        dataQuality: n > 10 ? 'High' : n > 5 ? 'Medium' : 'Low',
        modelAccuracy: Math.max(0.6, 1 - Math.max(burdenStats.cv, spacingStats.cv, stemmingStats.cv))
      };

    } catch (error) {
      console.error('AI Analysis Error:', error);
      return null;
    }
  }, [processedData]);

  // Simulate AI processing time with error handling
  useEffect(() => {
    if (showAIInsights) {
      setIsAIProcessing(true);
      const timer = setTimeout(() => {
        try {
          if (aiAnalysis && aiAnalysis.modelAccuracy) {
            setAiConfidence((aiAnalysis.modelAccuracy * 100).toFixed(1));
          }
        } catch (error) {
          console.error('AI Confidence Error:', error);
          setAiConfidence('85');
        }
        setIsAIProcessing(false);
      }, 1500 + Math.random() * 1000);
      return () => clearTimeout(timer);
    }
  }, [showAIInsights, aiAnalysisMode, aiAnalysis]);

  // Update AI alerts with error handling
  useEffect(() => {
    try {
      if (aiAnalysis && aiAnalysis.realTimeAlerts) {
        setAiAlerts(aiAnalysis.realTimeAlerts);
      } else {
        setAiAlerts([]);
      }
    } catch (error) {
      console.error('AI Alerts Error:', error);
      setAiAlerts([]);
    }
  }, [aiAnalysis]);

  // Chart data preparation
  const chartData = useMemo(() => {
    if (!processedData.length) return [];
    
    return processedData.map(item => ({
      name: item.period,
      burden: activeBars.burden ? item.burden : null,
      spacing: activeBars.spacing ? item.spacing : null,
      stemming_length: activeBars.stemming_length ? item.stemming_length : null,
    }));
  }, [processedData, activeBars]);

  // Bar toggle handler
  const handleBarToggle = useCallback((bar) => {
    setActiveBars(prev => ({ ...prev, [bar]: !prev[bar] }));
  }, []);

  // Custom tooltip for the chart
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className={`p-3 rounded-lg shadow-lg border ${isDark ? 'bg-gray-800 border-gray-600' : 'bg-white border-gray-200'}`}>
          <p className={`font-medium ${isDark ? 'text-white' : 'text-gray-900'}`}>{`Period: ${label}`}</p>
          {payload.map((entry, index) => (
            <p key={index} style={{ color: entry.color }}>
              {`${entry.dataKey.replace('_', ' ')}: ${entry.value?.toFixed(2)}m`}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className={`p-6 ${isDark ? 'bg-gray-900 text-white' : 'bg-gray-50 text-gray-900'} rounded-lg shadow-lg`}>
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center space-x-3">
          <BarChart3 className={`w-8 h-8 ${isDark ? 'text-blue-400' : 'text-blue-600'}`} />
          <div>
            <h2 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
              Burden, Spacing & Stemming Length Analytics
            </h2>
            <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
              Advanced measurement analysis with AI insights
            </p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          {/* AI Toggle Button */}
          <button
            onClick={() => setShowAIInsights(!showAIInsights)}
            className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-all duration-200 ${
              showAIInsights 
                ? 'bg-blue-600 text-white shadow-lg transform scale-105' 
                : isDark 
                  ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' 
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            <Brain className={`w-4 h-4 ${showAIInsights ? 'animate-pulse' : ''}`} />
            <span>AI {showAIInsights ? 'ON' : 'OFF'}</span>
            {showAIInsights && (
              <span className="text-xs bg-white/20 px-2 py-1 rounded-full">
                {aiModelVersion}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Time Mode Selection */}
      <div className="mb-6">
        <div className="flex flex-wrap gap-2 mb-4">
          {['Daily', 'Monthly', 'Yearly'].map((mode) => (
            <button
              key={mode}
              onClick={() => setTimeMode(mode)}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                timeMode === mode
                  ? 'bg-blue-600 text-white'
                  : isDark
                    ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              {mode}
            </button>
          ))}
        </div>

        {/* Time Range Controls */}
        {timeMode === 'Daily' && (
          <div className="flex flex-wrap gap-4">
            <div>
              <label className={`block text-sm font-medium mb-1 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                Start Date
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className={`px-3 py-2 border rounded-lg ${
                  isDark ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300 text-gray-900'
                }`}
              />
            </div>
            <div>
              <label className={`block text-sm font-medium mb-1 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                End Date
              </label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className={`px-3 py-2 border rounded-lg ${
                  isDark ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300 text-gray-900'
                }`}
              />
            </div>
          </div>
        )}

        {timeMode === 'Monthly' && (
          <div className="flex flex-wrap gap-4">
            <div>
              <label className={`block text-sm font-medium mb-1 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                Year
              </label>
              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(e.target.value)}
                className={`px-3 py-2 border rounded-lg ${
                  isDark ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300 text-gray-900'
                }`}
              >
                {[2021, 2022, 2023, 2024].map(year => (
                  <option key={year} value={year}>{year}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={`block text-sm font-medium mb-1 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                Month
              </label>
              <select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                className={`px-3 py-2 border rounded-lg ${
                  isDark ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300 text-gray-900'
                }`}
              >
                {Array.from({length: 12}, (_, i) => (
                  <option key={i+1} value={String(i+1).padStart(2, '0')}>
                    {new Date(2024, i, 1).toLocaleString('default', { month: 'long' })}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}

        {timeMode === 'Yearly' && (
          <div className="flex flex-wrap gap-4">
            <div>
              <label className={`block text-sm font-medium mb-1 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                Start Year
              </label>
              <select
                value={startYear}
                onChange={(e) => setStartYear(parseInt(e.target.value))}
                className={`px-3 py-2 border rounded-lg ${
                  isDark ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300 text-gray-900'
                }`}
              >
                {[2021, 2022, 2023, 2024].map(year => (
                  <option key={year} value={year}>{year}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={`block text-sm font-medium mb-1 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                End Year
              </label>
              <select
                value={endYear}
                onChange={(e) => setEndYear(parseInt(e.target.value))}
                className={`px-3 py-2 border rounded-lg ${
                  isDark ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300 text-gray-900'
                }`}
              >
                {[2021, 2022, 2023, 2024].map(year => (
                  <option key={year} value={year}>{year}</option>
                ))}
              </select>
            </div>
          </div>
        )}
      </div>

      {/* Chart Controls */}
      <div className="mb-6">
        <h3 className={`text-lg font-semibold mb-3 ${isDark ? 'text-white' : 'text-gray-900'}`}>
          Chart Controls
        </h3>
        <div className="flex flex-wrap gap-3">
          {Object.entries(activeBars).map(([key, isActive]) => (
            <button
              key={key}
              onClick={() => handleBarToggle(key)}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg font-medium transition-colors ${
                isActive
                  ? 'bg-blue-600 text-white'
                  : isDark
                    ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              <div className={`w-3 h-3 rounded ${
                key === 'burden' ? 'bg-blue-500' :
                key === 'spacing' ? 'bg-green-500' : 'bg-purple-500'
              }`} />
              <span className="capitalize">{key.replace('_', ' ')}</span>
            </button>
          ))}
        </div>
      </div>

      {/* AI Insights Panel */}
      {showAIInsights && (
        <div className={`mb-6 p-4 rounded-lg border-2 border-dashed ${
          isDark ? 'border-blue-600 bg-blue-900/20' : 'border-blue-300 bg-blue-50/50'
        }`}>
          <div className="flex justify-between items-center mb-4">
            <h3 className={`text-xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
              AI Analysis Engine {aiModelVersion}
            </h3>
            {isAIProcessing ? (
              <div className="flex items-center space-x-2">
                <Activity className="w-4 h-4 animate-spin text-blue-500" />
                <span className="text-sm text-blue-500">Processing...</span>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <CheckCircle className="w-4 h-4 text-green-500" />
                <span className="text-sm text-green-500">Ready</span>
                <span className="text-xs text-gray-500">({aiConfidence}% confidence)</span>
              </div>
            )}
          </div>

          {/* AI Mode Selector */}
          <div className="flex flex-wrap gap-2 mb-4">
            {[
              { key: 'insights', label: 'Statistical Insights', icon: Database },
              { key: 'predictions', label: 'Predictions', icon: TrendingUp },
              { key: 'recommendations', label: 'Recommendations', icon: Lightbulb },
              { key: 'realtime', label: 'Real-time Alerts', icon: AlertTriangle }
            ].map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                onClick={() => setAiAnalysisMode(key)}
                className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  aiAnalysisMode === key
                    ? 'bg-blue-600 text-white'
                    : isDark
                      ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{label}</span>
              </button>
            ))}
          </div>

          {/* AI Content based on mode */}
          {!isAIProcessing && aiAnalysis && (
            <div className="space-y-4">
              {aiAnalysisMode === 'insights' && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className={`p-3 rounded-lg border ${isDark ? 'bg-gray-700 border-gray-600' : 'bg-gray-100 border-gray-200'} space-y-2`}>
                    <p className="font-semibold">Burden Distribution</p>
                    <div className="space-y-1">
                      <div className="flex justify-between text-sm">
                        <span>Mean:</span> 
                        <span className="font-medium">{aiAnalysis?.burdenStats?.mean?.toFixed(2) || 'N/A'}m</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Std Dev:</span> 
                        <span className="font-medium">{aiAnalysis?.burdenStats?.stdDev?.toFixed(2) || 'N/A'}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>CV:</span> 
                        <span className="font-medium">{aiAnalysis?.burdenStats?.cv ? (aiAnalysis.burdenStats.cv * 100).toFixed(1) : 'N/A'}%</span>
                      </div>
                    </div>
                  </div>
                  <div className={`p-3 rounded-lg border ${isDark ? 'bg-gray-700 border-gray-600' : 'bg-gray-100 border-gray-200'} space-y-2`}>
                    <p className="font-semibold">Spacing Distribution</p>
                    <div className="space-y-1">
                      <div className="flex justify-between text-sm">
                        <span>Mean:</span> 
                        <span className="font-medium">{aiAnalysis?.spacingStats?.mean?.toFixed(2) || 'N/A'}m</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Std Dev:</span> 
                        <span className="font-medium">{aiAnalysis?.spacingStats?.stdDev?.toFixed(2) || 'N/A'}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>CV:</span> 
                        <span className="font-medium">{aiAnalysis?.spacingStats?.cv ? (aiAnalysis.spacingStats.cv * 100).toFixed(1) : 'N/A'}%</span>
                      </div>
                    </div>
                  </div>
                  <div className={`p-3 rounded-lg border ${isDark ? 'bg-gray-700 border-gray-600' : 'bg-gray-100 border-gray-200'} space-y-2`}>
                    <p className="font-semibold">Stemming Length Distribution</p>
                    <div className="space-y-1">
                      <div className="flex justify-between text-sm">
                        <span>Mean:</span> 
                        <span className="font-medium">{aiAnalysis?.stemmingStats?.mean?.toFixed(2) || 'N/A'}m</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Std Dev:</span> 
                        <span className="font-medium">{aiAnalysis?.stemmingStats?.stdDev?.toFixed(2) || 'N/A'}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>CV:</span> 
                        <span className="font-medium">{aiAnalysis?.stemmingStats?.cv ? (aiAnalysis.stemmingStats.cv * 100).toFixed(1) : 'N/A'}%</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {aiAnalysisMode === 'predictions' && (
                <div className="space-y-4">
                  <h4 className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>Predictive Analytics</h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {['burdenPredictions', 'spacingPredictions', 'stemmingPredictions'].map((predType, idx) => (
                      <div key={predType} className={`p-3 rounded-lg border ${isDark ? 'bg-gray-700 border-gray-600' : 'bg-gray-100 border-gray-200'} space-y-2`}>
                        <p className="font-semibold capitalize">{predType.replace('Predictions', '')} Forecast</p>
                        {aiAnalysis?.[predType]?.slice(0, 2).map((pred, i) => (
                          <div key={i} className="text-sm space-y-1">
                            <div className="flex justify-between">
                              <span>{pred.period}:</span>
                              <span className="font-medium">{pred.predictedValue?.toFixed(2)}m</span>
                            </div>
                            <div className="text-xs text-gray-500">
                              Confidence: {(pred.confidence * 100).toFixed(0)}%
                            </div>
                          </div>
                        ))}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {aiAnalysisMode === 'recommendations' && (
                <div className="space-y-3">
                  <h4 className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>AI Recommendations</h4>
                  {aiAnalysis?.recommendations?.length > 0 ? (
                    aiAnalysis.recommendations.map((rec, i) => (
                      <div key={i} className={`p-3 rounded-lg border-l-4 ${
                        rec.priority === 'critical' ? 'border-red-500 bg-red-50 dark:bg-red-900/20' :
                        rec.priority === 'high' ? 'border-orange-500 bg-orange-50 dark:bg-orange-900/20' :
                        'border-yellow-500 bg-yellow-50 dark:bg-yellow-900/20'
                      } ${isDark ? 'bg-gray-700' : 'bg-gray-100'}`}>
                        <div className="flex items-start space-x-2">
                          {rec.priority === 'critical' ? 
                            <AlertTriangle className="w-5 h-5 text-red-500 mt-0.5" /> :
                            <Lightbulb className="w-5 h-5 text-orange-500 mt-0.5" />
                          }
                          <div className="flex-1">
                            <p className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>{rec.type}</p>
                            <p className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'} mb-2`}>{rec.message}</p>
                            <p className={`text-sm font-medium ${isDark ? 'text-blue-400' : 'text-blue-600'}`}>
                              Action: {rec.action}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                      No specific recommendations at this time. Your measurements appear to be within normal ranges.
                    </p>
                  )}
                </div>
              )}

              {aiAnalysisMode === 'realtime' && (
                <div className="space-y-3">
                  <h4 className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>Real-time Alerts</h4>
                  {aiAlerts?.length > 0 ? (
                    aiAlerts.map((alert, i) => (
                      <div key={i} className={`p-3 rounded-lg border-l-4 border-red-500 ${
                        isDark ? 'bg-red-900/20' : 'bg-red-50'
                      }`}>
                        <div className="flex items-start space-x-2">
                          <AlertTriangle className="w-5 h-5 text-red-500 mt-0.5" />
                          <div className="flex-1">
                            <p className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>{alert.type}</p>
                            <p className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>{alert.message}</p>
                            <p className="text-xs text-gray-500">
                              {new Date(alert.timestamp).toLocaleString()}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className={`p-3 rounded-lg ${isDark ? 'bg-green-900/20' : 'bg-green-50'} border-l-4 border-green-500`}>
                      <div className="flex items-center space-x-2">
                        <CheckCircle className="w-5 h-5 text-green-500" />
                        <p className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                          All systems normal. No active alerts.
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className={`p-4 rounded-lg ${isDark ? 'bg-gray-800' : 'bg-white'} shadow`}>
          <div className="flex items-center justify-between">
            <div>
              <p className={`text-sm font-medium ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                Total Burden
              </p>
              <p className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                {totals.burden.toFixed(1)}m
              </p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <div className="w-6 h-6 bg-blue-500 rounded" />
            </div>
          </div>
        </div>

        <div className={`p-4 rounded-lg ${isDark ? 'bg-gray-800' : 'bg-white'} shadow`}>
          <div className="flex items-center justify-between">
            <div>
              <p className={`text-sm font-medium ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                Total Spacing
              </p>
              <p className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                {totals.spacing.toFixed(1)}m
              </p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <div className="w-6 h-6 bg-green-500 rounded" />
            </div>
          </div>
        </div>

        <div className={`p-4 rounded-lg ${isDark ? 'bg-gray-800' : 'bg-white'} shadow`}>
          <div className="flex items-center justify-between">
            <div>
              <p className={`text-sm font-medium ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                Total Stemming
              </p>
              <p className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                {totals.stemming_length.toFixed(1)}m
              </p>
            </div>
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <div className="w-6 h-6 bg-purple-500 rounded" />
            </div>
          </div>
        </div>

        <div className={`p-4 rounded-lg ${isDark ? 'bg-gray-800' : 'bg-white'} shadow`}>
          <div className="flex items-center justify-between">
            <div>
              <p className={`text-sm font-medium ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                Data Points
              </p>
              <p className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                {processedData.length}
              </p>
            </div>
            <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-between">
              <BarChart3 className="w-6 h-6 text-gray-500 mx-auto" />
            </div>
          </div>
        </div>
      </div>

      {/* Chart */}
      <div className={`p-6 rounded-lg ${isDark ? 'bg-gray-800' : 'bg-white'} shadow`}>
        <div className="flex justify-between items-center mb-4">
          <h3 className={`text-lg font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>
            Measurement Trends
          </h3>
        </div>
        
        <div className="h-96">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#374151' : '#e5e7eb'} />
              <XAxis 
                dataKey="name" 
                stroke={isDark ? '#9CA3AF' : '#6B7280'}
                fontSize={12}
              />
              <YAxis 
                stroke={isDark ? '#9CA3AF' : '#6B7280'}
                fontSize={12}
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              {activeBars.burden && (
                <Bar dataKey="burden" fill="#3B82F6" name="Burden (m)" />
              )}
              {activeBars.spacing && (
                <Bar dataKey="spacing" fill="#10B981" name="Spacing (m)" />
              )}
              {activeBars.stemming_length && (
                <Bar dataKey="stemming_length" fill="#8B5CF6" name="Stemming Length (m)" />
              )}
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* No Data Message */}
      {processedData.length === 0 && (
        <div className={`text-center p-8 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
          <BarChart3 className="w-16 h-16 mx-auto mb-4 opacity-50" />
          <p className="text-lg font-semibold mb-2">No Data Available</p>
          <p>Please select a different time range or check your data filters.</p>
        </div>
      )}
    </div>
  );
};

export default BlastMeasurementAnalytics;
