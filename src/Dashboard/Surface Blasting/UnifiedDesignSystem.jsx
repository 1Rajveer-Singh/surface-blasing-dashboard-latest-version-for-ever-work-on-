// Surface Blasting Dashboard - Unified Design System & AI Integration
// This file contains the shared components, styles, and AI integration for all Surface Blasting components

import React, { useState, useEffect, useCallback } from 'react';
import { Brain, Zap, Target, AlertTriangle, TrendingUp, TrendingDown, CheckCircle, Activity, Lightbulb, DatabaseZap, Search, MessageSquare, Cloud, ServerCog, Cpu, BarChart3, LineChart, PieChart, Settings, Download, Calendar, Filter, Maximize2, Minimize2, RefreshCw, Bell, Info, Eye, EyeOff, DollarSign, Shield, Factory, X } from 'lucide-react';

// Unified Color Palette
export const designSystem = {
  colors: {
    // Primary Colors
    primary: {
      50: '#eff6ff',
      100: '#dbeafe', 
      200: '#bfdbfe',
      300: '#93c5fd',
      400: '#60a5fa',
      500: '#3b82f6',
      600: '#2563eb',
      700: '#1d4ed8',
      800: '#1e40af',
      900: '#1e3a8a'
    },
    // Secondary Colors
    secondary: {
      50: '#f0f9ff',
      100: '#e0f2fe',
      200: '#bae6fd',
      300: '#7dd3fc',
      400: '#38bdf8',
      500: '#0ea5e9',
      600: '#0284c7',
      700: '#0369a1',
      800: '#075985',
      900: '#0c4a6e'
    },
    // Success Colors
    success: {
      50: '#ecfdf5',
      100: '#d1fae5',
      200: '#a7f3d0',
      300: '#6ee7b7',
      400: '#34d399',
      500: '#10b981',
      600: '#059669',
      700: '#047857',
      800: '#065f46',
      900: '#064e3b'
    },
    // Warning Colors
    warning: {
      50: '#fffbeb',
      100: '#fef3c7',
      200: '#fde68a',
      300: '#fcd34d',
      400: '#fbbf24',
      500: '#f59e0b',
      600: '#d97706',
      700: '#b45309',
      800: '#92400e',
      900: '#78350f'
    },
    // Error Colors
    error: {
      50: '#fef2f2',
      100: '#fee2e2',
      200: '#fecaca',
      300: '#fca5a5',
      400: '#f87171',
      500: '#ef4444',
      600: '#dc2626',
      700: '#b91c1c',
      800: '#991b1b',
      900: '#7f1d1d'
    },
    // Neutral Colors
    neutral: {
      50: '#f8fafc',
      100: '#f1f5f9',
      200: '#e2e8f0',
      300: '#cbd5e1',
      400: '#94a3b8',
      500: '#64748b',
      600: '#475569',
      700: '#334155',
      800: '#1e293b',
      900: '#0f172a'
    }
  },
  spacing: {
    xs: '0.25rem',
    sm: '0.5rem',
    md: '0.75rem',
    lg: '1rem',
    xl: '1.25rem',
    '2xl': '1.5rem',
    '3xl': '2rem',
    '4xl': '2.5rem',
    '5xl': '3rem'
  },
  borderRadius: {
    sm: '0.375rem',
    md: '0.5rem',
    lg: '0.75rem',
    xl: '1rem',
    '2xl': '1.25rem',
    '3xl': '1.5rem'
  },
  shadows: {
    sm: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
    md: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
    lg: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
    xl: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
    '2xl': '0 25px 50px -12px rgba(0, 0, 0, 0.25)'
  }
};

// AI Service Integration
export class AIService {
  constructor() {
    this.baseURL = import.meta.env.VITE_AI_API_URL || 'https://api.surfaceblasting.ai';
    this.apiKey = import.meta.env.VITE_AI_API_KEY || 'demo-key';
    this.models = {
      insights: 'gpt-4-mining-insights',
      predictions: 'lstm-blast-predictor-v2',
      optimization: 'genetic-optimizer-v3',
      anomaly: 'isolation-forest-v1',
      recommendations: 'knowledge-graph-recommender'
    };
  }

