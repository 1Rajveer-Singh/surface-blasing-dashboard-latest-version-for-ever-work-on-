import React, { useState, useMemo, useCallback, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, ComposedChart } from 'recharts';
import { Sun, Moon, Download, TrendingUp, TrendingDown, FileText, BarChart3, Calendar, Database, Brain, Zap, Target, AlertTriangle, CheckCircle, Activity, Lightbulb, Search, MessageSquare, DollarSign, Calculator, PieChart as PieIcon, Coins, X } from 'lucide-react';
import { UnifiedHeader, AIInsightsPanel, KPICard, designSystem, AIService, exportUtilities } from './UnifiedDesignSystem';

const TotalBlastingCostDashboard = ({ filteredData, DarkMode }) => {
  // Sample data - in real implementation, this would come from API/CSV
  const sampleData = filteredData || [];

  // Chart reference for export functionality
  const chartRef = React.useRef(null);

  // State management
  const isDarkMode = (!DarkMode);
  const [timeMode, setTimeMode] = useState('daily');
  const [costMetric, setCostMetric] = useState('total_cost');
  const [startDate, setStartDate] = useState('2024-01-01');
  const [endDate, setEndDate] = useState('2024-12-31');
  const [selectedYear, setSelectedYear] = useState('2024');
  const [selectedMonth, setSelectedMonth] = useState('01');
  const [exportMenuOpen, setExportMenuOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [chartType, setChartType] = useState('line');
  
  // Cost targets and parameters
  const [targetCostPerTon, setTargetCostPerTon] = useState(2.5);
  const [budgetLimit, setBudgetLimit] = useState(50000);

  // AI related states
  const [showAIInsights, setShowAIInsights] = useState(false);
  const [aiAnalysisMode, setAiAnalysisMode] = useState('cost_optimization');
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
      // Check for various cost fields that might exist
      const hasValidCost = (item.total_blasting_cost !== undefined &&
                           item.total_blasting_cost !== null &&
                           item.total_blasting_cost > 0 &&
                           !isNaN(item.total_blasting_cost)) ||
                          (item.explosive_cost !== undefined &&
                           item.explosive_cost !== null &&
                           item.explosive_cost > 0 &&
                           !isNaN(item.explosive_cost)) ||
                          (item.drilling_cost !== undefined &&
                           item.drilling_cost !== null &&
                           item.drilling_cost > 0 &&
                           !isNaN(item.drilling_cost));

      return hasValidCost && (item.date || item.blastdate);
    });

    if (validRecords.length === 0) {
      return [];
    }

    // Group by time period
    const groupedData = {};
    
    validRecords.forEach(record => {
      let key;
      const dateField = record.date || record.blastdate;
      const date = parseDate(dateField);
      
      switch (timeMode) {
        case 'daily':
          key = dateField;
          break;
        case 'monthly':
          key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
          break;
        case 'yearly':
          key = date.getFullYear().toString();
          break;
        default:
          key = dateField;
      }

      if (!groupedData[key]) {
        groupedData[key] = {
          date: key,
          totalCosts: [],
          explosiveCosts: [],
          drillingCosts: [],
          laborCosts: [],
          equipmentCosts: [],
          productions: [],
          holes: []
        };
      }

      // Calculate total cost from available components
      let totalCost = 0;
      let explosiveCost = 0;
      let drillingCost = 0;
      let laborCost = 0;
      let equipmentCost = 0;

      if (record.total_blasting_cost) {
        totalCost = record.total_blasting_cost;
      } else {
        // Calculate from components
        explosiveCost = record.explosive_cost || 0;
        drillingCost = record.drilling_cost || 0;
        laborCost = record.labor_cost || 0;
        equipmentCost = record.equipment_cost || 0;
        totalCost = explosiveCost + drillingCost + laborCost + equipmentCost;
      }

      groupedData[key].totalCosts.push(totalCost);
      groupedData[key].explosiveCosts.push(explosiveCost || record.explosive_cost || 0);
      groupedData[key].drillingCosts.push(drillingCost || record.drilling_cost || 0);
      groupedData[key].laborCosts.push(laborCost || record.labor_cost || 0);
      groupedData[key].equipmentCosts.push(equipmentCost || record.equipment_cost || 0);
      
      if (record.actual_production) {
        groupedData[key].productions.push(record.actual_production);
      }
      if (record.total_holes) {
        groupedData[key].holes.push(record.total_holes);
      }
    });

    // Calculate averages and return processed data
    return Object.values(groupedData).map(group => {
      const avgTotalCost = group.totalCosts.reduce((sum, val) => sum + val, 0) / group.totalCosts.length;
      const avgExplosiveCost = group.explosiveCosts.length > 0 
        ? group.explosiveCosts.reduce((sum, val) => sum + val, 0) / group.explosiveCosts.length 
        : 0;
      const avgDrillingCost = group.drillingCosts.length > 0 
        ? group.drillingCosts.reduce((sum, val) => sum + val, 0) / group.drillingCosts.length 
        : 0;
      const avgLaborCost = group.laborCosts.length > 0 
        ? group.laborCosts.reduce((sum, val) => sum + val, 0) / group.laborCosts.length 
        : 0;
      const avgEquipmentCost = group.equipmentCosts.length > 0 
        ? group.equipmentCosts.reduce((sum, val) => sum + val, 0) / group.equipmentCosts.length 
        : 0;
      
      const avgProduction = group.productions.length > 0 
        ? group.productions.reduce((sum, val) => sum + val, 0) / group.productions.length 
        : 0;
      const avgHoles = group.holes.length > 0 
        ? group.holes.reduce((sum, val) => sum + val, 0) / group.holes.length 
        : 0;

      // Calculate efficiency metrics
      const costPerTon = avgProduction > 0 ? avgTotalCost / avgProduction : 0;
      const costPerHole = avgHoles > 0 ? avgTotalCost / avgHoles : 0;
      const budgetUtilization = (avgTotalCost / budgetLimit) * 100;
      
      // Calculate cost breakdown percentages
      const totalComponentCost = avgExplosiveCost + avgDrillingCost + avgLaborCost + avgEquipmentCost;
      const explosivePercentage = totalComponentCost > 0 ? (avgExplosiveCost / totalComponentCost) * 100 : 0;
      const drillingPercentage = totalComponentCost > 0 ? (avgDrillingCost / totalComponentCost) * 100 : 0;
      const laborPercentage = totalComponentCost > 0 ? (avgLaborCost / totalComponentCost) * 100 : 0;
      const equipmentPercentage = totalComponentCost > 0 ? (avgEquipmentCost / totalComponentCost) * 100 : 0;

      // Cost efficiency rating
      const costEfficiency = costPerTon > 0 && targetCostPerTon > 0 
        ? Math.max(0, 100 - ((costPerTon - targetCostPerTon) / targetCostPerTon) * 100)
        : 0;

      return {
        date: group.date,
        totalCost: avgTotalCost,
        explosiveCost: avgExplosiveCost,
        drillingCost: avgDrillingCost,
        laborCost: avgLaborCost,
        equipmentCost: avgEquipmentCost,
        production: avgProduction,
        holes: avgHoles,
        costPerTon,
        costPerHole,
        budgetUtilization: Math.min(150, budgetUtilization),
        explosivePercentage,
        drillingPercentage,
        laborPercentage,
        equipmentPercentage,
        costEfficiency: Math.max(0, Math.min(100, costEfficiency)),
        maxTotalCost: Math.max(...group.totalCosts),
        minTotalCost: Math.min(...group.totalCosts),
        totalSpend: group.totalCosts.reduce((sum, val) => sum + val, 0),
        withinBudget: avgTotalCost <= budgetLimit,
        costCategory: costPerTon <= targetCostPerTon ? 'efficient' : 
                     costPerTon <= targetCostPerTon * 1.2 ? 'acceptable' : 'expensive'
      };
    }).sort((a, b) => new Date(a.date) - new Date(b.date));
  }, [sampleData, timeMode, targetCostPerTon, budgetLimit]);

  // Calculate KPIs
  const kpiData = useMemo(() => {
    if (processedData.length === 0) return {
      avgTotalCost: 0,
      avgCostPerTon: 0,
      totalSpend: 0,
      avgBudgetUtilization: 0,
      trend: 0
    };

    const totalCostValues = processedData.map(d => d.totalCost);
    const avgTotalCost = totalCostValues.reduce((sum, val) => sum + val, 0) / totalCostValues.length;
    const avgCostPerTon = processedData.reduce((sum, d) => sum + d.costPerTon, 0) / processedData.length;
    const totalSpend = processedData.reduce((sum, d) => sum + d.totalSpend, 0);
    const avgBudgetUtilization = processedData.reduce((sum, d) => sum + d.budgetUtilization, 0) / processedData.length;

    // Calculate trend
    const halfPoint = Math.floor(totalCostValues.length / 2);
    const firstHalf = totalCostValues.slice(0, halfPoint);
    const secondHalf = totalCostValues.slice(halfPoint);
    
    const firstAvg = firstHalf.reduce((sum, val) => sum + val, 0) / firstHalf.length;
    const secondAvg = secondHalf.reduce((sum, val) => sum + val, 0) / secondHalf.length;
    const trend = ((secondAvg - firstAvg) / firstAvg) * 100;

    return {
      avgTotalCost,
      avgCostPerTon,
      totalSpend,
      avgBudgetUtilization,
      trend
    };
  }, [processedData]);

  // AI Analysis
  const runAIAnalysis = useCallback(async () => {
    if (!processedData.length) return;
    
    setIsAIProcessing(true);
    try {
      const result = await aiService.generateInsights(processedData, 'cost_optimization');
      setAiResults(result);
    } catch (error) {
      console.error('AI Analysis Error:', error);
    } finally {
      setIsAIProcessing(false);
    }
  }, [processedData, aiService]);

  // Export function
  const handleExport = useCallback((format) => {
    const filename = `total-blasting-cost-${new Date().toISOString().split('T')[0]}`;
    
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
    { value: 'pie', label: 'Cost Breakdown', icon: PieIcon },
    { value: 'composed', label: 'Combined View', icon: Activity }
  ];

  // Cost metric options
  const costMetrics = [
    { value: 'total_cost', label: 'Total Cost', unit: '$' },
    { value: 'cost_per_ton', label: 'Cost per Ton', unit: '$/ton' },
    { value: 'budget_utilization', label: 'Budget Utilization', unit: '%' }
  ];

  // Get cost category color
  const getCostCategoryColor = (category) => {
    switch (category) {
      case 'efficient': return '#10b981';
      case 'acceptable': return '#f59e0b';
      case 'expensive': return '#ef4444';
      default: return '#6b7280';
    }
  };

  // Pie chart colors
  const pieColors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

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
              <linearGradient id="costGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.1}/>
              </linearGradient>
            </defs>
            <CartesianGrid {...gridProps} />
            <XAxis dataKey="date" {...axisProps} />
            <YAxis {...axisProps} tickFormatter={(value) => `$${value.toLocaleString()}`} />
            <Tooltip {...tooltipProps} formatter={(value) => [`$${value.toLocaleString()}`, 'Total Cost']} />
            <Legend />
            
            <Area
              type="monotone"
              dataKey="totalCost"
              stroke="#3b82f6"
              fillOpacity={1}
              fill="url(#costGradient)"
              name="Total Cost"
              strokeWidth={2}
            />
          </AreaChart>
        );

      case 'line':
        return (
          <LineChart {...commonProps}>
            <CartesianGrid {...gridProps} />
            <XAxis dataKey="date" {...axisProps} />
            <YAxis {...axisProps} tickFormatter={(value) => `$${value.toLocaleString()}`} />
            <Tooltip {...tooltipProps} />
            <Legend />
            
            <Line
              type="monotone"
              dataKey="totalCost"
              stroke="#3b82f6"
              strokeWidth={3}
              dot={{ fill: '#3b82f6', strokeWidth: 2, r: 4 }}
              name="Total Cost"
            />
            
            <Line
              type="monotone"
              dataKey="explosiveCost"
              stroke="#10b981"
              strokeWidth={2}
              dot={{ fill: '#10b981', strokeWidth: 1, r: 3 }}
              name="Explosive Cost"
            />
            
            <Line
              type="monotone"
              dataKey="drillingCost"
              stroke="#f59e0b"
              strokeWidth={2}
              dot={{ fill: '#f59e0b', strokeWidth: 1, r: 3 }}
              name="Drilling Cost"
            />
          </LineChart>
        );

      case 'bar':
        return (
          <BarChart {...commonProps}>
            <CartesianGrid {...gridProps} />
            <XAxis dataKey="date" {...axisProps} />
            <YAxis {...axisProps} tickFormatter={(value) => `$${value.toLocaleString()}`} />
            <Tooltip {...tooltipProps} />
            <Legend />
            
            <Bar
              dataKey="explosiveCost"
              stackId="cost"
              fill="#3b82f6"
              name="Explosive Cost"
            />
            <Bar
              dataKey="drillingCost"
              stackId="cost"
              fill="#10b981"
              name="Drilling Cost"
            />
            <Bar
              dataKey="laborCost"
              stackId="cost"
              fill="#f59e0b"
              name="Labor Cost"
            />
            <Bar
              dataKey="equipmentCost"
              stackId="cost"
              fill="#ef4444"
              name="Equipment Cost"
            />
          </BarChart>
        );

      case 'pie':
        // Calculate average cost breakdown for pie chart
        const avgCostBreakdown = processedData.length > 0 ? {
          explosive: processedData.reduce((sum, d) => sum + d.explosiveCost, 0) / processedData.length,
          drilling: processedData.reduce((sum, d) => sum + d.drillingCost, 0) / processedData.length,
          labor: processedData.reduce((sum, d) => sum + d.laborCost, 0) / processedData.length,
          equipment: processedData.reduce((sum, d) => sum + d.equipmentCost, 0) / processedData.length
        } : { explosive: 0, drilling: 0, labor: 0, equipment: 0 };

        const pieData = [
          { name: 'Explosive', value: avgCostBreakdown.explosive },
          { name: 'Drilling', value: avgCostBreakdown.drilling },
          { name: 'Labor', value: avgCostBreakdown.labor },
          { name: 'Equipment', value: avgCostBreakdown.equipment }
        ].filter(item => item.value > 0);

        return (
          <PieChart>
            <Pie
              data={pieData}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
              outerRadius={120}
              fill="#8884d8"
              dataKey="value"
            >
              {pieData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={pieColors[index % pieColors.length]} />
              ))}
            </Pie>
            <Tooltip formatter={(value) => [`$${value.toLocaleString()}`, 'Cost']} />
            <Legend />
          </PieChart>
        );

      case 'composed':
        return (
          <ComposedChart {...commonProps}>
            <CartesianGrid {...gridProps} />
            <XAxis dataKey="date" {...axisProps} />
            <YAxis yAxisId="left" {...axisProps} tickFormatter={(value) => `$${value.toLocaleString()}`} />
            <YAxis yAxisId="right" orientation="right" {...axisProps} tickFormatter={(value) => `${value.toFixed(0)}%`} />
            <Tooltip {...tooltipProps} />
            <Legend />
            
            <Bar yAxisId="left" dataKey="totalCost" fill="#3b82f6" opacity={0.6} name="Total Cost" />
            <Line yAxisId="right" type="monotone" dataKey="budgetUtilization" stroke="#ef4444" strokeWidth={2} name="Budget Utilization %" />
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
        title="Total Blasting Cost Analysis"
        subtitle="Comprehensive cost tracking and budget optimization insights"
        icon={DollarSign}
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
        
        {/* Cost Parameters Control */}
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
              Cost Management Parameters
            </h3>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className={`block text-sm font-medium mb-2 ${
                isDarkMode ? 'text-blue-300' : 'text-blue-600'
              }`}>
                Target Cost per Ton ($)
              </label>
              <input
                type="number"
                value={targetCostPerTon}
                onChange={(e) => setTargetCostPerTon(Number(e.target.value))}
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
                Budget Limit ($)
              </label>
              <input
                type="number"
                value={budgetLimit}
                onChange={(e) => setBudgetLimit(Number(e.target.value))}
                className={`w-full px-3 py-2 rounded-lg border ${
                  isDarkMode
                    ? 'bg-gray-700 border-gray-600 text-white'
                    : 'bg-white border-gray-300 text-gray-900'
                }`}
                min="0"
                step="1000"
              />
            </div>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <KPICard
            title="Avg Total Cost"
            value={kpiData.avgTotalCost.toLocaleString()}
            unit="$"
            change={`${kpiData.trend > 0 ? '+' : ''}${kpiData.trend.toFixed(1)}%`}
            changeType={kpiData.trend < 0 ? 'positive' : 'negative'}
            icon={DollarSign}
            isDarkMode={isDarkMode}
          />
          <KPICard
            title="Cost per Ton"
            value={kpiData.avgCostPerTon.toFixed(2)}
            unit="$/ton"
            change={`Target: $${targetCostPerTon}/ton`}
            changeType={kpiData.avgCostPerTon <= targetCostPerTon ? 'positive' : 'negative'}
            icon={Calculator}
            isDarkMode={isDarkMode}
          />
          <KPICard
            title="Total Spend"
            value={kpiData.totalSpend.toLocaleString()}
            unit="$"
            change="This period"
            changeType="neutral"
            icon={Coins}
            isDarkMode={isDarkMode}
          />
          <KPICard
            title="Budget Utilization"
            value={kpiData.avgBudgetUtilization.toFixed(1)}
            unit="%"
            change={kpiData.avgBudgetUtilization < 80 ? "Under Budget" : kpiData.avgBudgetUtilization < 100 ? "Near Limit" : "Over Budget"}
            changeType={kpiData.avgBudgetUtilization < 80 ? 'positive' : kpiData.avgBudgetUtilization < 100 ? 'neutral' : 'negative'}
            icon={Target}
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
                Total Blasting Cost Analysis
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
                value={costMetric}
                onChange={(e) => setCostMetric(e.target.value)}
                className={`px-3 py-2 rounded-lg border text-sm ${
                  isDarkMode
                    ? 'bg-gray-700 border-gray-600 text-white'
                    : 'bg-white border-gray-300 text-gray-900'
                }`}
              >
                {costMetrics.map(metric => (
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

        {/* Cost Category Distribution */}
        <div className={`${
          isDarkMode 
            ? 'bg-gray-800/50 border-gray-700' 
            : 'bg-white/90 border-gray-200'
        } backdrop-blur-sm border rounded-2xl p-6 mb-8`}>
          <h3 className={`text-xl font-semibold mb-4 ${
            isDarkMode ? 'text-white' : 'text-gray-900'
          }`}>
            Cost Efficiency Distribution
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
                  Efficient Costs
                </span>
              </div>
              <p className={`text-sm ${
                isDarkMode ? 'text-green-300' : 'text-green-600'
              }`}>
                At or below target cost per ton
              </p>
              <div className={`mt-2 text-lg font-bold ${
                isDarkMode ? 'text-green-400' : 'text-green-700'
              }`}>
                {processedData.filter(d => d.costCategory === 'efficient').length} records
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
                  Acceptable Costs
                </span>
              </div>
              <p className={`text-sm ${
                isDarkMode ? 'text-yellow-300' : 'text-yellow-600'
              }`}>
                Within 20% of target cost
              </p>
              <div className={`mt-2 text-lg font-bold ${
                isDarkMode ? 'text-yellow-400' : 'text-yellow-700'
              }`}>
                {processedData.filter(d => d.costCategory === 'acceptable').length} records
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
                  Expensive Costs
                </span>
              </div>
              <p className={`text-sm ${
                isDarkMode ? 'text-red-300' : 'text-red-600'
              }`}>
                Above 20% of target cost
              </p>
              <div className={`mt-2 text-lg font-bold ${
                isDarkMode ? 'text-red-400' : 'text-red-700'
              }`}>
                {processedData.filter(d => d.costCategory === 'expensive').length} records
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
                  AI Cost Optimization
                </h3>
                <p className={`${
                  isDarkMode ? 'text-purple-300' : 'text-purple-700'
                }`}>
                  Optimize cost allocation and identify savings opportunities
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
              <span>{isAIProcessing ? 'Analyzing...' : 'Optimize Costs'}</span>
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
          analysisType="cost_optimization"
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
                Export Cost Analysis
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

export default TotalBlastingCostDashboard;
