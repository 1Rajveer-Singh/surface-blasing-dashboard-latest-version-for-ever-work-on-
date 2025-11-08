import React from 'react';
import Advanced3DGeologicalViewer from './Advanced3DGeologicalViewer';

const College = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-black">
      <div className="container mx-auto px-4 py-8">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-4">
            🏔️ Geological Engineering Platform
          </h1>
          <p className="text-gray-300 text-lg max-w-2xl mx-auto">
            Advanced 3D geological visualization with LAS file support, drilling simulation, 
            and blast analysis capabilities for mining and geological engineering.
          </p>
        </div>
        
        <div className="bg-gray-800/50 backdrop-blur-sm rounded-2xl p-6 shadow-2xl border border-gray-700">
          <Advanced3DGeologicalViewer />
        </div>
        
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-gray-800/70 backdrop-blur-sm rounded-xl p-6 border border-gray-600">
            <h3 className="text-xl font-semibold text-white mb-3 flex items-center">
              📊 Features
            </h3>
            <ul className="text-gray-300 space-y-2">
              <li>• LAS file import and parsing</li>
              <li>• 3D geological visualization</li>
              <li>• Interactive drilling simulation</li>
              <li>• Blast simulation with effects</li>
              <li>• Real-time geological analysis</li>
            </ul>
          </div>
          
          <div className="bg-gray-800/70 backdrop-blur-sm rounded-xl p-6 border border-gray-600">
            <h3 className="text-xl font-semibold text-white mb-3 flex items-center">
              🎮 Controls
            </h3>
            <ul className="text-gray-300 space-y-2">
              <li>• Click & drag to rotate view</li>
              <li>• Scroll wheel to zoom in/out</li>
              <li>• Upload LAS files for custom data</li>
              <li>• Select explosive types</li>
              <li>• Real-time simulation controls</li>
            </ul>
          </div>
          
          <div className="bg-gray-800/70 backdrop-blur-sm rounded-xl p-6 border border-gray-600">
            <h3 className="text-xl font-semibold text-white mb-3 flex items-center">
              ⚙️ Technical
            </h3>
            <ul className="text-gray-300 space-y-2">
              <li>• Three.js 3D rendering</li>
              <li>• WebGL acceleration</li>
              <li>• Real-time physics</li>
              <li>• Geological algorithms</li>
              <li>• Performance optimized</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default College;