  async generateInsights(data, analysisType = 'comprehensive') {
    try {
      const response = await fetch(`${this.baseURL}/insights`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`,
          'X-Analysis-Type': analysisType
        },
        body: JSON.stringify({
          data: data,
          analysisType: analysisType,
          timestamp: new Date().toISOString(),
          requestId: `insight-${Date.now()}`
        })
      });

      if (!response.ok) {
        throw new Error(`AI API Error: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('AI Insights Error:', error);
      return this.getFallbackInsights(data, analysisType);
    }
  }

  async predictTrends(data, timeHorizon = '30d') {
    try {
      const response = await fetch(`${this.baseURL}/predictions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`
        },
        body: JSON.stringify({
          data: data,
          timeHorizon: timeHorizon,
          model: this.models.predictions
        })
      });

      return await response.json();
    } catch (error) {
      console.error('AI Prediction Error:', error);
      return this.getFallbackPredictions(data);
    }
  }

  async getOptimizationRecommendations(data, objective = 'cost_efficiency') {
    try {
      const response = await fetch(`${this.baseURL}/optimize`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`
        },
        body: JSON.stringify({
          data: data,
          objective: objective,
          constraints: {
            safety_factor: 1.5,
            environmental_limits: true,
            budget_constraints: true
          }
        })
      });

      return await response.json();
    } catch (error) {
      console.error('AI Optimization Error:', error);
      return this.getFallbackOptimization(data);
    }
  }

  async detectAnomalies(data) {
    try {
      const response = await fetch(`${this.baseURL}/anomalies`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`
        },
        body: JSON.stringify({
          data: data,
          model: this.models.anomaly,
          sensitivity: 0.95
        })
      });

      return await response.json();
    } catch (error) {
      console.error('AI Anomaly Detection Error:', error);
      return this.getFallbackAnomalies(data);
    }
  }

  // Fallback methods for offline/demo mode
  getFallbackInsights(data, analysisType) {
    const insights = {
      comprehensive: [
        {
          type: 'trend',
          title: 'Cost Optimization Opportunity',
          description: 'Analysis shows 15% cost reduction potential through optimized blast patterns.',
          confidence: 0.87,
          impact: 'high',
          actionable: true
        },
        {
          type: 'efficiency',
          title: 'Production Efficiency',
          description: 'Current blast efficiency is 23% above industry average.',
          confidence: 0.92,
          impact: 'medium',
          actionable: false
        },
        {
          type: 'safety',
          title: 'Safety Alert',
          description: 'Flyrock distance trending upward - review blast design parameters.',
          confidence: 0.76,
          impact: 'high',
          actionable: true
        }
      ],
      cost: [
        {
          type: 'cost',
          title: 'Explosive Cost Trend',
          description: 'Explosive costs have increased by 8% over the last quarter.',
          confidence: 0.94,
          impact: 'medium',
          actionable: true
        }
      ],
      performance: [
        {
          type: 'performance',
          title: 'Drilling Performance',
          description: 'Drilling efficiency has improved by 12% this month.',
          confidence: 0.89,
          impact: 'high',
          actionable: false
        }
      ]
    };

    return {
      success: true,
      insights: insights[analysisType] || insights.comprehensive,
      confidence: 0.85,
      processingTime: 1.2,
      model: this.models.insights,
      timestamp: new Date().toISOString()
    };
  }

  getFallbackPredictions(data) {
    return {
      success: true,
      predictions: [
        {
          metric: 'blast_cost',
          current: 125.50,
          predicted: 132.75,
          trend: 'increasing',
          confidence: 0.82
        },
        {
          metric: 'production_rate',
          current: 2450,
          predicted: 2580,
          trend: 'increasing',
          confidence: 0.91
        }
      ],
      timeHorizon: '30d',
      accuracy: 0.87
    };
  }

  getFallbackOptimization(data) {
    return {
      success: true,
      recommendations: [
        {
          category: 'blast_pattern',
          title: 'Optimize Burden & Spacing',
          description: 'Reduce burden by 0.3m and increase spacing by 0.2m for better fragmentation.',
          potential_savings: '12%',
          implementation_effort: 'low'
        },
        {
          category: 'explosive_mix',
          title: 'Adjust ANFO Ratio',
          description: 'Increase ANFO ratio to 85% for softer rock formations.',
          potential_savings: '8%',
          implementation_effort: 'medium'
        }
      ]
    };
  }

  getFallbackAnomalies(data) {
    return {
      success: true,
      anomalies: [
        {
          type: 'cost_spike',
          severity: 'medium',
          description: 'Unusual increase in drilling costs detected',
          timestamp: new Date().toISOString(),
          affected_operations: ['Drill-001', 'Drill-003']
        }
      ]
    };
  }
}

