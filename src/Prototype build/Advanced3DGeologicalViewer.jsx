import React, { useRef, useEffect, useState, useCallback } from 'react';
import * as THREE from 'three';

const Advanced3DGeologicalViewer = () => {
  const mountRef = useRef(null);
  const rendererRef = useRef(null);
  const sceneRef = useRef(null);
  const cameraRef = useRef(null);
  const animationIdRef = useRef(null);
  const isInitializedRef = useRef(false);

  const [lasData, setLasData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isDrilling, setIsDrilling] = useState(false);
  const [isBlasting, setIsBlasting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [selectedFile, setSelectedFile] = useState(null);
  const [explosiveType, setExplosiveType] = useState('ANFO');
  const [error, setError] = useState(null);

  // Sample geological data
  const sampleData = {
    name: "Sample Geological Formation",
    layers: [
      { depth: 0, thickness: 5, type: "Topsoil", hardness: 30, color: "#8B4513", density: 1.8 },
      { depth: 5, thickness: 10, type: "Sandstone", hardness: 80, color: "#F4A460", density: 2.4 },
      { depth: 15, thickness: 8, type: "Shale", hardness: 60, color: "#696969", density: 2.3 },
      { depth: 23, thickness: 15, type: "Limestone", hardness: 120, color: "#D3D3D3", density: 2.7 },
      { depth: 38, thickness: 12, type: "Granite", hardness: 150, color: "#CD853F", density: 2.65 },
      { depth: 50, thickness: 20, type: "Quartzite", hardness: 180, color: "#F0E68C", density: 2.8 }
    ]
  };

  // Parse LAS file
  const parseLasFile = useCallback(async (file) => {
    setIsLoading(true);
    try {
      const text = await file.text();
      const lines = text.split('\n');
      
      let inDataSection = false;
      const parsedLayers = [];
      
      for (const line of lines) {
        const trimmed = line.trim();
        
        if (trimmed.startsWith('~A') || trimmed.includes('ASCII')) {
          inDataSection = true;
          continue;
        }
        
        if (trimmed.startsWith('~') && inDataSection) {
          break;
        }
        
        if (inDataSection && trimmed && !trimmed.startsWith('#')) {
          const values = trimmed.split(/\s+/).map(v => parseFloat(v)).filter(v => !isNaN(v));
          if (values.length >= 3) {
            parsedLayers.push({
              depth: values[0] || 0,
              thickness: 2,
              type: `Layer ${parsedLayers.length + 1}`,
              hardness: Math.max(20, Math.min(200, values[1] || 100)),
              color: `hsl(${(values[0] * 10) % 360}, 60%, 50%)`,
              density: Math.max(1.5, Math.min(3.0, values[2] || 2.5))
            });
          }
        }
      }
      
      if (parsedLayers.length === 0) {
        throw new Error('No valid data found in LAS file');
      }
      
      const lasData = {
        name: file.name,
        layers: parsedLayers.slice(0, 20)
      };
      
      setLasData(lasData);
      return lasData;
    } catch (error) {
      console.error('Error parsing LAS file:', error);
      setLasData(sampleData);
      return sampleData;
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Safe cleanup function
  const cleanup = useCallback(() => {
    try {
      if (animationIdRef.current) {
        cancelAnimationFrame(animationIdRef.current);
        animationIdRef.current = null;
      }

      if (rendererRef.current) {
        // Dispose of renderer
        rendererRef.current.dispose();
        rendererRef.current = null;
      }

      if (sceneRef.current) {
        // Clear scene
        while (sceneRef.current.children.length > 0) {
          sceneRef.current.remove(sceneRef.current.children[0]);
        }
        sceneRef.current = null;
      }

      if (cameraRef.current) {
        cameraRef.current = null;
      }

      // Clear mount ref content safely
      if (mountRef.current) {
        mountRef.current.innerHTML = '';
      }

      isInitializedRef.current = false;
    } catch (error) {
      console.warn('Cleanup error:', error);
    }
  }, []);

  // Initialize Three.js scene
  const initThreeJS = useCallback(() => {
    if (!mountRef.current || isInitializedRef.current) return;

    try {
      setError(null);
      
      // Clear any existing content
      mountRef.current.innerHTML = '';

      // Scene
      const scene = new THREE.Scene();
      scene.background = new THREE.Color(0x1a1a2e);
      sceneRef.current = scene;

      // Camera
      const camera = new THREE.PerspectiveCamera(
        75,
        mountRef.current.clientWidth / mountRef.current.clientHeight,
        0.1,
        1000
      );
      camera.position.set(50, 50, 50);
      camera.lookAt(0, 0, 0);
      cameraRef.current = camera;

      // Renderer
      const renderer = new THREE.WebGLRenderer({ 
        antialias: true,
        alpha: true,
        preserveDrawingBuffer: false
      });
      renderer.setSize(mountRef.current.clientWidth, mountRef.current.clientHeight);
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      
      // Safely append to DOM
      mountRef.current.appendChild(renderer.domElement);
      rendererRef.current = renderer;

      // Lighting
      const ambientLight = new THREE.AmbientLight(0x404040, 0.6);
      scene.add(ambientLight);

      const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
      directionalLight.position.set(50, 100, 50);
      directionalLight.castShadow = true;
      scene.add(directionalLight);

      // Mouse controls
      let isDragging = false;
      let previousMousePosition = { x: 0, y: 0 };

      const onMouseDown = (event) => {
        isDragging = true;
        previousMousePosition = { x: event.clientX, y: event.clientY };
      };

      const onMouseMove = (event) => {
        if (!isDragging || !cameraRef.current) return;
        
        const deltaMove = {
          x: event.clientX - previousMousePosition.x,
          y: event.clientY - previousMousePosition.y
        };

        const deltaRotationQuaternion = new THREE.Quaternion()
          .setFromEuler(new THREE.Euler(
            deltaMove.y * (Math.PI / 180) * 0.5,
            deltaMove.x * (Math.PI / 180) * 0.5,
            0,
            'XYZ'
          ));

        cameraRef.current.quaternion.multiplyQuaternions(deltaRotationQuaternion, cameraRef.current.quaternion);
        previousMousePosition = { x: event.clientX, y: event.clientY };
      };

      const onMouseUp = () => {
        isDragging = false;
      };

      const onWheel = (event) => {
        if (!cameraRef.current) return;
        const scale = event.deltaY > 0 ? 1.1 : 0.9;
        cameraRef.current.position.multiplyScalar(scale);
      };

      // Add event listeners
      renderer.domElement.addEventListener('mousedown', onMouseDown);
      renderer.domElement.addEventListener('mousemove', onMouseMove);
      renderer.domElement.addEventListener('mouseup', onMouseUp);
      renderer.domElement.addEventListener('wheel', onWheel);

      // Animation loop
      const animate = () => {
        if (!rendererRef.current || !sceneRef.current || !cameraRef.current) return;
        
        animationIdRef.current = requestAnimationFrame(animate);
        rendererRef.current.render(sceneRef.current, cameraRef.current);
      };

      animate();
      isInitializedRef.current = true;

      // Create initial visualization
      createGeologicalVisualization(sampleData);

    } catch (error) {
      console.error('Three.js initialization error:', error);
      setError(`Failed to initialize 3D viewer: ${error.message}`);
    }
  }, []);

  // Create geological visualization
  const createGeologicalVisualization = useCallback((data) => {
    if (!sceneRef.current || !data) return;

    try {
      // Remove existing geological objects
      const objectsToRemove = [];
      sceneRef.current.traverse((child) => {
        if (child.userData.type === 'geological') {
          objectsToRemove.push(child);
        }
      });
      objectsToRemove.forEach(obj => sceneRef.current.remove(obj));

      // Create new geological visualization
      data.layers.forEach((layer, index) => {
        const geometry = new THREE.BoxGeometry(25, layer.thickness, 25);
        const material = new THREE.MeshLambertMaterial({
          color: new THREE.Color(layer.color),
          transparent: true,
          opacity: 0.8
        });

        const mesh = new THREE.Mesh(geometry, material);
        mesh.position.set(0, -layer.depth - layer.thickness / 2, 0);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        mesh.userData.type = 'geological';
        mesh.userData.layer = layer;

        sceneRef.current.add(mesh);
      });

    } catch (error) {
      console.error('Error creating geological visualization:', error);
    }
  }, []);

  // Handle file upload
  const handleFileUpload = useCallback(async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setSelectedFile(file);
    try {
      const data = await parseLasFile(file);
      createGeologicalVisualization(data);
    } catch (error) {
      console.error('Error processing file:', error);
      createGeologicalVisualization(sampleData);
    }
  }, [parseLasFile, createGeologicalVisualization]);

  // Start drilling simulation
  const startDrilling = useCallback(() => {
    if (!sceneRef.current || isDrilling) return;

    setIsDrilling(true);
    setProgress(0);

    const drillGeometry = new THREE.CylinderGeometry(0.5, 0.3, 2, 8);
    const drillMaterial = new THREE.MeshPhongMaterial({ color: 0x888888 });
    const drillBit = new THREE.Mesh(drillGeometry, drillMaterial);
    drillBit.position.set(0, 5, 0);
    drillBit.userData.type = 'drill';
    sceneRef.current.add(drillBit);

    let currentDepth = 0;
    const maxDepth = 40;

    const animateDrilling = () => {
      if (currentDepth < maxDepth && isDrilling) {
        currentDepth += 0.5;
        if (drillBit && drillBit.position) {
          drillBit.position.y = 5 - currentDepth;
        }
        setProgress((currentDepth / maxDepth) * 100);
        setTimeout(animateDrilling, 100);
      } else {
        setIsDrilling(false);
        setProgress(100);
      }
    };

    animateDrilling();
  }, [isDrilling]);

  // Start blasting simulation
  const startBlasting = useCallback(() => {
    if (!sceneRef.current || isBlasting) return;

    setIsBlasting(true);

    // Create simple particle effect
    const particleGeometry = new THREE.SphereGeometry(0.1, 8, 6);
    const particleMaterial = new THREE.MeshBasicMaterial({ color: 0xff6600 });

    for (let i = 0; i < 50; i++) {
      const particle = new THREE.Mesh(particleGeometry, particleMaterial);
      particle.position.set(
        (Math.random() - 0.5) * 20,
        -20 + Math.random() * 10,
        (Math.random() - 0.5) * 20
      );
      particle.userData.type = 'particle';
      sceneRef.current.add(particle);
    }

    setTimeout(() => {
      // Remove particles
      const particlesToRemove = [];
      sceneRef.current.traverse((child) => {
        if (child.userData.type === 'particle') {
          particlesToRemove.push(child);
        }
      });
      particlesToRemove.forEach(particle => sceneRef.current.remove(particle));
      setIsBlasting(false);
    }, 3000);
  }, [isBlasting]);

  // Initialize on mount
  useEffect(() => {
    const timer = setTimeout(initThreeJS, 100);
    return () => {
      clearTimeout(timer);
      cleanup();
    };
  }, [initThreeJS, cleanup]);

  // Handle resize
  useEffect(() => {
    const handleResize = () => {
      if (!rendererRef.current || !cameraRef.current || !mountRef.current) return;
      
      const width = mountRef.current.clientWidth;
      const height = mountRef.current.clientHeight;
      
      cameraRef.current.aspect = width / height;
      cameraRef.current.updateProjectionMatrix();
      rendererRef.current.setSize(width, height);
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  if (error) {
    return (
      <div className="w-full h-full bg-gradient-to-br from-red-900 to-red-800 p-6 flex items-center justify-center">
        <div className="text-center text-white">
          <div className="text-6xl mb-4">⚠️</div>
          <h3 className="text-xl font-bold mb-2">3D Viewer Error</h3>
          <p className="text-gray-300 mb-4">{error}</p>
          <button 
            onClick={() => {
              setError(null);
              cleanup();
              setTimeout(initThreeJS, 100);
            }}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-full bg-gradient-to-br from-gray-900 via-gray-800 to-black p-6">
      <div className="max-w-7xl mx-auto h-full">
        {/* Header */}
        <div className="bg-gray-800/90 backdrop-blur-sm rounded-t-2xl p-6 border border-gray-700">
          <h2 className="text-3xl font-bold text-white mb-4 flex items-center">
            <span className="text-blue-400">🏔️</span>
            <span className="ml-3">Advanced 3D Geological Viewer</span>
          </h2>
          
          {/* Controls */}
          <div className="flex flex-wrap gap-4 items-center">
            <div className="flex items-center space-x-4">
              <label className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg cursor-pointer transition-colors">
                📁 Load LAS File
                <input
                  type="file"
                  accept=".las,.LAS"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
              
              {selectedFile && (
                <span className="text-green-400 text-sm">
                  ✅ {selectedFile.name}
                </span>
              )}
            </div>

            <select
              value={explosiveType}
              onChange={(e) => setExplosiveType(e.target.value)}
              className="bg-gray-700 text-white px-4 py-2 rounded-lg border border-gray-600"
            >
              <option value="ANFO">ANFO</option>
              <option value="Emulsion">Emulsion</option>
              <option value="TNT">TNT</option>
              <option value="C4">C4</option>
            </select>

            <button
              onClick={startDrilling}
              disabled={isDrilling || isLoading}
              className="bg-green-600 hover:bg-green-700 disabled:bg-gray-600 text-white px-6 py-2 rounded-lg transition-colors"
            >
              🔧 {isDrilling ? 'Drilling...' : 'Start Drilling'}
            </button>

            <button
              onClick={startBlasting}
              disabled={isBlasting || isDrilling || isLoading}
              className="bg-red-600 hover:bg-red-700 disabled:bg-gray-600 text-white px-6 py-2 rounded-lg transition-colors"
            >
              💥 {isBlasting ? 'Blasting...' : 'Blast Simulation'}
            </button>
          </div>

          {/* Progress */}
          {(isDrilling || isLoading) && (
            <div className="mt-4">
              <div className="bg-gray-700 rounded-full h-2">
                <div
                  className="bg-gradient-to-r from-blue-500 to-green-500 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <p className="text-gray-300 text-sm mt-1">
                {isLoading ? 'Loading geological data...' : `Drilling progress: ${progress.toFixed(1)}%`}
              </p>
            </div>
          )}
        </div>

        {/* 3D Viewer */}
        <div className="bg-gray-900/95 backdrop-blur-sm rounded-b-2xl border-l border-r border-b border-gray-700 relative overflow-hidden">
          <div
            ref={mountRef}
            className="w-full h-[600px] relative bg-gray-900"
            style={{ minHeight: '600px', height: '600px' }}
          />

          {/* Info Panel */}
          <div className="absolute top-4 right-4 bg-black/80 backdrop-blur-sm text-white p-4 rounded-lg max-w-xs">
            <h4 className="font-semibold mb-2">Current Formation:</h4>
            <p className="text-sm text-gray-300">
              {lasData ? lasData.name : 'Sample Geological Formation'}
            </p>
            <p className="text-sm text-gray-300 mt-2">
              Layers: {lasData ? lasData.layers.length : sampleData.layers.length}
            </p>
            <p className="text-sm text-gray-300">
              Explosive: {explosiveType}
            </p>
            <div className="mt-3 text-xs text-gray-400">
              <p>🖱️ Click & drag to rotate</p>
              <p>🔄 Scroll to zoom</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Advanced3DGeologicalViewer;
