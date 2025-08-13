import React from 'react';

export const ProductionChart = ({ darkMode }) => {
  // Mock data for production chart
  const productionData = [
    { month: 'Jan', production: 450, target: 400 },
    { month: 'Feb', production: 520, target: 450 },
    { month: 'Mar', production: 480, target: 500 },
    { month: 'Apr', production: 650, target: 550 },
    { month: 'May', production: 720, target: 600 },
    { month: 'Jun', production: 680, target: 650 },
  ];

  return (
    <div className="h-64 relative">
      {/* Simple SVG Chart */}
      <svg className="w-full h-full" viewBox="0 0 400 200">
        {/* Grid lines */}
        {[0, 1, 2, 3, 4].map((i) => (
          <line
            key={i}
            x1="40"
            y1={40 + i * 30}
            x2="360"
            y2={40 + i * 30}
            stroke={darkMode ? '#374151' : '#e5e7eb'}
            strokeWidth="1"
          />
        ))}
        
        {/* Production line */}
        <polyline
          fill="none"
          stroke="#3b82f6"
          strokeWidth="3"
          points={productionData.map((d, i) => `${60 + i * 50},${160 - (d.production - 300) / 5}`).join(' ')}
        />
        
        {/* Target line */}
        <polyline
          fill="none"
          stroke="#10b981"
          strokeWidth="2"
          strokeDasharray="5,5"
          points={productionData.map((d, i) => `${60 + i * 50},${160 - (d.target - 300) / 5}`).join(' ')}
        />
        
        {/* Data points */}
        {productionData.map((d, i) => (
          <circle
            key={i}
            cx={60 + i * 50}
            cy={160 - (d.production - 300) / 5}
            r="4"
            fill="#3b82f6"
          />
        ))}
        
        {/* Labels */}
        {productionData.map((d, i) => (
          <text
            key={i}
            x={60 + i * 50}
            y="185"
            textAnchor="middle"
            className={`text-xs ${darkMode ? 'fill-gray-400' : 'fill-gray-600'}`}
          >
            {d.month}
          </text>
        ))}
      </svg>
      
      {/* Legend */}
      <div className="absolute top-2 right-2 flex space-x-4 text-xs">
        <div className="flex items-center space-x-1">
          <div className="w-3 h-0.5 bg-blue-500"></div>
          <span className={darkMode ? 'text-gray-400' : 'text-gray-600'}>Production</span>
        </div>
        <div className="flex items-center space-x-1">
          <div className="w-3 h-0.5 bg-green-500 border-dashed"></div>
          <span className={darkMode ? 'text-gray-400' : 'text-gray-600'}>Target</span>
        </div>
      </div>
    </div>
  );
};

export const SafetyChart = ({ darkMode }) => {
  const safetyData = [
    { category: 'Equipment', incidents: 2, color: '#ef4444' },
    { category: 'Personnel', incidents: 1, color: '#f59e0b' },
    { category: 'Environmental', incidents: 0, color: '#10b981' },
    { category: 'Process', incidents: 1, color: '#8b5cf6' },
  ];

  const maxIncidents = Math.max(...safetyData.map(d => d.incidents));

  return (
    <div className="h-48">
      <div className="flex items-end justify-around h-full space-x-2 px-4">
        {safetyData.map((item, index) => (
          <div key={index} className="flex flex-col items-center flex-1">
            <div className="flex flex-col justify-end h-32 w-full">
              <div
                className="w-full rounded-t transition-all duration-500 hover:opacity-80"
                style={{
                  height: `${(item.incidents / (maxIncidents || 1)) * 100}%`,
                  backgroundColor: item.color,
                  minHeight: '4px'
                }}
              />
            </div>
            <div className="mt-2 text-center">
              <div className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                {item.category}
              </div>
              <div className="text-sm font-semibold">{item.incidents}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const EfficiencyGauge = ({ value, title, color = 'blue', darkMode }) => {
  const radius = 45;
  const strokeWidth = 8;
  const normalizedRadius = radius - strokeWidth * 2;
  const circumference = normalizedRadius * 2 * Math.PI;
  const strokeDasharray = `${circumference} ${circumference}`;
  const strokeDashoffset = circumference - (value / 100) * circumference;

  const colorMap = {
    blue: '#3b82f6',
    green: '#10b981',
    orange: '#f59e0b',
    purple: '#8b5cf6',
  };

  return (
    <div className="flex flex-col items-center">
      <div className="relative">
        <svg
          height={radius * 2}
          width={radius * 2}
          className="transform -rotate-90"
        >
          <circle
            stroke={darkMode ? '#374151' : '#e5e7eb'}
            fill="transparent"
            strokeWidth={strokeWidth}
            r={normalizedRadius}
            cx={radius}
            cy={radius}
          />
          <circle
            stroke={colorMap[color]}
            fill="transparent"
            strokeWidth={strokeWidth}
            strokeDasharray={strokeDasharray}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            r={normalizedRadius}
            cx={radius}
            cy={radius}
            className="transition-all duration-1000 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-lg font-bold">{value}%</span>
        </div>
      </div>
      <div className={`mt-2 text-sm font-medium ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
        {title}
      </div>
    </div>
  );
};