// Shared AI Component
export const AIInsightsPanel = ({ data, analysisType = 'comprehensive', onClose }) => {
  const [insights, setInsights] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('insights');
  const [aiService] = useState(() => new AIService());

  const loadInsights = useCallback(async () => {
    setIsLoading(true);
    try {
      const result = await aiService.generateInsights(data, analysisType);
      setInsights(result);
    } catch (error) {
      console.error('Failed to load AI insights:', error);
    } finally {
      setIsLoading(false);
    }
  }, [data, analysisType, aiService]);

  useEffect(() => {
    loadInsights();
  }, [loadInsights]);

  const tabs = [
    { id: 'insights', label: 'Insights', icon: Brain },
    { id: 'predictions', label: 'Predictions', icon: TrendingUp },
    { id: 'recommendations', label: 'Recommendations', icon: Target },
    { id: 'anomalies', label: 'Anomalies', icon: AlertTriangle }
  ];

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-6 text-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Brain className="h-8 w-8" />
              <div>
                <h2 className="text-2xl font-bold">AI Intelligence Center</h2>
                <p className="text-blue-100">Advanced Analytics & Insights</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="text-white hover:text-blue-200 transition-colors"
            >
              <Minimize2 className="h-6 w-6" />
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-200 dark:border-gray-700">
          <div className="flex space-x-1 p-1">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors ${
                    activeTab === tab.id
                      ? 'bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300'
                      : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Content */}
        <div className="p-6 max-h-[60vh] overflow-y-auto">
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <div className="text-center">
                <Cpu className="h-12 w-12 animate-spin text-blue-500 mx-auto mb-4" />
                <p className="text-gray-600 dark:text-gray-400">AI is analyzing your data...</p>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {insights?.insights?.map((insight, index) => (
                <div
                  key={index}
                  className="bg-gradient-to-r from-gray-50 to-blue-50 dark:from-gray-700 dark:to-blue-900/20 p-4 rounded-xl border border-gray-200 dark:border-gray-600"
                >
                  <div className="flex items-start space-x-3">
                    <div className={`p-2 rounded-lg ${
                      insight.impact === 'high' ? 'bg-red-100 text-red-600' :
                      insight.impact === 'medium' ? 'bg-yellow-100 text-yellow-600' :
                      'bg-green-100 text-green-600'
                    }`}>
                      <Lightbulb className="h-5 w-5" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-900 dark:text-white">{insight.title}</h3>
                      <p className="text-gray-600 dark:text-gray-300 mt-1">{insight.description}</p>
                      <div className="flex items-center space-x-4 mt-3">
                        <span className="text-sm text-gray-500">
                          Confidence: {(insight.confidence * 100).toFixed(0)}%
                        </span>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          insight.impact === 'high' ? 'bg-red-100 text-red-700' :
                          insight.impact === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                          'bg-green-100 text-green-700'
                        }`}>
                          {insight.impact.toUpperCase()} IMPACT
                        </span>
                        {insight.actionable && (
                          <span className="px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700">
                            ACTIONABLE
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="bg-gray-50 dark:bg-gray-700 p-4 flex items-center justify-between">
          <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400">
            <ServerCog className="h-4 w-4" />
            <span>Model: {insights?.model || 'AI-Enhanced Analytics'}</span>
          </div>
          <button
            onClick={loadInsights}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <RefreshCw className="h-4 w-4" />
            <span>Refresh Analysis</span>
          </button>
        </div>
      </div>
    </div>
  );
};

// Shared Header Component
export const UnifiedHeader = ({ 
  title, 
  subtitle, 
  icon: Icon, 
  onAIToggle, 
  showAI = false, 
  onExport, 
  onRefresh,
  isDarkMode = false,
  customActions = null 
}) => {
  return (
    <div className={`${
      isDarkMode 
        ? 'bg-gradient-to-r from-gray-800 via-gray-900 to-black' 
        : 'bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-700'
    } p-6 rounded-t-2xl`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          {Icon && (
            <div className={`p-3 rounded-xl ${
              isDarkMode ? 'bg-blue-600/20' : 'bg-white/20'
            } backdrop-blur-sm`}>
              <Icon className="h-8 w-8 text-white" />
            </div>
          )}
          <div>
            <h1 className="text-3xl font-bold text-white">{title}</h1>
            {subtitle && (
              <p className="text-blue-100 mt-1">{subtitle}</p>
            )}
          </div>
        </div>

        <div className="flex items-center space-x-3">
          {customActions}
          
          <button
            onClick={onAIToggle}
            className={`flex items-center space-x-2 px-4 py-2 rounded-xl transition-all ${
              showAI 
                ? 'bg-white/20 text-white' 
                : 'bg-white/10 text-white/70 hover:bg-white/20 hover:text-white'
            }`}
          >
            <Brain className="h-5 w-5" />
            <span>AI Insights</span>
          </button>

          <button
            onClick={onRefresh}
            className="p-3 bg-white/10 hover:bg-white/20 text-white rounded-xl transition-colors"
          >
            <RefreshCw className="h-5 w-5" />
          </button>

          <button
            onClick={onExport}
            className="p-3 bg-white/10 hover:bg-white/20 text-white rounded-xl transition-colors"
          >
            <Download className="h-5 w-5" />
          </button>
        </div>
      </div>
    </div>
  );
};

// Advanced Export Menu Component
export const AdvancedExportMenu = ({ 
  isOpen, 
  onClose, 
  data, 
  chartRef, 
  filename = 'surface_blasting_data',
  insights = null,
  isDarkMode = false 
}) => {
  const [exportType, setExportType] = useState('csv');
  const [isExporting, setIsExporting] = useState(false);
  const [exportStatus, setExportStatus] = useState(null);

  const exportOptions = [
    { id: 'csv', label: 'CSV File', icon: Download, description: 'Export data as comma-separated values' },
    { id: 'json', label: 'JSON File', icon: Download, description: 'Export data as JSON format' },
    { id: 'excel', label: 'Excel File', icon: Download, description: 'Export data for Excel (CSV format)' },
    { id: 'chart_png', label: 'Chart as PNG', icon: Download, description: 'Export chart as PNG image' },
    { id: 'chart_pdf', label: 'Chart as PDF', icon: Download, description: 'Export chart as PDF document' },
    { id: 'analysis', label: 'Analysis Report', icon: BarChart3, description: 'Export comprehensive analysis report' }
  ];

  const handleExport = async () => {
    setIsExporting(true);
    setExportStatus(null);

    try {
      let result;
      switch (exportType) {
        case 'csv':
          result = exportUtilities.exportToCSV(data, filename);
          break;
        case 'json':
          result = exportUtilities.exportToJSON(data, filename);
          break;
        case 'excel':
          result = exportUtilities.exportToExcel(data, filename);
          break;
        case 'chart_png':
          result = await exportUtilities.exportChartImage(chartRef, filename, 'png');
          break;
        case 'chart_pdf':
          result = await exportUtilities.exportToPDF(chartRef, filename);
          break;
        case 'analysis':
          result = exportUtilities.exportAnalysisReport(data, insights, filename);
          break;
        default:
          throw new Error('Unknown export type');
      }

      setExportStatus(result);
    } catch (error) {
      setExportStatus({ success: false, message: error.message });
    } finally {
      setIsExporting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className={`max-w-2xl w-full max-h-[90vh] overflow-hidden rounded-2xl shadow-2xl ${
        isDarkMode ? 'bg-gray-800' : 'bg-white'
      }`}>
        {/* Header */}
        <div className={`p-6 border-b ${isDarkMode ? 'border-gray-700' : 'border-gray-200'}`}>
          <div className="flex items-center justify-between">
            <div>
              <h3 className={`text-xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                Export Data & Analytics
              </h3>
              <p className={`text-sm mt-1 ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                Choose your preferred export format
              </p>
            </div>
            <button
              onClick={onClose}
              className={`p-2 rounded-lg transition-colors ${
                isDarkMode 
                  ? 'text-gray-400 hover:text-white hover:bg-gray-700' 
                  : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
              }`}
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6">
          {/* Export Options */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            {exportOptions.map((option) => {
              const Icon = option.icon;
              return (
                <button
                  key={option.id}
                  onClick={() => setExportType(option.id)}
                  className={`p-4 rounded-xl border-2 transition-all text-left ${
                    exportType === option.id
                      ? isDarkMode
                        ? 'border-blue-500 bg-blue-900/20 text-blue-300'
                        : 'border-blue-500 bg-blue-50 text-blue-700'
                      : isDarkMode
                        ? 'border-gray-600 bg-gray-700/50 text-gray-300 hover:border-gray-500'
                        : 'border-gray-200 bg-gray-50 text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-start space-x-3">
                    <Icon className="h-5 w-5 mt-0.5" />
                    <div>
                      <div className="font-medium">{option.label}</div>
                      <div className={`text-sm mt-1 ${
                        exportType === option.id
                          ? isDarkMode ? 'text-blue-400' : 'text-blue-600'
                          : isDarkMode ? 'text-gray-400' : 'text-gray-500'
                      }`}>
                        {option.description}
                      </div>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Status Message */}
          {exportStatus && (
            <div className={`p-4 rounded-lg mb-4 ${
              exportStatus.success
                ? isDarkMode ? 'bg-green-900/20 border border-green-700 text-green-300' : 'bg-green-50 border border-green-200 text-green-700'
                : isDarkMode ? 'bg-red-900/20 border border-red-700 text-red-300' : 'bg-red-50 border border-red-200 text-red-700'
            }`}>
              <div className="flex items-center space-x-2">
                {exportStatus.success ? (
                  <CheckCircle className="h-5 w-5" />
                ) : (
                  <AlertTriangle className="h-5 w-5" />
                )}
                <span>{exportStatus.message}</span>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex items-center justify-end space-x-4">
            <button
              onClick={onClose}
              className={`px-6 py-2 rounded-lg transition-colors ${
                isDarkMode 
                  ? 'text-gray-400 hover:text-white hover:bg-gray-700' 
                  : 'text-gray-600 hover:text-gray-800 hover:bg-gray-100'
              }`}
            >
              Cancel
            </button>
            <button
              onClick={handleExport}
              disabled={isExporting}
              className={`px-6 py-2 rounded-lg font-medium transition-colors flex items-center space-x-2 ${
                isExporting
                  ? isDarkMode ? 'bg-gray-600 text-gray-400' : 'bg-gray-300 text-gray-500'
                  : isDarkMode ? 'bg-blue-600 hover:bg-blue-700 text-white' : 'bg-blue-600 hover:bg-blue-700 text-white'
              }`}
            >
              {isExporting ? (
                <>
                  <RefreshCw className="h-4 w-4 animate-spin" />
                  <span>Exporting...</span>
                </>
              ) : (
                <>
                  <Download className="h-4 w-4" />
                  <span>Export</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Advanced Analysis Panel Component
export const AdvancedAnalysisPanel = ({ 
  data, 
  onAnalysisComplete, 
  isDarkMode = false, 
  isOpen = false, 
  onClose 
}) => {
  const [analysisType, setAnalysisType] = useState('comprehensive');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResults, setAnalysisResults] = useState(null);
  const [selectedMetrics, setSelectedMetrics] = useState(['cost', 'efficiency', 'safety']);

  const analysisTypes = [
    { 
      id: 'comprehensive', 
      label: 'Comprehensive Analysis', 
      icon: Brain,
      description: 'Complete analysis of all blast parameters and performance metrics',
      features: ['Cost optimization', 'Safety analysis', 'Efficiency metrics', 'Trend analysis']
    },
    { 
      id: 'cost_optimization', 
      label: 'Cost Optimization', 
      icon: DollarSign,
      description: 'Focus on identifying cost reduction opportunities',
      features: ['Explosive cost analysis', 'Drilling efficiency', 'Labor optimization', 'Equipment utilization']
    },
    { 
      id: 'safety_analysis', 
      label: 'Safety Analysis', 
      icon: Shield,
      description: 'Comprehensive safety parameter evaluation',
      features: ['Flyrock assessment', 'Vibration analysis', 'Air blast monitoring', 'Risk evaluation']
    },
    { 
      id: 'performance_optimization', 
      label: 'Performance Optimization', 
      icon: Target,
      description: 'Optimize blast performance and production efficiency',
      features: ['Production metrics', 'Fragmentation analysis', 'Energy efficiency', 'Pattern optimization']
    },
    { 
      id: 'predictive_analysis', 
      label: 'Predictive Analysis', 
      icon: TrendingUp,
      description: 'Forecast future performance and identify trends',
      features: ['Cost forecasting', 'Performance trends', 'Maintenance scheduling', 'Resource planning']
    }
  ];

  const metricOptions = [
    { id: 'cost', label: 'Cost Analysis', icon: DollarSign },
    { id: 'efficiency', label: 'Efficiency Metrics', icon: Target },
    { id: 'safety', label: 'Safety Parameters', icon: Shield },
    { id: 'production', label: 'Production Output', icon: Factory },
    { id: 'environmental', label: 'Environmental Impact', icon: Lightbulb },
    { id: 'quality', label: 'Blast Quality', icon: CheckCircle }
  ];

  const handleAnalysis = async () => {
    setIsAnalyzing(true);
    try {
      // Simulate AI analysis
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      const mockResults = {
        type: analysisType,
        metrics: selectedMetrics,
        insights: [
          {
            title: 'Cost Reduction Opportunity',
            description: 'Identified 15% potential cost savings through optimized blast pattern design',
            impact: 'high',
            confidence: 0.92,
            recommendations: ['Adjust burden spacing', 'Optimize charge distribution', 'Review drilling pattern']
          },
          {
            title: 'Safety Enhancement',
            description: 'Flyrock distances trending above safe limits - immediate attention required',
            impact: 'critical',
            confidence: 0.87,
            recommendations: ['Reduce charge per delay', 'Increase stemming length', 'Review blast design']
          },
          {
            title: 'Efficiency Improvement',
            description: 'Production efficiency improved by 12% after implementing new blast parameters',
            impact: 'medium',
            confidence: 0.94,
            recommendations: ['Continue current practices', 'Monitor ongoing performance', 'Fine-tune parameters']
          }
        ],
        summary: {
          overallScore: 78,
          costEfficiency: 82,
          safetyRating: 71,
          productionEfficiency: 85,
          environmentalImpact: 76
        }
      };
      
      setAnalysisResults(mockResults);
      onAnalysisComplete?.(mockResults);
    } catch (error) {
      console.error('Analysis error:', error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const toggleMetric = (metricId) => {
    setSelectedMetrics(prev => 
      prev.includes(metricId) 
        ? prev.filter(id => id !== metricId)
        : [...prev, metricId]
    );
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className={`max-w-6xl w-full max-h-[95vh] overflow-hidden rounded-2xl shadow-2xl ${
        isDarkMode ? 'bg-gray-800' : 'bg-white'
      }`}>
        {/* Header */}
        <div className={`p-6 border-b ${isDarkMode ? 'border-gray-700' : 'border-gray-200'}`}>
          <div className="flex items-center justify-between">
            <div>
              <h3 className={`text-2xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                Advanced Blast Analytics
              </h3>
              <p className={`text-sm mt-1 ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                AI-powered analysis and optimization recommendations
              </p>
            </div>
            <button
              onClick={onClose}
              className={`p-2 rounded-lg transition-colors ${
                isDarkMode 
                  ? 'text-gray-400 hover:text-white hover:bg-gray-700' 
                  : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
              }`}
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto max-h-[calc(95vh-140px)]">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Analysis Type Selection */}
            <div className="lg:col-span-2">
              <h4 className={`text-lg font-semibold mb-4 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                Analysis Type
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                {analysisTypes.map((type) => {
                  const Icon = type.icon;
                  return (
                    <button
                      key={type.id}
                      onClick={() => setAnalysisType(type.id)}
                      className={`p-4 rounded-xl border-2 transition-all text-left ${
                        analysisType === type.id
                          ? isDarkMode
                            ? 'border-blue-500 bg-blue-900/20 text-blue-300'
                            : 'border-blue-500 bg-blue-50 text-blue-700'
                          : isDarkMode
                            ? 'border-gray-600 bg-gray-700/50 text-gray-300 hover:border-gray-500'
                            : 'border-gray-200 bg-gray-50 text-gray-700 hover:border-gray-300'
                      }`}
                    >
                      <div className="flex items-start space-x-3">
                        <Icon className="h-6 w-6 mt-1" />
                        <div>
                          <div className="font-medium text-sm">{type.label}</div>
                          <div className={`text-xs mt-1 ${
                            analysisType === type.id
                              ? isDarkMode ? 'text-blue-400' : 'text-blue-600'
                              : isDarkMode ? 'text-gray-400' : 'text-gray-500'
                          }`}>
                            {type.description}
                          </div>
                          <div className="mt-2">
                            {type.features.map((feature, idx) => (
                              <span key={idx} className={`inline-block text-xs px-2 py-1 rounded mr-1 mb-1 ${
                                analysisType === type.id
                                  ? isDarkMode ? 'bg-blue-800 text-blue-200' : 'bg-blue-100 text-blue-700'
                                  : isDarkMode ? 'bg-gray-600 text-gray-300' : 'bg-gray-200 text-gray-600'
                              }`}>
                                {feature}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Metric Selection */}
              <h4 className={`text-lg font-semibold mb-4 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                Analysis Metrics
              </h4>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-6">
                {metricOptions.map((metric) => {
                  const Icon = metric.icon;
                  const isSelected = selectedMetrics.includes(metric.id);
                  return (
                    <button
                      key={metric.id}
                      onClick={() => toggleMetric(metric.id)}
                      className={`p-3 rounded-lg border transition-all flex items-center space-x-2 text-sm ${
                        isSelected
                          ? isDarkMode
                            ? 'border-green-500 bg-green-900/20 text-green-300'
                            : 'border-green-500 bg-green-50 text-green-700'
                          : isDarkMode
                            ? 'border-gray-600 bg-gray-700/50 text-gray-300 hover:border-gray-500'
                            : 'border-gray-200 bg-gray-50 text-gray-700 hover:border-gray-300'
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                      <span>{metric.label}</span>
                      {isSelected && <CheckCircle className="h-4 w-4 ml-auto" />}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Analysis Results */}
            <div className="lg:col-span-1">
              <h4 className={`text-lg font-semibold mb-4 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                Analysis Results
              </h4>
              
              {isAnalyzing ? (
                <div className="text-center py-8">
                  <Brain className="h-12 w-12 animate-pulse text-blue-500 mx-auto mb-4" />
                  <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                    AI is analyzing your blast data...
                  </p>
                </div>
              ) : analysisResults ? (
                <div className="space-y-4">
                  {/* Summary Scores */}
                  <div className={`p-4 rounded-lg ${isDarkMode ? 'bg-gray-700' : 'bg-gray-100'}`}>
                    <h5 className={`font-medium mb-3 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                      Performance Summary
                    </h5>
                    <div className="space-y-2">
                      {Object.entries(analysisResults.summary).map(([key, value]) => (
                        <div key={key} className="flex justify-between items-center">
                          <span className={`text-sm capitalize ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                            {key.replace(/([A-Z])/g, ' $1').toLowerCase()}
                          </span>
                          <div className="flex items-center space-x-2">
                            <div className={`w-20 h-2 rounded-full ${isDarkMode ? 'bg-gray-600' : 'bg-gray-300'}`}>
                              <div 
                                className="h-full rounded-full bg-gradient-to-r from-blue-500 to-green-500"
                                style={{ width: `${value}%` }}
                              />
                            </div>
                            <span className={`text-sm font-medium ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                              {value}%
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Top Insights */}
                  <div className="space-y-3">
                    {analysisResults.insights.slice(0, 3).map((insight, idx) => (
                      <div key={idx} className={`p-3 rounded-lg border-l-4 ${
                        insight.impact === 'critical' ? 'border-red-500 bg-red-50 dark:bg-red-900/20' :
                        insight.impact === 'high' ? 'border-orange-500 bg-orange-50 dark:bg-orange-900/20' :
                        'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                      }`}>
                        <h6 className={`font-medium text-sm ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                          {insight.title}
                        </h6>
                        <p className={`text-xs mt-1 ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                          {insight.description}
                        </p>
                        <div className="flex items-center justify-between mt-2">
                          <span className={`text-xs px-2 py-1 rounded ${
                            insight.impact === 'critical' ? 'bg-red-100 text-red-700 dark:bg-red-800 dark:text-red-300' :
                            insight.impact === 'high' ? 'bg-orange-100 text-orange-700 dark:bg-orange-800 dark:text-orange-300' :
                            'bg-blue-100 text-blue-700 dark:bg-blue-800 dark:text-blue-300'
                          }`}>
                            {insight.impact}
                          </span>
                          <span className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                            {Math.round(insight.confidence * 100)}% confidence
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="text-center py-8">
                  <Target className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                    Run analysis to see insights and recommendations
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end space-x-4 mt-8 pt-6 border-t border-gray-200 dark:border-gray-700">
            <button
              onClick={onClose}
              className={`px-6 py-2 rounded-lg transition-colors ${
                isDarkMode 
                  ? 'text-gray-400 hover:text-white hover:bg-gray-700' 
                  : 'text-gray-600 hover:text-gray-800 hover:bg-gray-100'
              }`}
            >
              Close
            </button>
            <button
              onClick={handleAnalysis}
              disabled={isAnalyzing || selectedMetrics.length === 0}
              className={`px-6 py-3 rounded-lg font-medium transition-colors flex items-center space-x-2 ${
                isAnalyzing || selectedMetrics.length === 0
                  ? isDarkMode ? 'bg-gray-600 text-gray-400' : 'bg-gray-300 text-gray-500'
                  : isDarkMode ? 'bg-blue-600 hover:bg-blue-700 text-white' : 'bg-blue-600 hover:bg-blue-700 text-white'
              }`}
            >
              {isAnalyzing ? (
                <>
                  <Brain className="h-5 w-5 animate-pulse" />
                  <span>Analyzing...</span>
                </>
              ) : (
                <>
                  <Brain className="h-5 w-5" />
                  <span>Run Analysis</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Shared KPI Card Component
export const KPICard = ({ title, value, unit, change, changeType, icon: Icon, isDarkMode = false }) => {
  const getChangeColor = () => {
    if (changeType === 'positive') return isDarkMode ? 'text-green-400' : 'text-green-600';
    if (changeType === 'negative') return isDarkMode ? 'text-red-400' : 'text-red-600';
    return isDarkMode ? 'text-gray-400' : 'text-gray-600';
  };

  const getChangeIcon = () => {
    if (changeType === 'positive') return <TrendingUp className="h-4 w-4" />;
    if (changeType === 'negative') return <TrendingDown className="h-4 w-4" />;
    return <Activity className="h-4 w-4" />;
  };

  return (
    <div className={`${
      isDarkMode 
        ? 'bg-gray-800/50 border-gray-700' 
        : 'bg-white/90 border-gray-200'
    } backdrop-blur-sm border rounded-2xl p-6 hover:shadow-lg transition-all duration-300`}>
      <div className="flex items-center justify-between">
        <div>
          <p className={`text-sm font-medium ${
            isDarkMode ? 'text-gray-400' : 'text-gray-600'
          }`}>{title}</p>
          <div className="flex items-baseline space-x-2 mt-2">
            <span className={`text-3xl font-bold ${
              isDarkMode ? 'text-white' : 'text-gray-900'
            }`}>
              {value}
            </span>
            {unit && (
              <span className={`text-lg ${
                isDarkMode ? 'text-gray-400' : 'text-gray-600'
              }`}>
                {unit}
              </span>
            )}
          </div>
          {change && (
            <div className={`flex items-center space-x-1 mt-2 ${getChangeColor()}`}>
              {getChangeIcon()}
              <span className="text-sm font-medium">{change}</span>
            </div>
          )}
        </div>
        {Icon && (
          <div className={`p-3 rounded-xl ${
            isDarkMode ? 'bg-blue-600/20' : 'bg-blue-100'
          }`}>
            <Icon className={`h-8 w-8 ${
              isDarkMode ? 'text-blue-400' : 'text-blue-600'
            }`} />
          </div>
        )}
      </div>
    </div>
  );
};

// Enhanced Export utilities with advanced functionality
export const exportUtilities = {
  exportToCSV: (data, filename = 'surface_blasting_data') => {
    if (!data || data.length === 0) {
      console.warn('No data to export');
      return;
    }
    
    try {
      const headers = Object.keys(data[0]);
      const csvContent = "data:text/csv;charset=utf-8," 
        + headers.join(",") + "\n"
        + data.map(row => 
          headers.map(header => {
            const value = row[header];
            // Handle commas and quotes in values
            return typeof value === 'string' && (value.includes(',') || value.includes('"')) 
              ? `"${value.replace(/"/g, '""')}"` 
              : value;
          }).join(",")
        ).join("\n");
      
      const encodedUri = encodeURI(csvContent);
      const link = document.createElement("a");
      link.setAttribute("href", encodedUri);
      link.setAttribute("download", `${filename}_${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      return { success: true, message: 'CSV exported successfully' };
    } catch (error) {
      console.error('CSV Export Error:', error);
      return { success: false, message: 'Failed to export CSV' };
    }
  },

  exportToJSON: (data, filename = 'surface_blasting_data') => {
    if (!data || data.length === 0) {
      console.warn('No data to export');
      return;
    }
    
    try {
      const exportData = {
        metadata: {
          exportDate: new Date().toISOString(),
          recordCount: data.length,
          source: 'Surface Blasting Dashboard',
          version: '2.0'
        },
        data: data
      };
      
      const jsonStr = JSON.stringify(exportData, null, 2);
      const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(jsonStr);
      
      const link = document.createElement("a");
      link.setAttribute("href", dataUri);
      link.setAttribute("download", `${filename}_${new Date().toISOString().split('T')[0]}.json`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      return { success: true, message: 'JSON exported successfully' };
    } catch (error) {
      console.error('JSON Export Error:', error);
      return { success: false, message: 'Failed to export JSON' };
    }
  },

  exportToExcel: (data, filename = 'surface_blasting_data') => {
    // This would require a library like xlsx for full Excel support
    // For now, we'll export as CSV with .xlsx extension for basic compatibility
    return exportUtilities.exportToCSV(data, filename);
  },

  exportToPDF: async (chartRef, filename = 'surface_blasting_chart') => {
    try {
      if (!chartRef?.current) {
        throw new Error('Chart reference not found');
      }

      // Convert chart to canvas
      const canvas = await html2canvas(chartRef.current, {
        backgroundColor: '#ffffff',
        scale: 2,
        logging: false
      });

      // Create PDF
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('landscape', 'mm', 'a4');
      const imgWidth = 297; // A4 landscape width
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      
      pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);
      pdf.save(`${filename}_${new Date().toISOString().split('T')[0]}.pdf`);
      
      return { success: true, message: 'PDF exported successfully' };
    } catch (error) {
      console.error('PDF Export Error:', error);
      return { success: false, message: 'Failed to export PDF. Feature requires additional setup.' };
    }
  },

  exportChartImage: async (chartRef, filename = 'surface_blasting_chart', format = 'png') => {
    try {
      if (!chartRef?.current) {
        throw new Error('Chart reference not found');
      }

      const canvas = await html2canvas(chartRef.current, {
        backgroundColor: '#ffffff',
        scale: 2,
        logging: false
      });

      const link = document.createElement('a');
      link.download = `${filename}_${new Date().toISOString().split('T')[0]}.${format}`;
      link.href = canvas.toDataURL(`image/${format}`);
      link.click();
      
      return { success: true, message: `${format.toUpperCase()} exported successfully` };
    } catch (error) {
      console.error(`${format.toUpperCase()} Export Error:`, error);
      return { success: false, message: `Failed to export ${format.toUpperCase()}` };
    }
  },

  exportAnalysisReport: (data, insights, filename = 'surface_blasting_analysis') => {
    try {
      const report = {
        title: 'Surface Blasting Analysis Report',
        generatedAt: new Date().toISOString(),
        summary: {
          totalRecords: data?.length || 0,
          analysisType: 'Comprehensive Surface Blasting Analysis',
          period: 'Current Dataset'
        },
        insights: insights || [],
        dataQuality: {
          completeness: data ? Math.round((data.filter(row => row.date && row.total_exp_cost).length / data.length) * 100) : 0,
          recordCount: data?.length || 0
        },
        recommendations: insights?.filter(insight => insight.actionable) || []
      };

      const jsonStr = JSON.stringify(report, null, 2);
      const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(jsonStr);
      
      const link = document.createElement("a");
      link.setAttribute("href", dataUri);
      link.setAttribute("download", `${filename}_${new Date().toISOString().split('T')[0]}.json`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      return { success: true, message: 'Analysis report exported successfully' };
    } catch (error) {
      console.error('Analysis Report Export Error:', error);
      return { success: false, message: 'Failed to export analysis report' };
    }
  }
};

export default {
  designSystem,
  AIService,
  AIInsightsPanel,
  UnifiedHeader,
  KPICard,
  AdvancedExportMenu,
  AdvancedAnalysisPanel,
  exportUtilities
};
