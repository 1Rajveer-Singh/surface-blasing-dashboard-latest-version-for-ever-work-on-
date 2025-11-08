import React, { useEffect, useRef, useState, useCallback } from 'react';
import { GeologicalRenderer } from './GeologicalRenderer';
import { LASParser } from '../../utils/LASParser';
import './MiningSimulation.css';

/**
 * 3D Mining Simulation Component
 * Interactive 3D geological modeling and blast simulation system
 */
const MiningSimulation = () => {
  const containerRef = useRef(null);
  const rendererRef = useRef(null);
  const [geologicalData, setGeologicalData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [simulationMode, setSimulationMode] = useState('view'); // view, drill, blast, simulate
  const [drillHoles, setDrillHoles] = useState([]);
  const [blastPoints, setBlastPoints] = useState([]);
  const [blastSequence, setBlastSequence] = useState([]);
  const [isSimulating, setIsSimulating] = useState(false);
  const [selectedExplosive, setSelectedExplosive] = useState('ANFO');
  const [chargeAmount, setChargeAmount] = useState(25);
  const [delayTime, setDelayTime] = useState(0);

  // Explosive types configuration
  const explosiveTypes = {
    'ANFO': { 
      name: 'ANFO (Ammonium Nitrate/Fuel Oil)', 
      density: 0.8, 
      velocity: 4200, 
      pressure: 5.2,
      color: '#FF6B35'
    },
    'PETN': { 
      name: 'PETN (Pentaerythritol tetranitrate)', 
      density: 1.77, 
      velocity: 8350, 
      pressure: 33.5,
      color: '#FF1744'
    },
    'TNT': { 
      name: 'TNT (Trinitrotoluene)', 
      density: 1.65, 
      velocity: 6900, 
      pressure: 21.0,
      color: '#D32F2F'
    },
    'COMP_B': { 
      name: 'Composition B', 
      density: 1.65, 
      velocity: 7980, 
      pressure: 29.5,
      color: '#F57C00'
    },
    'EMULSION': { 
      name: 'Emulsion Explosive', 
      density: 1.25, 
      velocity: 5200, 
      pressure: 8.5,
      color: '#FFA726'
    }
  };

  // Initialize 3D renderer and load geological data
  useEffect(() => {
    const initializeSimulation = async () => {
      try {
        setIsLoading(true);
        
        // Initialize 3D renderer
        if (containerRef.current && !rendererRef.current) {
          rendererRef.current = new GeologicalRenderer(containerRef.current);
        }
        
        // Load and parse LAS file
        const response = await fetch('/demo-geological-data.las');
        const lasContent = await response.text();
        
        const parser = new LASParser();
        const parsedData = await parser.parse(lasContent);
        const threeJSData = parser.exportForThreeJS();
        
        setGeologicalData(parsedData);
        
        // Render terrain
        if (rendererRef.current) {
          rendererRef.current.renderTerrain(threeJSData);
        }
        
        setIsLoading(false);
      } catch (error) {
        console.error('Error initializing simulation:', error);
        setIsLoading(false);
      }
    };
    
    initializeSimulation();
    
    // Cleanup on unmount
    return () => {
      if (rendererRef.current) {
        rendererRef.current.dispose();
      }
    };
  }, []);

  // Handle mouse clicks for interactive mode
  const handleContainerClick = useCallback((event) => {
    if (!rendererRef.current || simulationMode === 'view' || isSimulating) return;
    
    const rect = containerRef.current.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    
    const intersection = rendererRef.current.getObjectAtPoint(x, y);
    
    if (intersection && intersection.object === rendererRef.current.terrain) {
      const worldPosition = intersection.point;
      
      if (simulationMode === 'drill') {
        addDrillHole(worldPosition.x, worldPosition.z);
      } else if (simulationMode === 'blast') {
        addBlastPoint(worldPosition.x, worldPosition.z);
      }
    }
  }, [simulationMode, isSimulating]);

  // Add drill hole
  const addDrillHole = (x, z) => {
    const depth = 100; // Default depth
    const hole = {
      id: Date.now(),
      x, z, depth,
      created: new Date().toISOString()
    };
    
    setDrillHoles(prev => [...prev, hole]);
    
    if (rendererRef.current) {
      rendererRef.current.addDrillHole(x, z, depth);
    }
  };

  // Add blast point
  const addBlastPoint = (x, z) => {
    const point = {
      id: Date.now(),
      x, z,
      explosiveType: selectedExplosive,
      charge: chargeAmount,
      delay: delayTime,
      created: new Date().toISOString(),
      fired: false
    };
    
    setBlastPoints(prev => [...prev, point]);
    
    if (rendererRef.current) {
      rendererRef.current.addBlastPoint(x, z, selectedExplosive, chargeAmount);
    }
  };

  // Execute blast sequence
  const executeBlastSequence = async () => {
    if (!rendererRef.current || blastPoints.length === 0) return;
    
    setIsSimulating(true);
    
    // Sort blast points by delay time
    const sortedBlasts = [...blastPoints].sort((a, b) => a.delay - b.delay);
    
    for (const point of sortedBlasts) {
      // Find corresponding 3D object
      const blastObject = rendererRef.current.blastPoints.find(
        obj => obj.userData.position.x === point.x && obj.userData.position.z === point.z
      );
      
      if (blastObject && !blastObject.userData.fired) {
        // Wait for delay
        if (point.delay > 0) {
          await new Promise(resolve => setTimeout(resolve, point.delay * 1000));
        }
        
        // Execute blast
        rendererRef.current.simulateBlast(blastObject);
        
        // Update state
        setBlastPoints(prev => 
          prev.map(p => p.id === point.id ? { ...p, fired: true } : p)
        );
        
        // Wait between blasts
        await new Promise(resolve => setTimeout(resolve, 500));
      }
    }
    
    setIsSimulating(false);
  };

  // Clear all drill holes
  const clearDrillHoles = () => {
    setDrillHoles([]);
    if (rendererRef.current) {
      rendererRef.current.drillHoles.forEach(hole => {
        rendererRef.current.scene.remove(hole);
      });
      rendererRef.current.drillHoles = [];
    }
  };

  // Clear all blast points
  const clearBlastPoints = () => {
    setBlastPoints([]);
    if (rendererRef.current) {
      rendererRef.current.blastPoints.forEach(point => {
        rendererRef.current.scene.remove(point);
      });
      rendererRef.current.blastPoints = [];
    }
  };

  // Reset simulation
  const resetSimulation = () => {
    clearDrillHoles();
    clearBlastPoints();
    setBlastSequence([]);
    setSimulationMode('view');
    setIsSimulating(false);
  };

  if (isLoading) {
    return (
      <div className="mining-simulation-loading">
        <div className="loading-spinner"></div>
        <p>Loading geological data...</p>
      </div>
    );
  }

  return (
    <div className="mining-simulation">
      <div className="simulation-header">
        <h1>3D Mining Simulation</h1>
        <div className="simulation-stats">
          <span>Drill Holes: {drillHoles.length}</span>
          <span>Blast Points: {blastPoints.length}</span>
          <span>Mode: {simulationMode}</span>
        </div>
      </div>

      <div className="simulation-content">
        <div className="control-panel">
          <div className="mode-controls">
            <h3>Simulation Mode</h3>
            <div className="mode-buttons">
              <button 
                className={simulationMode === 'view' ? 'active' : ''}
                onClick={() => setSimulationMode('view')}
                disabled={isSimulating}
              >
                📹 View
              </button>
              <button 
                className={simulationMode === 'drill' ? 'active' : ''}
                onClick={() => setSimulationMode('drill')}
                disabled={isSimulating}
              >
                🔧 Drill
              </button>
              <button 
                className={simulationMode === 'blast' ? 'active' : ''}
                onClick={() => setSimulationMode('blast')}
                disabled={isSimulating}
              >
                💥 Blast
              </button>
            </div>
          </div>

          {simulationMode === 'blast' && (
            <div className="blast-controls">
              <h3>Explosive Configuration</h3>
              <div className="control-group">
                <label>Explosive Type:</label>
                <select 
                  value={selectedExplosive} 
                  onChange={(e) => setSelectedExplosive(e.target.value)}
                  disabled={isSimulating}
                >
                  {Object.entries(explosiveTypes).map(([key, type]) => (
                    <option key={key} value={key}>{type.name}</option>
                  ))}
                </select>
              </div>
              <div className="control-group">
                <label>Charge Amount (kg):</label>
                <input 
                  type="range" 
                  min="10" 
                  max="100" 
                  value={chargeAmount}
                  onChange={(e) => setChargeAmount(parseInt(e.target.value))}
                  disabled={isSimulating}
                />
                <span>{chargeAmount} kg</span>
              </div>
              <div className="control-group">
                <label>Delay Time (seconds):</label>
                <input 
                  type="number" 
                  min="0" 
                  max="10" 
                  step="0.1"
                  value={delayTime}
                  onChange={(e) => setDelayTime(parseFloat(e.target.value))}
                  disabled={isSimulating}
                />
              </div>
            </div>
          )}

          <div className="action-controls">
            <h3>Actions</h3>
            <button 
              onClick={executeBlastSequence}
              disabled={isSimulating || blastPoints.length === 0}
              className="execute-button"
            >
              {isSimulating ? '🔥 Blasting...' : '💥 Execute Blast'}
            </button>
            <button onClick={clearDrillHoles} disabled={isSimulating}>
              🗑️ Clear Drill Holes
            </button>
            <button onClick={clearBlastPoints} disabled={isSimulating}>
              🗑️ Clear Blast Points
            </button>
            <button onClick={resetSimulation} disabled={isSimulating}>
              🔄 Reset All
            </button>
          </div>

          {geologicalData && (
            <div className="geological-info">
              <h3>Geological Data</h3>
              <div className="info-grid">
                <div>Total Depth: {geologicalData.summary.totalDepth}m</div>
                <div>Data Points: {geologicalData.summary.dataPoints}</div>
                <div>Well: {geologicalData.wellInfo.WELL?.value}</div>
                <div>Location: {geologicalData.wellInfo.LOC?.value}</div>
              </div>
              
              <h4>Lithology Distribution</h4>
              <div className="lithology-list">
                {Object.entries(geologicalData.summary.lithologyDistribution).map(([key, data]) => (
                  <div key={key} className="lithology-item">
                    <div 
                      className="lithology-color" 
                      style={{ backgroundColor: data.color }}
                    ></div>
                    <span>{data.name}: {data.percentage}%</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="viewport-container">
          <div 
            ref={containerRef} 
            className="threejs-viewport"
            onClick={handleContainerClick}
          />
          <div className="viewport-instructions">
            {simulationMode === 'view' && "Use mouse to rotate, zoom, and pan the 3D view"}
            {simulationMode === 'drill' && "Click on terrain to place drill holes"}
            {simulationMode === 'blast' && "Click on terrain to place explosive charges"}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MiningSimulation;