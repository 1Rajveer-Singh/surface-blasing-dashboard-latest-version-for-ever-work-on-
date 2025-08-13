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
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false); // Not used for mobile menu toggle in this version
  const [selectedYear, setSelectedYear] = useState('2024');
  const [selectedMonth, setSelectedMonth] = useState('01');
  const [isExporting, setIsExporting] = useState(false);

  // AI related states
  const [showAIInsights, setShowAIInsights] = useState(false);
  const [aiAnalysisMode, setAiAnalysisMode] = useState('insights'); // 'insights', 'predictions', 'recommendations', 'realtime', 'optimization'
  const [isAIProcessing, setIsAIProcessing] = useState(false);
  const [aiLearningMode, setAiLearningMode] = useState(true); // Placeholder for future learning mode
  const [aiAlerts, setAiAlerts] = useState([]);
  const [aiConfidence, setAiConfidence] = useState(0);
  const [aiModelVersion, setAiModelVersion] = useState('v3.1.0'); // AI model version for this component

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

  // Data processing with memoization - Fixed field names
  const processedData = useMemo(() => {
    const parseDate = (dateStr) => {
      const [day, month, year] = dateStr.split('-');
      return {
        date: new Date(year, month - 1, day),
        year: parseInt(year),
        month: month,
        formattedDate: `${day}/${month}/${year}`
      };
    };

    // Ensure filteredData is an array before filtering
    const dataToProcess = filteredData || [];

    // Filter data with correct field names
    let validData = dataToProcess.filter(item => {
      return item.burden !== undefined && item.burden !== null && !isNaN(item.burden) &&
             item.spacing !== undefined && item.spacing !== null && !isNaN(item.spacing) &&
             item.sremming_length !== undefined && item.sremming_length !== null && !isNaN(item.sremming_length) && // Note: using the real field name 'sremming_length'
             item.blastdate;
    });

    validData = validData.filter(item => {
      const parsedDate = parseDate(item.blastdate);
      
      if (timeMode === 'Yearly') {
        return parsedDate.year >= startYear && parsedDate.year <= endYear;
      } else if (timeMode === 'Monthly') {
        return parsedDate.year.toString() === selectedYear && 
               parsedDate.month === selectedMonth;
      } else { // Daily
        const start = new Date(startDate);
        const end = new Date(endDate);
        // Set time to 00:00:00 for accurate date comparison
        start.setHours(0, 0, 0, 0);
        end.setHours(23, 59, 59, 999);
        return parsedDate.date >= start && parsedDate.date <= end;
      }
    });

    if (timeMode === 'Yearly') {
      const yearlyData = {};
      validData.forEach(item => {
        const { year } = parseDate(item.blastdate);
        if (!yearlyData[year]) {
          yearlyData[year] = {
            period: year.toString(),
            burden: [],
            spacing: [],
            stemming_length: []
          };
        }
        yearlyData[year].burden.push(item.burden);
        yearlyData[year].spacing.push(item.spacing);
        yearlyData[year].stemming_length.push(item.sremming_length); // Fixed field name
      });

      return Object.values(yearlyData)
        .map(year => ({
          period: year.period,
          burden: parseFloat((year.burden.reduce((a, b) => a + b, 0) / year.burden.length).toFixed(2)),
          spacing: parseFloat((year.spacing.reduce((a, b) => a + b, 0) / year.spacing.length).toFixed(2)),
          stemming_length: parseFloat((year.stemming_length.reduce((a, b) => a + b, 0) / year.stemming_length.length).toFixed(2))
        }))
        .sort((a, b) => parseInt(a.period) - parseInt(b.period));
    }

    // For daily and monthly views, sort by date
    return validData.map(item => ({
      period: parseDate(item.blastdate).formattedDate,
      burden: item.burden,
      spacing: item.spacing,
      stemming_length: item.sremming_length // Fixed field name
    })).sort((a, b) => parseDate(a.period).date - parseDate(b.period).date); // Ensure sorting by actual date
  }, [filteredData, timeMode, startYear, endYear, startDate, endDate, selectedYear, selectedMonth]);

  // Calculate totals with memoization
  const totals = useMemo(() => {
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
      if (!processedData || processedData.length < 5) return null; // Need sufficient data for meaningful AI

      const burdenData = processedData.map(item => item.burden).filter(m => !isNaN(m) && m > 0 && isFinite(m));
      const spacingData = processedData.map(item => item.spacing).filter(m => !isNaN(m) && m > 0 && isFinite(m));
      const stemmingData = processedData.map(item => item.stemming_length).filter(m => !isNaN(m) && m > 0 && isFinite(m));

      if (burdenData.length < 5 || spacingData.length < 5 || stemmingData.length < 5) return null;

      const n = processedData.length; // Number of data points

    // --- Statistical Analysis ---
    const calculateStats = (data) => {
      const mean = data.reduce((sum, val) => sum + val, 0) / data.length;
      const variance = data.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / data.length;
      const stdDev = Math.sqrt(variance);
      const cv = mean > 0 ? stdDev / mean : 0; // Coefficient of Variation
      return { mean, stdDev, cv };
    };

    const burdenStats = calculateStats(burdenData);
    const spacingStats = calculateStats(spacingData);
    const stemmingStats = calculateStats(stemmingData);

    // --- Trend Analysis (using Linear Regression on time index) ---
    const calculateTrend = (data, meanVal) => {
      const xValues = data.map((_, i) => i);
      const yValues = data;
      const sumX = xValues.reduce((sum, x) => sum + x, 0);
      const sumY = yValues.reduce((sum, y) => sum + y, 0);
      const sumXY = xValues.reduce((sum, x, i) => sum + x * yValues[i], 0);
      const sumX2 = xValues.reduce((sum, x) => sum + x * x, 0);

      const denominator = (n * sumX2 - sumX * sumX);
      const slope = denominator !== 0 ? (n * sumXY - sumX * sumY) / denominator : 0;
      const direction = slope > 0.01 ? 'increasing' : (slope < -0.01 ? 'decreasing' : 'stable'); // Threshold for 'stable'
      const strength = Math.abs(slope * (n / meanVal)); // Normalized slope as strength
      return { slope, direction, strength };
    };

    const burdenTrend = calculateTrend(burdenData, burdenStats.mean);
    const spacingTrend = calculateTrend(spacingData, spacingStats.mean);
    const stemmingTrend = calculateTrend(stemmingData, stemmingStats.mean);

    // --- Anomaly Detection (Z-Score, IQR, and EWMA) ---
    const detectAnomalies = (data, stats, dataName) => {
      const anomalies = [];
      const zScoreThreshold = 2.5;
      const ewmaAlpha = 0.2;
      const ewmaStdDevMultiplier = 2.5;

      let ewma = data[0];
      for (let i = 0; i < data.length; i++) {
        const value = data[i];

        // Z-score
        if (stats.stdDev > 0) {
          const zScore = Math.abs(value - stats.mean) / stats.stdDev;
          if (zScore > zScoreThreshold) {
            anomalies.push({ type: 'Z-Score', value, index: i, severity: zScore > 3.5 ? 'high' : 'medium', dataName });
          }
        }

        // EWMA
        if (i > 0) {
          ewma = ewmaAlpha * value + (1 - ewmaAlpha) * ewma;
          const deviation = Math.abs(value - ewma);
          // Simplified EWMA StdDev approximation
          const ewmaStdDev = stats.stdDev * Math.sqrt(ewmaAlpha / (2 - ewmaAlpha)); 
          if (ewmaStdDev > 0 && deviation > ewmaStdDevMultiplier * ewmaStdDev) {
            anomalies.push({ type: 'EWMA', value, index: i, severity: deviation > (ewmaStdDevMultiplier * 1.5) * ewmaStdDev ? 'high' : 'medium', dataName });
          }
        }
      }

      // IQR
      const sortedData = [...data].sort((a, b) => a - b);
      const q1 = sortedData[Math.floor(data.length * 0.25)];
      const q3 = sortedData[Math.floor(data.length * 0.75)];
      const iqr = q3 - q1;
      const lowerBound = q1 - 1.5 * iqr;
      const upperBound = q3 + 1.5 * iqr;

      data.forEach((value, i) => {
        if (value < lowerBound || value > upperBound) {
          anomalies.push({ type: 'IQR', value, index: i, severity: 'high', dataName });
        }
      });

      // Filter unique anomalies and assign highest severity
      const uniqueAnomalies = {};
      anomalies.forEach(a => {
        const key = `${a.index}-${a.value}-${a.dataName}`;
        if (!uniqueAnomalies[key] || (uniqueAnomalies[key].severity === 'medium' && a.severity === 'high')) {
          uniqueAnomalies[key] = a;
        }
      });

      return Object.values(uniqueAnomalies);
    };

    const allAnomalies = [
      ...detectAnomalies(burdenData, burdenStats, 'Burden'),
      ...detectAnomalies(spacingData, spacingStats, 'Spacing'),
      ...detectAnomalies(stemmingData, stemmingStats, 'Stemming Length')
    ];

    // --- Predictive Analytics (Adaptive Hybrid Model) ---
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

      // Adaptive weighting: more linear if strong trend, more exponential if stable
      const linearWeight = Math.min(0.8, 0.5 + (trendStats.strength * 2));
      const expSmoothWeight = 1 - linearWeight;

      for (let i = 1; i <= numPeriods; i++) {
        const futureIndex = n + i - 1;
        const linearPrediction = slope * futureIndex + intercept;
        const exponentialPrediction = data[data.length - 1]; // Simple last value for exponential smoothing for prediction

        const finalPrediction = (linearPrediction * linearWeight) + (exponentialPrediction * expSmoothWeight);

        // Confidence based on data length, variability, and prediction horizon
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

    // --- Risk Assessment ---
    // Higher CV or strong increasing/decreasing trends (away from ideal) contribute to higher risk
    const calculateRiskScore = (stats, trend, anomalies) => {
      let score = 0;
      if (stats.cv > 0.3) score += 3; // High variability
      else if (stats.cv > 0.15) score += 2; // Medium variability

      if (trend.direction !== 'stable' && trend.strength > 0.2) score += 3; // Strong non-stable trend
      else if (trend.direction !== 'stable' && trend.strength > 0.1) score += 2; // Moderate non-stable trend
      
      score += anomalies.filter(a => a.severity === 'high').length * 2; // High severity anomalies
      return score;
    };

    const burdenRiskScore = calculateRiskScore(burdenStats, burdenTrend, allAnomalies.filter(a => a.dataName === 'Burden'));
    const spacingRiskScore = calculateRiskScore(spacingStats, spacingTrend, allAnomalies.filter(a => a.dataName === 'Spacing'));
    const stemmingRiskScore = calculateRiskScore(stemmingStats, stemmingTrend, allAnomalies.filter(a => a.dataName === 'Stemming Length'));

    const overallRiskScore = burdenRiskScore + spacingRiskScore + stemmingRiskScore;
    const overallRiskLevel = overallRiskScore > 10 ? 'High' : (overallRiskScore > 5 ? 'Medium' : 'Low');


    // --- Recommendations ---
    const recommendations = [];

    const addRecommendation = (type, priority, message, action, impact, rootCauseHint) => {
      recommendations.push({ type, priority, message, action, impact, rootCauseHint });
    };

    // Burden Recommendations
    if (burdenStats.cv > 0.2) {
      addRecommendation('Burden Consistency', 'high', `Burden measurements show high variability (${(burdenStats.cv * 100).toFixed(1)}%). Inconsistent burden can affect blast performance.`, 'Review drilling patterns and quality control for burden measurements. Implement stricter checks.', 'Improved fragmentation and reduced flyrock.', 'Inaccurate drilling, geological variations, or measurement errors.');
    }
    if (burdenTrend.direction !== 'stable' && burdenTrend.strength > 0.1) {
      addRecommendation('Burden Trend Management', 'medium', `Burden is ${burdenTrend.direction} with strength ${(burdenTrend.strength * 100).toFixed(1)}%. This requires attention.`, 'Analyze recent changes in rock properties or drilling equipment. Adjust blast design parameters accordingly.', 'Optimal burden for current conditions.', 'Changes in rock mass, drill bit wear, or operator technique.');
    }

    // Spacing Recommendations
    if (spacingStats.cv > 0.2) {
      addRecommendation('Spacing Uniformity', 'high', `Spacing measurements show high variability (${(spacingStats.cv * 100).toFixed(1)}%). Uniform spacing is crucial for efficient energy distribution.`, 'Ensure consistent marking and drilling of blast holes. Calibrate drilling equipment regularly.', 'Better energy distribution and reduced ground vibration.', 'Manual marking errors, drill deviation, or uneven bench faces.');
    }
    if (spacingTrend.direction !== 'stable' && spacingTrend.strength > 0.1) {
      addRecommendation('Spacing Trend Management', 'medium', `Spacing is ${spacingTrend.direction} with strength ${(spacingTrend.strength * 100).toFixed(1)}%.`, 'Re-evaluate blast design principles for spacing based on current rock conditions. Train drilling personnel.', 'Consistent blast results.', 'Changes in rock structure, or lack of adherence to design.');
    }

    // Stemming Length Recommendations
    if (stemmingStats.cv > 0.2) {
      addRecommendation('Stemming Length Control', 'high', `Stemming length measurements show high variability (${(stemmingStats.cv * 100).toFixed(1)}%). Inadequate stemming leads to gas escape and poor fragmentation.`, 'Implement strict procedures for measuring and loading stemming material. Use appropriate stemming material.', 'Improved blast efficiency and reduced air blast.', 'Inconsistent loading practices, or varying hole depths.');
    }
    if (stemmingTrend.direction !== 'stable' && stemmingTrend.strength > 0.1) {
      addRecommendation('Stemming Length Trend Management', 'medium', `Stemming length is ${stemmingTrend.direction} with strength ${(stemmingTrend.strength * 100).toFixed(1)}%.`, 'Investigate changes in drilling accuracy or charging procedures influencing stemming length.', 'Optimized energy confinement.', 'Drill hole deviation, or changes in charging equipment.');
    }

    // General Anomaly Recommendation
    if (allAnomalies.length > 0) {
      const highSeverityAnomalies = allAnomalies.filter(a => a.severity === 'high');
      if (highSeverityAnomalies.length > 0) {
        addRecommendation('Anomaly Investigation', 'critical', `${highSeverityAnomalies.length} high-severity measurement anomalies detected. These indicate significant operational deviations.`, `Conduct immediate root cause analysis for blasts on affected dates/periods (e.g., ${highSeverityAnomalies.map(a => processedData[a.index]?.period || 'N/A').join(', ')}).`, 'Prevent recurrence of critical issues.', 'Equipment malfunction, human error, or unexpected geological conditions.');
      }
    }

    // --- Real-time Alerts ---
    const realTimeAlerts = [];
    const latestBurden = burdenData[burdenData.length - 1];
    const latestSpacing = spacingData[spacingData.length - 1];
    const latestStemming = stemmingData[stemmingData.length - 1];

    if (burdenStats.stdDev > 0 && Math.abs(latestBurden - burdenStats.mean) > 2 * burdenStats.stdDev) {
      realTimeAlerts.push({ type: 'Burden Deviation', severity: 'high', message: `Latest Burden (${latestBurden.toFixed(2)}m) is significantly off average.`, timestamp: new Date().toISOString() });
    }
    if (spacingStats.stdDev > 0 && Math.abs(latestSpacing - spacingStats.mean) > 2 * spacingStats.stdDev) {
      realTimeAlerts.push({ type: 'Spacing Deviation', severity: 'high', message: `Latest Spacing (${latestSpacing.toFixed(2)}m) is significantly off average.`, timestamp: new Date().toISOString() });
    }
    if (stemmingStats.stdDev > 0 && Math.abs(latestStemming - stemmingStats.mean) > 2 * stemmingStats.stdDev) {
      realTimeAlerts.push({ type: 'Stemming Deviation', severity: 'high', message: `Latest Stemming Length (${latestStemming.toFixed(2)}m) is significantly off average.`, timestamp: new Date().toISOString() });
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
      modelAccuracy: Math.max(0.6, 1 - Math.max(burdenStats.cv, spacingStats.cv, stemmingStats.cv)) // Combined CV for overall accuracy
    };

    } catch (error) {
      console.error('AI Analysis Error:', error);
      return null; // Return null on any error to prevent component crash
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
          setAiConfidence('85'); // Fallback confidence value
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
        setAiAlerts([]); // Clear alerts if no valid analysis
      }
    } catch (error) {
      console.error('AI Alerts Error:', error);
      setAiAlerts([]); // Clear alerts on error
    }
  }, [aiAnalysis]);


  // Toggle bar visibility
  const toggleBar = (bar) => {
    setActiveBars(prev => ({ ...prev, [bar]: !prev[bar] }));
  };

  // Enhanced export functionality with direct chartRef access
  const exportData = async (format) => {
    setIsExporting(true);
    const timestamp = new Date().toISOString().split('T')[0];
    const filename = `burden-spacing-stemming-${timeMode.toLowerCase()}-${timestamp}`;

    try {
      // Wait a moment to ensure the chart is fully rendered
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Get chart container directly from the chartRef
      if (!chartRef.current) {
        throw new Error('Chart container reference not found. Please try again.');
      }
      
      // Find the chart container
      const chartContainer = chartRef.current;

      if (format === 'png' || format === 'jpeg') {
        try {
          // Dynamically import html2canvas
          const { default: html2canvas } = await import('html2canvas');

          // Use html2canvas with more robust settings for better rendering
          const canvas = await html2canvas(chartContainer, {
            backgroundColor: isDark ? '#1f2937' : '#ffffff',
            scale: 2, // Reduced scale to avoid memory issues
            useCORS: true,
            logging: false,
            allowTaint: true,
            removeContainer: false,
            ignoreElements: (element) => element.classList?.contains('export-ignore'),
            onclone: (clonedDoc) => {
              // Remove any problematic CSS that might cause parsing issues
              const style = clonedDoc.createElement('style');
              style.textContent = `
                * {
                  color: ${isDark ? '#ffffff' : '#000000'} !important;
                  background-color: ${isDark ? '#1f2937' : '#ffffff'} !important;
                }
                .recharts-cartesian-grid-horizontal line,
                .recharts-cartesian-grid-vertical line {
                  stroke: ${isDark ? '#374151' : '#e5e7eb'} !important;
                }
                .recharts-text {
                  fill: ${isDark ? '#9ca3af' : '#6b7280'} !important;
                }
              `;
              clonedDoc.head.appendChild(style);
            }
          });
          
          // Create a new, larger canvas that includes space for title and metadata
          const finalCanvas = document.createElement('canvas');
          const ctx = finalCanvas.getContext('2d');
          
          // Add padding for title area
          const titleHeight = 70;
          finalCanvas.width = canvas.width;
          finalCanvas.height = canvas.height + titleHeight;
          
          // Fill background
          ctx.fillStyle = isDark ? '#1f2937' : '#ffffff';
          ctx.fillRect(0, 0, finalCanvas.width, finalCanvas.height);
          
          // Add title and metadata
          ctx.fillStyle = isDark ? '#ffffff' : '#000000';
          ctx.font = 'bold 24px Arial';
          ctx.textAlign = 'center';
          ctx.fillText(`Burden Spacing Stemming - ${timeMode} View`, finalCanvas.width / 2, 30);
          ctx.font = '16px Arial';
          ctx.fillText(`${processedData.length} records | Generated: ${new Date().toLocaleDateString()}`, finalCanvas.width / 2, 55);
          
          // Draw the chart canvas onto our new canvas
          ctx.drawImage(canvas, 0, titleHeight);
          
          // Export the canvas
          const dataUrl = finalCanvas.toDataURL(`image/${format}`, format === 'jpeg' ? 0.95 : 1.0);
          
          // Create download link
          const link = document.createElement('a');
          link.download = `${filename}.${format}`;
          link.href = dataUrl;
          link.click();
          setIsExporting(false);
        } catch (canvasError) {
          console.error('Canvas export error:', canvasError);
          // Fallback to SVG export if canvas fails
          try {
            const svgElement = chartContainer.querySelector('svg');
            if (svgElement) {
              const svgData = new XMLSerializer().serializeToString(svgElement);
              const canvas = document.createElement('canvas');
              const ctx = canvas.getContext('2d');
              const img = new Image();
              
              img.onload = () => {
                canvas.width = svgElement.clientWidth * 2;
                canvas.height = svgElement.clientHeight * 2;
                ctx.scale(2, 2);
                ctx.fillStyle = isDark ? '#1f2937' : '#ffffff';
                ctx.fillRect(0, 0, canvas.width, canvas.height);
                ctx.drawImage(img, 0, 0);
                
                const dataUrl = canvas.toDataURL(`image/${format}`, format === 'jpeg' ? 0.95 : 1.0);
                const link = document.createElement('a');
                link.download = `${filename}.${format}`;
                link.href = dataUrl;
                link.click();
                setIsExporting(false);
              };
              
              img.src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svgData)));
            } else {
              throw new Error('No chart found for export');
            }
          } catch (fallbackError) {
            alert(`Export failed: ${fallbackError.message}. Please try CSV export instead.`);
            setIsExporting(false);
          }
        }
      } else if (format === 'svg') {
        // Find the SVG element within our chart container - try different selectors
        let svgElement = chartContainer.querySelector('svg') || 
                         chartContainer.querySelector('.recharts-surface') || 
                         chartContainer.querySelector('.recharts-wrapper svg');
        
        if (!svgElement) {
          // As a fallback, look for any SVG in the chart container
          const svgs = chartContainer.getElementsByTagName('svg');
          if (svgs.length > 0) {
            svgElement = svgs[0];
          } else {
            throw new Error('SVG element not found within the chart container');
          }
        }
        
        // Clone the SVG to avoid modifying the original
        const svgClone = svgElement.cloneNode(true);
        
        // Set explicit size if not already present
        if (!svgClone.hasAttribute('width') || !svgClone.hasAttribute('height')) {
          const rect = svgElement.getBoundingClientRect();
          svgClone.setAttribute('width', rect.width);
          svgClone.setAttribute('height', rect.height);
        }
        
        // Create SVG with proper XML declaration and namespace
        const svgContent = svgClone.outerHTML;
        const fullSvgContent = `<?xml version="1.0" encoding="UTF-8" standalone="no"?>
<!DOCTYPE svg PUBLIC "-//W3C//DTD SVG 1.1//EN" "http://www.w3.org/Graphics/SVG/1.1/DTD/svg11.dtd">
<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" version="1.1" width="${svgClone.getAttribute('width')}" height="${svgClone.getAttribute('height')}" style="background-color: ${isDark ? '#1f2937' : '#ffffff'}">
  <title>Burden Spacing Stemming - ${timeMode}</title>
  <desc>Generated on: ${new Date().toLocaleString()}</desc>
  ${svgContent.replace(/<svg[^>]*>/, '').replace('</svg>', '')}
</svg>`;
        
        // Create download link
        const blob = new Blob([fullSvgContent], {type: 'image/svg+xml'});
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.download = `${filename}.svg`;
        link.href = url;
        link.click();
        URL.revokeObjectURL(url);
        setIsExporting(false);
      } else if (format === 'pdf') {
        try {
          // Dynamically import html2canvas
          const { default: html2canvas } = await import('html2canvas');
          // Dynamically import jspdf
          const { jsPDF } = await import('jspdf');
          
          // Create canvas representation of chart with better quality
          const canvas = await html2canvas(chartContainer, {
            backgroundColor: isDark ? '#1f2937' : '#ffffff',
            scale: 2, // Reduced scale to avoid memory issues
            useCORS: true,
            allowTaint: true,
            logging: false,
            windowWidth: window.innerWidth,
            windowHeight: window.innerHeight,
            onclone: (clonedDoc) => {
              // Remove any problematic CSS that might cause parsing issues
              const style = clonedDoc.createElement('style');
              style.textContent = `
                * {
                  color: ${isDark ? '#ffffff' : '#000000'} !important;
                  background-color: ${isDark ? '#1f2937' : '#ffffff'} !important;
                }
                .recharts-cartesian-grid-horizontal line,
                .recharts-cartesian-grid-vertical line {
                  stroke: ${isDark ? '#374151' : '#e5e7eb'} !important;
                }
                .recharts-text {
                  fill: ${isDark ? '#9ca3af' : '#6b7280'} !important;
                }
              `;
              clonedDoc.head.appendChild(style);
            }
          });
            
          const imgData = canvas.toDataURL('image/png', 1.0);
          
          // Create PDF with appropriate size and orientation
          
          // Use landscape orientation for better chart display
          const doc = new jsPDF('l', 'mm', 'a4');
          
          // A4 landscape dimensions
          const pageWidth = 297;
          const pageHeight = 210;
          const margin = 15;
          
          // Add title and metadata
          doc.setFontSize(18);
          doc.text('Burden Spacing Stemming Analytics', margin, margin + 5);
          
          doc.setFontSize(12);
          doc.text(`${timeMode} View`, margin, margin + 12);
          doc.text(`Generated: ${new Date().toLocaleString()}`, margin, margin + 19);
          
          // Add date range info
          let dateRangeText = '';
          if (timeMode === 'Daily') {
            dateRangeText = `Date Range: ${startDate} to ${endDate}`;
          } else if (timeMode === 'Monthly') {
            const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 
                               'July', 'August', 'September', 'October', 'November', 'December'];
            dateRangeText = `Month: ${monthNames[parseInt(selectedMonth) - 1]} ${selectedYear}`;
          } else {
            dateRangeText = `Year Range: ${startYear} to ${endYear}`;
          }
          doc.text(dateRangeText, margin, margin + 26);
          
          // Add basic statistics
          doc.setFontSize(10);
          doc.text(`Records: ${processedData.length} | Burden: ${totals.burden.toFixed(2)}m | Spacing: ${totals.spacing.toFixed(2)}m | Stemming: ${totals.stemming_length.toFixed(2)}m`, margin, margin + 33);
          
          // Calculate dimensions to fit chart optimally
          const availableWidth = pageWidth - (margin * 2);
          const availableHeight = pageHeight - margin - 40; // Top margin + text height
          
          // Calculate scaling to fit the chart
          const chartAspectRatio = canvas.width / canvas.height;
          let imgWidth = availableWidth;
          let imgHeight = imgWidth / chartAspectRatio;
          
          // If height is too large, scale by height instead
          if (imgHeight > availableHeight) {
            imgHeight = availableHeight;
            imgWidth = imgHeight * chartAspectRatio;
          }
          
          // Center the chart horizontally
          const xPos = (pageWidth - imgWidth) / 2; // FIX: Corrected variable name from 'pagePageWidth' to 'pageWidth'
          
          // Add the chart image
          doc.addImage(imgData, 'PNG', xPos, margin + 40, imgWidth, imgHeight);
          
          // Save PDF
          doc.save(`${filename}.pdf`);
          setIsExporting(false);
        } catch (pdfError) {
          console.error("PDF generation error:", pdfError);
          alert(`PDF export failed: ${pdfError.message}. Please try CSV export instead.`);
          setIsExporting(false);
        }
      } else if (format === 'csv') {
        const headers = ['Period', 'Burden (m)', 'Spacing (m)', 'Stemming Length (m)'];
        const csvContent = [
          headers.join(','),
          ...processedData.map(row => 
            [row.period, row.burden, row.spacing, row.stemming_length].join(',')
          )
        ].join('\n');
        
        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${filename}.csv`;
        a.click();
        URL.revokeObjectURL(url);
        setIsExporting(false);
      }
    } catch (error) {
      alert(`Export failed: ${error.message}`);
      setIsExporting(false);
    }
    setIsExportOpen(false);
  };

  // Custom tooltip
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className={`p-4 rounded-lg shadow-lg border ${
          isDark ? 'bg-gray-800 border-gray-600 text-white' : 'bg-white border-gray-200'
        }`}>
          <p className="font-semibold mb-2">{label}</p>
          {payload.map((entry, index) => (
            <div key={index} className="flex items-center gap-2">
              <div 
                className="w-3 h-3 rounded-full"
                style={{ backgroundColor: entry.color }}
              />
              <span className="capitalize">{entry.dataKey.replace('_', ' ')}: {entry.value}m</span>
            </div>
          ))}
        </div>
      );
    }
    return null;
  };

  // Summary card data
  const summaryCards = [
    {
      title: 'Burden',
      value: totals.burden.toFixed(2),
      unit: 'm',
      percentage: totalMeasurement > 0 ? ((totals.burden / totalMeasurement) * 100).toFixed(1) : '0.0',
      icon: '📏',
      color: 'from-blue-500 to-blue-600'
    },
    {
      title: 'Spacing',
      value: totals.spacing.toFixed(2),
      unit: 'm',
      percentage: totalMeasurement > 0 ? ((totals.spacing / totalMeasurement) * 100).toFixed(1) : '0.0',
      icon: '📐',
      color: 'from-green-500 to-green-600'
    },
    {
      title: 'Stemming Length',
      value: totals.stemming_length.toFixed(2),
      unit: 'm',
      percentage: totalMeasurement > 0 ? ((totals.stemming_length / totalMeasurement) * 100).toFixed(1) : '0.0',
      icon: '📊',
      color: 'from-purple-500 to-purple-600'
    },
    {
      title: 'Total Measurement',
      value: totalMeasurement.toFixed(2),
      unit: 'm',
      percentage: '100.0',
      icon: '🎯',
      color: 'from-orange-500 to-orange-600'
    }
  ];

  return (
    <div className={`min-h-screen transition-all duration-300 ${
      isDark 
        ? 'bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900 text-white' 
        : 'bg-gradient-to-br from-blue-50 via-white to-purple-50 text-gray-900'
    }`}>
      {/* Header */}
      <div className={`sticky top-0 z-40 backdrop-blur-md border-b ${
        isDark ? 'bg-gray-900/80 border-gray-700' : 'bg-white/80 border-gray-200'
      }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo and Title */}
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <BarChart3 className="w-6 h-6 sm:w-8 sm:h-8 text-blue-500" />
                <h1 className="text-lg sm:text-xl font-bold">Burden Spacing Stemming</h1>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center space-x-4">
              {/* AI Insights Button */}
              <button
                onClick={() => setShowAIInsights(!showAIInsights)}
                className={`flex items-center gap-2 px-3 sm:px-4 py-2 rounded-lg font-medium transition-all duration-200 text-sm sm:text-base ${
                  showAIInsights
                    ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-lg'
                    : isDark
                      ? 'bg-gray-700 hover:bg-gray-600 text-white'
                      : 'bg-gray-100 hover:bg-gray-200 text-gray-900'
                }`}
              >
                <Brain className="w-4 h-4" />
                <span className="hidden sm:inline">AI Engine</span>
                <span className="sm:hidden">AI</span>
                {aiLearningMode && <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" title="AI is in learning mode" />}
                {isAIProcessing && <div className="w-2 h-2 bg-yellow-400 rounded-full animate-pulse" title="AI is processing" />}
                {aiAlerts.length > 0 && !isAIProcessing && (
                  <span className="bg-red-500 text-white text-xs px-2 py-1 rounded-full" title={`${aiAlerts.length} new alerts`}>
                    {aiAlerts.length}
                  </span>
                )}
              </button>

              {/* Export Button - Always visible */}
              <div className="relative z-50" ref={exportRef}>
              <button
                onClick={() => setIsExportOpen(!isExportOpen)}
                disabled={isExporting}
                className={`flex items-center gap-2 px-3 sm:px-4 py-2 rounded-lg font-medium transition-colors text-sm sm:text-base ${
                  isDark 
                    ? 'bg-blue-600 hover:bg-blue-700 text-white' 
                    : 'bg-blue-500 hover:bg-blue-600 text-white'
                } disabled:opacity-50`}
              >
                <Download className="w-4 h-4" />
                {isExporting ? 'Exporting...' : 'Export'}
              </button>

              {/* Export Dropdown */}
              {isExportOpen && (
                <div className={`absolute right-0 mt-2 w-48 sm:w-56 rounded-lg shadow-lg border z-[9999] ${
                  isDark ? 'bg-gray-800 border-gray-600' : 'bg-white border-gray-200'
                }`}>
                  <div className="py-2">
                    <div className="px-3 py-2 text-xs font-semibold text-gray-500 uppercase tracking-wider">
                      Export Formats
                    </div>
                    {[
                      { format: 'png', label: 'PNG Image' },
                      { format: 'jpeg', label: 'JPEG Image' },
                      { format: 'svg', label: 'SVG Vector' },
                      { format: 'pdf', label: 'PDF Report' },
                      { format: 'csv', label: 'CSV Data' }
                    ].map((item) => (
                      <button
                        key={item.format}
                        onClick={() => exportData(item.format)}
                        disabled={isExporting}
                        className={`flex items-center w-full text-left px-4 py-2 text-sm transition-colors disabled:opacity-50 ${
                          isDark ? 'hover:bg-gray-700' : 'hover:bg-gray-50'
                        }`}
                      >
                        <span className="w-6 text-center mr-3">{item.label.split(' ')[0]}</span>
                        {item.label.split(' ').slice(1).join(' ')}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-8">
        {/* Controls Panel - Desktop Optimized */}
        <div className={`rounded-xl p-4 sm:p-6 mb-6 sm:mb-8 backdrop-blur-sm ${
          isDark ? 'bg-gray-800/50 border border-gray-700' : 'bg-white/50 border border-gray-200'
        }`}>
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 sm:gap-6 items-start">
            {/* Time Mode and Range Controls */}
            <div className="lg:col-span-2 space-y-4">
              <h3 className="font-semibold flex items-center gap-2 text-sm sm:text-base">
                <Calendar className="w-4 h-4" />
                Time Range
              </h3>
              
              {/* Time Mode Selection */}
              <div className={`flex rounded-lg p-1 ${isDark ? 'bg-gray-700' : 'bg-gray-100'}`}>
                {['Daily', 'Monthly', 'Yearly'].map((mode) => (
                  <button
                    key={mode}
                    onClick={() => setTimeMode(mode)}
                    className={`flex-1 px-2 sm:px-3 py-2 rounded-md text-xs sm:text-sm font-medium transition-colors ${
                      timeMode === mode
                        ? 'bg-blue-500 text-white'
                        : isDark ? 'text-gray-300 hover:text-white' : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>

              {/* Date Range Controls */}
              {timeMode === 'Yearly' && (
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs sm:text-sm font-medium mb-2">Start Year</label>
                    <input
                      type="number"
                      value={startYear}
                      onChange={(e) => setStartYear(parseInt(e.target.value))}
                      className={`w-full px-3 py-2 rounded-lg border text-sm ${
                        isDark ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300'
                      }`}
                    />
                  </div>
                  <div>
                    <label className="block text-xs sm:text-sm font-medium mb-2">End Year</label>
                    <input
                      type="number"
                      value={endYear}
                      onChange={(e) => setEndYear(parseInt(e.target.value))}
                      className={`w-full px-3 py-2 rounded-lg border text-sm ${
                        isDark ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300'
                      }`}
                    />
                  </div>
                </div>
              )}

              {timeMode === 'Monthly' && (
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs sm:text-sm font-medium mb-2">Year</label>
                    <select
                      value={selectedYear}
                      onChange={(e) => setSelectedYear(e.target.value)}
                      className={`w-full px-3 py-2 rounded-lg border text-sm ${
                        isDark ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300'
                      }`}
                    >
                      {[2020, 2021, 2022, 2023, 2024].map(year => (
                        <option key={year} value={year}>{year}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs sm:text-sm font-medium mb-2">Month</label>
                    <select
                      value={selectedMonth}
                      onChange={(e) => setSelectedMonth(e.target.value)}
                      className={`w-full px-3 py-2 rounded-lg border text-sm ${
                        isDark ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300'
                      }`}
                    >
                      {[
                        { value: '01', label: 'January' },
                        { value: '02', label: 'February' },
                        { value: '03', label: 'March' },
                        { value: '04', label: 'April' },
                        { value: '05', label: 'May' },
                        { value: '06', label: 'June' },
                        { value: '07', label: 'July' },
                        { value: '08', label: 'August' },
                        { value: '09', label: 'September' },
                        { value: '10', label: 'October' },
                        { value: '11', label: 'November' },
                        { value: '12', label: 'December' }
                      ].map(month => (
                        <option key={month.value} value={month.value}>{month.label}</option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              {timeMode === 'Daily' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs sm:text-sm font-medium mb-2">Start Date</label>
                    <input
                      type="date"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      className={`w-full px-3 py-2 rounded-lg border text-sm ${
                        isDark ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300'
                      }`}
                    />
                  </div>
                  <div>
                    <label className="block text-xs sm:text-sm font-medium mb-2">End Date</label>
                    <input
                      type="date"
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                      className={`w-full px-3 py-2 rounded-lg border text-sm ${
                        isDark ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300'
                      }`}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Vertical Separator */}
            <div className="hidden lg:block w-px bg-gray-300 dark:bg-gray-600 mx-4"></div>

            {/* Measurement Toggle Controls */}
            <div className="lg:col-span-1 space-y-4">
              <h3 className="font-semibold flex items-center gap-2 text-sm sm:text-base">
                <Filter className="w-4 h-4" />
                Measurements
              </h3>
              
              <div className="space-y-3">
                {[
                  { key: 'burden', label: 'Burden', color: 'bg-blue-500' },
                  { key: 'spacing', label: 'Spacing', color: 'bg-green-500' },
                  { key: 'stemming_length', label: 'Stemming Length', color: 'bg-purple-500' }
                ].map((item) => (
                  <button
                    key={item.key}
                    onClick={() => toggleBar(item.key)}
                    className={`flex items-center gap-3 w-full p-3 rounded-lg transition-all text-sm ${
                      activeBars[item.key]
                        ? isDark ? 'bg-gray-700' : 'bg-gray-100'
                        : isDark ? 'bg-gray-800/50' : 'bg-gray-50/50'
                    }`}
                  >
                    <div className={`w-4 h-4 rounded-full ${item.color} ${
                      activeBars[item.key] ? 'opacity-100' : 'opacity-30'
                    }`} />
                    <span className={`font-medium ${
                      activeBars[item.key] ? '' : 'opacity-50'
                    }`}>
                      {item.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Summary Cards - Responsive Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6 sm:mb-8">
          {summaryCards.map((card, index) => (
            <div
              key={index}
              className={`p-3 sm:p-6 rounded-xl backdrop-blur-sm border transition-all hover:scale-105 ${
                isDark 
                  ? 'bg-gray-800/50 border-gray-700 hover:bg-gray-800/70' 
                  : 'bg-white/50 border-gray-200 hover:bg-white/70'
              }`}
            >
              <div className="flex items-center justify-between mb-2 sm:mb-3">
                <span className="text-lg sm:text-2xl">{card.icon}</span>
                <div className={`px-1 sm:px-2 py-1 rounded-full text-xs font-medium bg-gradient-to-r ${card.color} text-white`}>
                  {card.percentage}%
                </div>
              </div>
              <h3 className="text-xs sm:text-sm font-medium opacity-75 mb-1">{card.title}</h3>
              <div className="flex items-baseline gap-1">
                <span className="text-lg sm:text-2xl font-bold">{card.value}</span>
                <span className="text-xs sm:text-sm opacity-75">{card.unit}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Chart Section & AI Insights (Side-by-Side on large screens) */}
        <div className={`flex flex-col lg:flex-row gap-6`}>
          {/* Chart Section (Left/Main Column) */}
          <div className={`flex-1 rounded-xl p-4 sm:p-6 backdrop-blur-sm border ${
            isDark ? 'bg-gray-800/50 border-gray-700' : 'bg-white/50 border-gray-200'
          }`} ref={chartRef}>
            <div className="mb-4 sm:mb-6">
              <h2 className="text-lg sm:text-xl font-bold mb-2">Measurement Analysis</h2>
              <p className="opacity-75 text-sm sm:text-base">
                {timeMode} view showing burden, spacing, and stemming length measurements
              </p>
            </div>

            <div className="h-80 sm:h-96">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={processedData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#374151' : '#e5e7eb'} />
                  <XAxis 
                    dataKey="period" 
                    stroke={isDark ? '#9ca3af' : '#6b7280'}
                    fontSize={10}
                    angle={timeMode === 'Daily' ? -45 : 0} // Rotate labels only for daily view
                    textAnchor={timeMode === 'Daily' ? 'end' : 'middle'}
                    height={timeMode === 'Daily' ? 80 : 30} // Adjust height for rotated labels
                  />
                  <YAxis 
                    stroke={isDark ? '#9ca3af' : '#6b7280'}
                    fontSize={10}
                    label={{ value: 'Measurements (m)', angle: -90, position: 'insideLeft' }}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend wrapperStyle={{ fontSize: '12px' }} />
                  
                  {activeBars.burden && (
                    <Bar dataKey="burden" name="Burden" fill="#3b82f6" radius={[2, 2, 0, 0]} />
                  )}
                  {activeBars.spacing && (
                    <Bar dataKey="spacing" name="Spacing" fill="#10b981" radius={[2, 2, 0, 0]} />
                  )}
                  {activeBars.stemming_length && (
                    <Bar dataKey="stemming_length" name="Stemming Length" fill="#8b5cf6" radius={[2, 2, 0, 0]} />
                  )}
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* AI Insights Panel (Right Column on large screens) */}
          {showAIInsights && (
            <div className={`lg:w-[380px] lg:min-w-[320px] lg:max-w-[400px] flex-shrink-0 rounded-xl p-4 sm:p-6 backdrop-blur-sm border ${
              isDark ? 'bg-gradient-to-br from-purple-900/30 to-blue-900/30 border-purple-500/30' : 'bg-gradient-to-br from-purple-50/80 to-blue-50/80 border-purple-200/50'
            } lg:max-h-[calc(100vh-160px)] lg:overflow-y-auto`}>
              <div className="flex items-center justify-between gap-4 mb-6">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-xl ${isDark ? 'bg-purple-600' : 'bg-purple-500'}`}>
                    <Brain className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h2 className={`text-xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                      AI Engine
                    </h2>
                    <div className="flex items-center flex-wrap gap-x-2 gap-y-1 mt-1">
                      <span className={`text-xs px-2 py-1 rounded-full ${isDark ? 'bg-green-900 text-green-300' : 'bg-green-100 text-green-700'}`}>
                        Model {aiModelVersion}
                      </span>
                      {!isAIProcessing && aiAnalysis && (
                        <span className={`text-xs px-2 py-1 rounded-full ${isDark ? 'bg-blue-900 text-blue-300' : 'bg-blue-100 text-blue-700'}`}>
                          {aiConfidence}% Confidence
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* AI Mode Toggle */}
              <div className={`flex rounded-xl p-1 mb-6 ${isDark ? 'bg-gray-700' : 'bg-gray-100'} flex-wrap justify-center`}>
                {[
                  { key: 'insights', label: 'Insights', icon: Lightbulb },
                  { key: 'predictions', label: 'Predictions', icon: TrendingUp },
                  { key: 'recommendations', label: 'Actions', icon: Target },
                  { key: 'realtime', label: 'Real-time', icon: Activity },
                  { key: 'optimization', label: 'Optimize', icon: Zap }
                ].map(({ key, label, icon: Icon }) => (
                  <button
                    key={key}
                    onClick={() => setAiAnalysisMode(key)}
                    className={`flex items-center justify-center flex-1 min-w-[80px] px-2 py-2 rounded-lg font-medium text-sm transition-all duration-200 m-0.5 ${
                      aiAnalysisMode === key
                        ? isDark ? 'bg-purple-600 text-white shadow-lg' : 'bg-purple-500 text-white shadow-md'
                        : isDark ? 'text-gray-300 hover:bg-gray-600' : 'text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    <Icon className="w-4 h-4 mr-1" />
                    {label}
                  </button>
                ))}
              </div>

              {isAIProcessing ? (
                <div className="flex flex-col items-center justify-center py-16">
                  <div className="relative mb-4">
                    <div className="w-12 h-12 border-4 border-purple-500 border-t-transparent rounded-full animate-spin"></div>
                    <div className="absolute inset-0 w-12 h-12 border-4 border-blue-500 border-b-transparent rounded-full animate-spin" style={{animationDirection: 'reverse'}}></div>
                  </div>
                  <span className={`text-lg font-bold mb-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                    AI Engine Processing...
                  </span>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-purple-500 rounded-full animate-pulse"></div>
                    <span className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                      Running advanced algorithms
                    </span>
                  </div>
                </div>
              ) : !aiAnalysis ? (
                <div className={`p-6 rounded-xl border-2 border-dashed ${isDark ? 'border-gray-600 bg-gray-800/30' : 'bg-gray-300 bg-gray-50/50'} text-center`}>
                  <Database className={`w-10 h-10 mx-auto mb-4 ${isDark ? 'text-yellow-400' : 'text-yellow-500'}`} />
                  <h3 className={`font-semibold mb-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                    Insufficient Data
                  </h3>
                  <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
                    The AI engine requires at least 5 data points for meaningful analysis.
                  </p>
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Insights Mode */}
                  {aiAnalysisMode === 'insights' && (
                    <div className="space-y-4">
                      <h3 className={`text-lg font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>Key Insights</h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3"> {/* Adjusted grid for responsiveness */}
                        <div className={`p-3 rounded-lg border ${isDark ? 'bg-gray-700 border-gray-600' : 'bg-gray-100 border-gray-200'}`}>
                          <p className="text-sm text-gray-500">Avg Burden</p>
                          <p className="font-bold text-lg">{aiAnalysis?.burdenStats?.mean?.toFixed(2) || 'N/A'}m</p>
                        </div>
                        <div className={`p-3 rounded-lg border ${isDark ? 'bg-gray-700 border-gray-600' : 'bg-gray-100 border-gray-200'}`}>
                          <p className="text-sm text-gray-500">Avg Spacing</p>
                          <p className="font-bold text-lg">{aiAnalysis?.spacingStats?.mean?.toFixed(2) || 'N/A'}m</p>
                        </div>
                        <div className={`p-3 rounded-lg border ${isDark ? 'bg-gray-700 border-gray-600' : 'bg-gray-100 border-gray-200'}`}>
                          <p className="text-sm text-gray-500">Avg Stemming</p>
                          <p className="font-bold text-lg">{aiAnalysis?.stemmingStats?.mean?.toFixed(2) || 'N/A'}m</p>
                        </div>
                        <div className={`p-3 rounded-lg border ${isDark ? 'bg-gray-700 border-gray-600' : 'bg-gray-100 border-gray-200'}`}>
                          <p className="text-sm text-gray-500">Overall Risk</p>
                          <p className={`font-bold text-lg capitalize ${aiAnalysis?.overallRisk === 'High' ? 'text-red-500' : aiAnalysis?.overallRisk === 'Medium' ? 'text-yellow-500' : 'text-green-500'}`}>
                            {aiAnalysis?.overallRisk || 'Unknown'}
                          </p>
                        </div>
                      </div>
                      <div className={`p-3 rounded-lg border ${isDark ? 'bg-gray-700 border-gray-600' : 'bg-gray-100 border-gray-200'}`}>
                        <h4 className={`font-semibold mb-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>Trends & Variability</h4>
                        <div className="space-y-1">
                          <div className="flex justify-between text-sm"><span>Burden:</span> <span className={`font-medium capitalize ${aiAnalysis?.burdenTrend?.direction === 'increasing' ? 'text-red-500' : aiAnalysis?.burdenTrend?.direction === 'decreasing' ? 'text-red-500' : 'text-green-500'}`}>{aiAnalysis?.burdenTrend?.direction || 'Unknown'} (CV: {aiAnalysis?.burdenStats?.cv ? (aiAnalysis.burdenStats.cv * 100).toFixed(1) : 'N/A'}%)</span></div>
                          <div className="flex justify-between text-sm"><span>Spacing:</span> <span className={`font-medium capitalize ${aiAnalysis?.spacingTrend?.direction === 'increasing' ? 'text-red-500' : aiAnalysis?.spacingTrend?.direction === 'decreasing' ? 'text-red-500' : 'text-green-500'}`}>{aiAnalysis?.spacingTrend?.direction || 'Unknown'} (CV: {aiAnalysis?.spacingStats?.cv ? (aiAnalysis.spacingStats.cv * 100).toFixed(1) : 'N/A'}%)</span></div>
                          <div className="flex justify-between text-sm"><span>Stemming:</span> <span className={`font-medium capitalize ${aiAnalysis?.stemmingTrend?.direction === 'increasing' ? 'text-red-500' : aiAnalysis?.stemmingTrend?.direction === 'decreasing' ? 'text-red-500' : 'text-green-500'}`}>{aiAnalysis?.stemmingTrend?.direction || 'Unknown'} (CV: {aiAnalysis?.stemmingStats?.cv ? (aiAnalysis.stemmingStats.cv * 100).toFixed(1) : 'N/A'}%)</span></div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Predictions Mode */}
                  {aiAnalysisMode === 'predictions' && (
                    <div className="space-y-4">
                      <h3 className={`text-lg font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>Future Predictions</h3>
                      {[
                        { name: 'Burden', data: aiAnalysis?.burdenPredictions || [], color: 'text-blue-500' },
                        { name: 'Spacing', data: aiAnalysis?.spacingPredictions || [], color: 'text-green-500' },
                        { name: 'Stemming Length', data: aiAnalysis?.stemmingPredictions || [], color: 'text-purple-500' }
                      ].map((metric, metricIdx) => (
                        <div key={metricIdx} className={`p-3 rounded-lg border ${isDark ? 'bg-gray-700 border-gray-600' : 'bg-gray-100 border-gray-200'} space-y-1`}>
                          <p className={`font-semibold ${metric.color}`}>{metric.name} Predictions:</p>
                          {metric.data && metric.data.length > 0 ? metric.data.map((pred, idx) => (
                            <div key={idx} className="ml-2 text-sm space-y-0.5">
                              <p className="font-medium">{pred.period}: <span className="font-bold">{pred.predictedValue?.toFixed(2) || 'N/A'}m</span></p>
                              <p className="text-xs text-gray-400">Confidence: {pred.confidence ? (pred.confidence * 100).toFixed(0) : 'N/A'}%</p>
                              <p className="text-xs text-gray-400 break-words">Range: {pred.lowerBound?.toFixed(2) || 'N/A'}m - {pred.upperBound?.toFixed(2) || 'N/A'}m</p>
                            </div>
                          )) : (
                            <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>No prediction data available.</p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Recommendations Mode */}
                  {aiAnalysisMode === 'recommendations' && (
                    <div className="space-y-4">
                      <h3 className={`text-lg font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>Actionable Recommendations</h3>
                      {aiAnalysis?.recommendations && aiAnalysis.recommendations.length > 0 ? (
                        aiAnalysis.recommendations.map((rec, idx) => (
                          <div key={idx} className={`p-3 rounded-lg border-l-4 ${
                            rec.priority === 'critical' ? 'border-red-500' : rec.priority === 'high' ? 'border-yellow-500' : 'border-blue-500'
                          } ${isDark ? 'bg-gray-700' : 'bg-gray-100'} space-y-1`}>
                            <p className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'} break-words`}>{rec.type || 'General'} <span className={`text-xs px-2 py-1 rounded-full capitalize ${
                              rec.priority === 'critical' ? 'bg-red-100 text-red-800' : rec.priority === 'high' ? 'bg-yellow-100 text-yellow-800' : 'bg-blue-100 text-blue-800'
                            }`}>{rec.priority || 'medium'}</span></p>
                            <p className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'} break-words`}>{rec.message || 'No message available'}</p>
                            <p className={`text-sm font-medium ${isDark ? 'text-white' : 'text-gray-900'} break-words`}>Action: {rec.action || 'No action specified'}</p>
                            <p className={`text-xs italic ${isDark ? 'text-gray-400' : 'text-gray-500'} break-words`}>Impact: {rec.impact || rec.expectedImpact || 'Unknown impact'}</p>
                            {rec.rootCauseHint && <p className={`text-xs italic ${isDark ? 'text-gray-400' : 'text-gray-500'} break-words`}>Hint: {rec.rootCauseHint}</p>}
                          </div>
                        ))
                      ) : (
                        <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>No high-priority recommendations at this time.</p>
                      )}
                    </div>
                  )}

                  {/* Real-time Monitoring Mode */}
                  {aiAnalysisMode === 'realtime' && (
                    <div className="space-y-4">
                      <h3 className={`text-lg font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>Real-time Alerts</h3>
                      {aiAnalysis?.realTimeAlerts && aiAnalysis.realTimeAlerts.length > 0 ? (
                        aiAnalysis.realTimeAlerts.map((alert, idx) => (
                          <div key={idx} className={`p-3 rounded-lg border-l-4 ${
                            alert.severity === 'high' ? 'border-red-500' : 'border-yellow-500'
                          } ${isDark ? 'bg-gray-700' : 'bg-gray-100'} space-y-1`}>
                            <p className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'} break-words`}>{alert.type || 'Alert'} <span className={`text-xs px-2 py-1 rounded-full capitalize ${
                              alert.severity === 'high' ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800'
                            }`}>{alert.severity || 'medium'}</span></p>
                            <p className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'} break-words`}>{alert.message || 'No message available'}</p>
                            <p className={`text-xs text-gray-400`}>{alert.timestamp ? new Date(alert.timestamp).toLocaleTimeString() : 'Unknown time'}</p>
                          </div>
                        ))
                      ) : (
                        <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>No active alerts. All systems normal.</p>
                      )}
                    </div>
                  )}

                  {/* Optimization Mode */}
                  {aiAnalysisMode === 'optimization' && (
                    <div className="space-y-4">
                      <h3 className={`text-lg font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>Optimization Opportunities</h3>
                      <div className={`p-3 rounded-lg border ${isDark ? 'bg-gray-700 border-gray-600' : 'bg-gray-100 border-gray-200'} space-y-2`}>
                        <p className="font-semibold">Burden Distribution</p>
                        <div className="space-y-1">
                          <div className="flex justify-between text-sm"><span>Mean:</span> <span className="font-medium">{aiAnalysis?.burdenStats?.mean?.toFixed(2) || 'N/A'}m</span></div>
                          <div className="flex justify-between text-sm"><span>Std Dev:</span> <span className="font-medium">{aiAnalysis?.burdenStats?.stdDev?.toFixed(2) || 'N/A'}</span></div>
                          <div className="flex justify-between text-sm"><span>CV:</span> <span className="font-medium">{aiAnalysis?.burdenStats?.cv ? (aiAnalysis.burdenStats.cv * 100).toFixed(1) : 'N/A'}%</span></div>
                        </div>
                      </div>
                      <div className={`p-3 rounded-lg border ${isDark ? 'bg-gray-700 border-gray-600' : 'bg-gray-100 border-gray-200'} space-y-2`}>
                        <p className="font-semibold">Spacing Distribution</p>
                        <div className="space-y-1">
                          <div className="flex justify-between text-sm"><span>Mean:</span> <span className="font-medium">{aiAnalysis?.spacingStats?.mean?.toFixed(2) || 'N/A'}m</span></div>
                          <div className="flex justify-between text-sm"><span>Std Dev:</span> <span className="font-medium">{aiAnalysis?.spacingStats?.stdDev?.toFixed(2) || 'N/A'}</span></div>
                          <div className="flex justify-between text-sm"><span>CV:</span> <span className="font-medium">{aiAnalysis?.spacingStats?.cv ? (aiAnalysis.spacingStats.cv * 100).toFixed(1) : 'N/A'}%</span></div>
                        </div>
                      </div>
                      <div className={`p-3 rounded-lg border ${isDark ? 'bg-gray-700 border-gray-600' : 'bg-gray-100 border-gray-200'} space-y-2`}>
                        <p className="font-semibold">Stemming Length Distribution</p>
                        <div className="space-y-1">
                          <div className="flex justify-between text-sm"><span>Mean:</span> <span className="font-medium">{aiAnalysis?.stemmingStats?.mean?.toFixed(2) || 'N/A'}m</span></div>
                          <div className="flex justify-between text-sm"><span>Std Dev:</span> <span className="font-medium">{aiAnalysis?.stemmingStats?.stdDev?.toFixed(2) || 'N/A'}</span></div>
                          <div className="flex justify-between text-sm"><span>CV:</span> <span className="font-medium">{aiAnalysis?.stemmingStats?.cv ? (aiAnalysis.stemmingStats.cv * 100).toFixed(1) : 'N/A'}%</span></div>
                        </div>
                      </div>

                      {/* What-If Scenarios */}
                      <div className={`p-3 rounded-lg border-2 border-dashed ${isDark ? 'border-purple-600 bg-purple-900/30' : 'border-purple-300 bg-purple-50/50'} space-y-2`}>
                        <h4 className={`font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>"What If?" Scenarios</h4>
                        <p className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'} break-words`}>
                          If you could **reduce Burden by 5%**, your estimated new average Burden would be: <span className="font-bold text-green-600">{aiAnalysis?.burdenStats?.mean ? (aiAnalysis.burdenStats.mean * 0.95).toFixed(2) : 'N/A'}m</span>.
                        </p>
                        <p className={`text-sm ${isDark ? 'text-gray-300' : 'text-gray-600'} break-words`}>
                          If you could **increase Spacing by 5%**, your estimated new average Spacing would be: <span className="font-bold text-green-600">{aiAnalysis?.spacingStats?.mean ? (aiAnalysis.spacingStats.mean * 1.05).toFixed(2) : 'N/A'}m</span>.
                        </p>
                        <p className={`text-xs italic ${isDark ? 'text-gray-400' : 'text-gray-500'} break-words`}>
                          These are simulated scenarios based on current data. Actual results may vary.
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BlastMeasurementAnalytics;
