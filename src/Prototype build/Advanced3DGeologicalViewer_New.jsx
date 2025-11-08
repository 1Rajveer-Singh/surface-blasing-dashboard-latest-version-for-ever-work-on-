import React, { useRef, useEffect, useState, useCallback } from 'react';
import * as THREE from 'three';

const Advanced3DGeologicalViewer = () => {
  const mountRef = useRef(null);
  const sceneRef = useRef(null);
  const rendererRef = useRef(null);
  const cameraRef = useRef(null);
  const animationIdRef = useRef(null);
  const geologicalGroupRef = useRef(null);
  const drillGroupRef = useRef(null);

  const [lasData, setLasData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isDrilling, setIsDrilling] = useState(false);
  const [isBlasting, setIsBlasting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [selectedFile, setSelectedFile] = useState(null);
  const [explosiveType, setExplosiveType] = useState('ANFO');
  const [viewerReady, setViewerReady] = useState(false);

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
        layers: parsedLayers.slice(0, 20) // Limit to 20 layers for performance
      };
      
      setLasData(lasData);
      setIsLoading(false);
      return lasData;
    } catch (error) {
      console.error('Error parsing LAS file:', error);
      setIsLoading(false);
      // Fallback to sample data
      setLasData(sampleData);
      return sampleData;
    }
  }, []);

  // Initialize Three.js scene
  const initThreeJS = useCallback(() => {
    if (!mountRef.current || viewerReady) return;

    try {
      // Clear any existing content
      if (mountRef.current.children.length > 0) {
        mountRef.current.innerHTML = '';
      }

      // Scene
      const scene = new THREE.Scene();
      scene.background = new THREE.Color(0x0a0a0a);
      scene.fog = new THREE.Fog(0x0a0a0a, 50, 200);
      sceneRef.current = scene;

      // Camera
      const camera = new THREE.PerspectiveCamera(
        60,
        mountRef.current.clientWidth / mountRef.current.clientHeight,
        0.1,
        500
      );
      camera.position.set(40, 30, 40);
      camera.lookAt(0, -20, 0);
      cameraRef.current = camera;

      // Renderer
      const renderer = new THREE.WebGLRenderer({ 
        antialias: true,
        alpha: false
      });
      renderer.setSize(mountRef.current.clientWidth, mountRef.current.clientHeight);
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.2;
      mountRef.current.appendChild(renderer.domElement);
      rendererRef.current = renderer;

      // Lighting
      const ambientLight = new THREE.AmbientLight(0x404040, 0.6);
      scene.add(ambientLight);

      const directionalLight = new THREE.DirectionalLight(0xffffff, 1.0);
      directionalLight.position.set(30, 50, 30);
      directionalLight.castShadow = true;
      directionalLight.shadow.mapSize.width = 2048;
      directionalLight.shadow.mapSize.height = 2048;
      directionalLight.shadow.camera.near = 0.5;
      directionalLight.shadow.camera.far = 200;
      directionalLight.shadow.camera.left = -50;
      directionalLight.shadow.camera.right = 50;
      directionalLight.shadow.camera.top = 50;
      directionalLight.shadow.camera.bottom = -50;
      scene.add(directionalLight);

      // Point lights for better illumination
      const pointLight1 = new THREE.PointLight(0xffaa44, 0.8, 100);
      pointLight1.position.set(-30, 20, 30);
      scene.add(pointLight1);

      const pointLight2 = new THREE.PointLight(0x44aaff, 0.6, 100);
      pointLight2.position.set(30, 20, -30);
      scene.add(pointLight2);

      // Ground plane
      const groundGeometry = new THREE.PlaneGeometry(100, 100);
      const groundMaterial = new THREE.MeshLambertMaterial({ 
        color: 0x3a3a3a,
        transparent: true,
        opacity: 0.8
      });
      const ground = new THREE.Mesh(groundGeometry, groundMaterial);
      ground.rotation.x = -Math.PI / 2;
      ground.position.y = -50;
      ground.receiveShadow = true;
      scene.add(ground);

      // Mouse controls
      let isMouseDown = false;
      let mouseX = 0;
      let mouseY = 0;
      let cameraRadius = 50;
      let cameraTheta = Math.PI / 4;
      let cameraPhi = Math.PI / 4;

      const updateCameraPosition = () => {
        camera.position.x = cameraRadius * Math.sin(cameraPhi) * Math.cos(cameraTheta);
        camera.position.y = cameraRadius * Math.cos(cameraPhi);
        camera.position.z = cameraRadius * Math.sin(cameraPhi) * Math.sin(cameraTheta);
        camera.lookAt(0, -20, 0);
      };

      const onMouseDown = (event) => {
        isMouseDown = true;
        mouseX = event.clientX;
        mouseY = event.clientY;
      };

      const onMouseMove = (event) => {
        if (!isMouseDown) return;
        
        const deltaX = event.clientX - mouseX;
        const deltaY = event.clientY - mouseY;
        
        cameraTheta -= deltaX * 0.01;
        cameraPhi = Math.max(0.1, Math.min(Math.PI - 0.1, cameraPhi + deltaY * 0.01));
        
        updateCameraPosition();
        
        mouseX = event.clientX;
        mouseY = event.clientY;
      };

      const onMouseUp = () => {
        isMouseDown = false;
      };

      const onWheel = (event) => {
        event.preventDefault();
        cameraRadius = Math.max(20, Math.min(100, cameraRadius + event.deltaY * 0.1));
        updateCameraPosition();
      };

      renderer.domElement.addEventListener('mousedown', onMouseDown);
      renderer.domElement.addEventListener('mousemove', onMouseMove);
      renderer.domElement.addEventListener('mouseup', onMouseUp);
      renderer.domElement.addEventListener('wheel', onWheel);

      // Animation loop
      const animate = () => {
        animationIdRef.current = requestAnimationFrame(animate);
        
        // Auto-rotate when not interacting
        if (!isMouseDown) {
          cameraTheta += 0.005;
          updateCameraPosition();
        }
        
        renderer.render(scene, camera);
      };
      animate();

      setViewerReady(true);
      
      // Load sample data by default
      createGeologicalVisualization(sampleData);

    } catch (error) {
      console.error('Error initializing Three.js:', error);
    }
  }, [viewerReady]);

  // Create geological visualization
  const createGeologicalVisualization = useCallback((data) => {
    if (!sceneRef.current || !data) return;

    try {
      // Remove existing geological group
      if (geologicalGroupRef.current) {
        sceneRef.current.remove(geologicalGroupRef.current);
      }

      const geologicalGroup = new THREE.Group();
      geologicalGroupRef.current = geologicalGroup;

      data.layers.forEach((layer, index) => {
        // Create layer geometry
        const geometry = new THREE.BoxGeometry(
          25,                    // width
          layer.thickness,       // height (thickness)
          25                     // depth
        );

        // Create material based on layer properties
        const color = new THREE.Color(layer.color);
        const material = new THREE.MeshPhongMaterial({
          color: color,
          transparent: true,
          opacity: 0.8,
          shininess: layer.hardness / 200 * 100,
        });

        const mesh = new THREE.Mesh(geometry, material);
        
        // Position layer
        mesh.position.set(
          0,
          -layer.depth - layer.thickness / 2,
          0
        );
        
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        
        // Add hover effect data
        mesh.userData = {
          layerIndex: index,
          type: layer.type,
          hardness: layer.hardness,
          density: layer.density,
          depth: layer.depth
        };

        geologicalGroup.add(mesh);

        // Add layer labels
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        canvas.width = 256;
        canvas.height = 64;
        context.fillStyle = 'rgba(255, 255, 255, 0.9)';
        context.fillRect(0, 0, canvas.width, canvas.height);
        context.fillStyle = '#000000';
        context.font = '16px Arial';
        context.textAlign = 'center';
        context.fillText(layer.type, canvas.width / 2, 20);
        context.fillText(`${layer.hardness} MPa`, canvas.width / 2, 40);

        const texture = new THREE.CanvasTexture(canvas);
        const labelMaterial = new THREE.MeshBasicMaterial({
          map: texture,
          transparent: true,
          alphaTest: 0.1
        });
        const labelGeometry = new THREE.PlaneGeometry(8, 2);
        const label = new THREE.Mesh(labelGeometry, labelMaterial);
        label.position.set(15, -layer.depth - layer.thickness / 2, 0);
        label.lookAt(cameraRef.current.position);
        
        geologicalGroup.add(label);
      });

      sceneRef.current.add(geologicalGroup);

    } catch (error) {
      console.error('Error creating geological visualization:', error);
    }
  }, []);

  // Handle file upload
  const handleFileUpload = useCallback(async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setSelectedFile(file);
    setIsLoading(true);

    try {
      const data = await parseLasFile(file);
      createGeologicalVisualization(data);
    } catch (error) {
      console.error('Error processing file:', error);
      // Fallback to sample data
      createGeologicalVisualization(sampleData);
    } finally {
      setIsLoading(false);
    }
  }, [parseLasFile, createGeologicalVisualization]);

  // Start drilling simulation
  const startDrilling = useCallback(() => {
    if (!sceneRef.current || isDrilling) return;

    setIsDrilling(true);
    setProgress(0);

    // Remove existing drill group
    if (drillGroupRef.current) {
      sceneRef.current.remove(drillGroupRef.current);
    }

    const drillGroup = new THREE.Group();
    drillGroupRef.current = drillGroup;

    // Create drill bit
    const drillGeometry = new THREE.CylinderGeometry(0.5, 0.3, 2, 8);
    const drillMaterial = new THREE.MeshPhongMaterial({ color: 0x888888 });
    const drillBit = new THREE.Mesh(drillGeometry, drillMaterial);
    drillBit.position.set(0, 5, 0);
    drillGroup.add(drillBit);

    // Create drill rod
    const rodGeometry = new THREE.CylinderGeometry(0.2, 0.2, 1, 8);
    const rodMaterial = new THREE.MeshPhongMaterial({ color: 0x666666 });

    sceneRef.current.add(drillGroup);

    // Animation
    let currentDepth = 0;
    const maxDepth = 40;
    const drillSpeed = 0.5;

    const animateDrilling = () => {
      if (currentDepth < maxDepth && isDrilling) {
        currentDepth += drillSpeed;
        drillBit.position.y = 5 - currentDepth;
        
        // Add drill rod segments
        if (currentDepth > 2 && Math.floor(currentDepth) % 5 === 0) {
          const rod = new THREE.Mesh(rodGeometry, rodMaterial);
          rod.position.set(0, 5 - currentDepth + 5, 0);
          drillGroup.add(rod);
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
    
    // Create explosion effect
    const particleGeometry = new THREE.BufferGeometry();
    const particleCount = 1000;
    const positions = new Float32Array(particleCount * 3);
    const velocities = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount * 3; i += 3) {
      positions[i] = 0;
      positions[i + 1] = -20;
      positions[i + 2] = 0;
      
      velocities[i] = (Math.random() - 0.5) * 20;
      velocities[i + 1] = Math.random() * 30;
      velocities[i + 2] = (Math.random() - 0.5) * 20;
    }

    particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    particleGeometry.setAttribute('velocity', new THREE.BufferAttribute(velocities, 3));

    const particleMaterial = new THREE.PointsMaterial({
      color: 0xff6600,
      size: 0.5,
      transparent: true,
      opacity: 0.8
    });

    const particles = new THREE.Points(particleGeometry, particleMaterial);
    sceneRef.current.add(particles);

    // Animate explosion
    let time = 0;
    const animateExplosion = () => {
      if (time < 3 && isBlasting) {
        const positions = particles.geometry.attributes.position.array;
        const velocities = particles.geometry.attributes.velocity.array;

        for (let i = 0; i < positions.length; i += 3) {
          positions[i] += velocities[i] * 0.02;
          positions[i + 1] += velocities[i + 1] * 0.02;
          positions[i + 2] += velocities[i + 2] * 0.02;
          
          velocities[i + 1] -= 0.5; // gravity
        }

        particles.geometry.attributes.position.needsUpdate = true;
        particleMaterial.opacity = 0.8 - (time / 3) * 0.8;
        
        time += 0.02;
        requestAnimationFrame(animateExplosion);
      } else {
        sceneRef.current.remove(particles);
        setIsBlasting(false);
      }
    };

    animateExplosion();
  }, [isBlasting]);

  // Initialize scene on component mount
  useEffect(() => {
    const timer = setTimeout(() => {
      initThreeJS();
    }, 100);

    return () => {
      clearTimeout(timer);
      if (animationIdRef.current) {
        cancelAnimationFrame(animationIdRef.current);
      }
      if (rendererRef.current && mountRef.current) {
        mountRef.current.removeChild(rendererRef.current.domElement);
      }
    };
  }, [initThreeJS]);

  // Handle window resize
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
              className="bg-green-600 hover:bg-green-700 disabled:bg-gray-600 text-white px-6 py-2 rounded-lg transition-colors flex items-center"
            >
              🔧 {isDrilling ? 'Drilling...' : 'Start Drilling'}
            </button>

            <button
              onClick={startBlasting}
              disabled={isBlasting || isDrilling || isLoading}
              className="bg-red-600 hover:bg-red-700 disabled:bg-gray-600 text-white px-6 py-2 rounded-lg transition-colors flex items-center"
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
            className="w-full h-[600px] relative"
            style={{ minHeight: '600px', height: '600px' }}
          >
            {!viewerReady && (
              <div className="absolute inset-0 flex items-center justify-center bg-gray-900/80 backdrop-blur-sm">
                <div className="text-center">
                  <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-500 mx-auto mb-4"></div>
                  <p className="text-white text-lg">Initializing 3D Viewer...</p>
                </div>
              </div>
            )}
          </div>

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
