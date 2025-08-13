import React, { useRef, useEffect, useState } from 'react';
import * as THREE from 'three';

const CollegeCampus3D = () => {
  const mountRef = useRef(null);
  const sceneRef = useRef(null);
  const rendererRef = useRef(null);
  const cameraRef = useRef(null);
  const animationRef = useRef(null);
  
  const [isLoading, setIsLoading] = useState(true);
  const [showWireframe, setShowWireframe] = useState(false);
  const [timeOfDay, setTimeOfDay] = useState('day');
  const [lodLevel, setLodLevel] = useState(1);
  const [segmentCount, setSegmentCount] = useState(0);
  
  // Mouse controls state
  const mouseRef = useRef({ x: 0, y: 0, isDown: false, button: -1 });
  const cameraStateRef = useRef({
    position: { x: 80, y: 50, z: 80 },
    rotation: { x: -0.3, y: 0.8 },
    zoom: 1,
    target: { x: 0, y: 0, z: 0 }
  });

  // LOD system - buildings with multiple detail levels
  const buildingsRef = useRef([]);

  useEffect(() => {
    if (!mountRef.current) return;

    // Scene setup
    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0xcccccc, 50, 300);
    sceneRef.current = scene;

    // Camera setup
    const camera = new THREE.PerspectiveCamera(
      75,
      mountRef.current.clientWidth / mountRef.current.clientHeight,
      0.1,
      1000
    );
    camera.position.set(80, 50, 80);
    cameraRef.current = camera;

    // Renderer setup
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(mountRef.current.clientWidth, mountRef.current.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setClearColor(0x87CEEB, 1);
    rendererRef.current = renderer;

    // Make canvas focusable and set focus
    renderer.domElement.style.outline = 'none';
    renderer.domElement.style.cursor = 'grab';
    renderer.domElement.tabIndex = 0;
    mountRef.current.appendChild(renderer.domElement);
    
    // Focus the canvas to ensure it receives events
    setTimeout(() => {
      renderer.domElement.focus();
    }, 100);

    // Advanced lighting setup
    const setupLighting = () => {
      // Ambient light
      const ambientLight = new THREE.AmbientLight(0x404040, 0.3);
      scene.add(ambientLight);

      // Main sun light
      const directionalLight = new THREE.DirectionalLight(0xffffff, 1.2);
      directionalLight.position.set(100, 100, 100);
      directionalLight.castShadow = true;
      directionalLight.shadow.mapSize.width = 4096;
      directionalLight.shadow.mapSize.height = 4096;
      directionalLight.shadow.camera.near = 0.5;
      directionalLight.shadow.camera.far = 400;
      directionalLight.shadow.camera.left = -100;
      directionalLight.shadow.camera.right = 100;
      directionalLight.shadow.camera.top = 100;
      directionalLight.shadow.camera.bottom = -100;
      scene.add(directionalLight);

      // Additional directional fills
      const fillLight1 = new THREE.DirectionalLight(0xffffff, 0.4);
      fillLight1.position.set(-50, 30, 50);
      scene.add(fillLight1);

      const fillLight2 = new THREE.DirectionalLight(0xffffff, 0.3);
      fillLight2.position.set(50, 30, -50);
      scene.add(fillLight2);
    };

    // Advanced materials with different properties
    const materials = {
      brick: new THREE.MeshLambertMaterial({ color: 0x8B4513 }),
      darkBrick: new THREE.MeshLambertMaterial({ color: 0x654321 }),
      concrete: new THREE.MeshLambertMaterial({ color: 0x808080 }),
      lightConcrete: new THREE.MeshLambertMaterial({ color: 0x909090 }),
      glass: new THREE.MeshPhongMaterial({ 
        color: 0x87CEEB, 
        transparent: true, 
        opacity: 0.4,
        reflectivity: 0.9
      }),
      roof: new THREE.MeshLambertMaterial({ color: 0x654321 }),
      metalRoof: new THREE.MeshPhongMaterial({ color: 0x708090, shininess: 100 }),
      grass: new THREE.MeshLambertMaterial({ color: 0x228B22 }),
      darkGrass: new THREE.MeshLambertMaterial({ color: 0x006400 }),
      metal: new THREE.MeshPhongMaterial({ color: 0xC0C0C0, shininess: 100 }),
      door: new THREE.MeshLambertMaterial({ color: 0x8B4513 }),
      window: new THREE.MeshPhongMaterial({ 
        color: 0x4682B4, 
        transparent: true, 
        opacity: 0.7 
      }),
      marble: new THREE.MeshPhongMaterial({ color: 0xF5F5DC, shininess: 80 }),
      stone: new THREE.MeshLambertMaterial({ color: 0x696969 })
    };

    // Advanced building creation with multiple LOD levels
    const createAdvancedBuilding = (width, height, depth, x, z, config = {}) => {
      const buildingGroup = new THREE.Group();
      buildingGroup.position.set(x, 0, z);
      
      // LOD system - different detail levels
      const lod1Group = new THREE.Group(); // Low detail - few large segments
      const lod2Group = new THREE.Group(); // Medium detail - moderate segments
      const lod3Group = new THREE.Group(); // High detail - many small segments
      const lod4Group = new THREE.Group(); // Ultra detail - individual bricks/details

      // LOD 1 - Basic structure (viewed from far)
      const createLOD1 = () => {
        const segmentSize = 4;
        const segmentsX = Math.ceil(width / segmentSize);
        const segmentsZ = Math.ceil(depth / segmentSize);
        
        for (let i = 0; i < segmentsX; i++) {
          for (let j = 0; j < segmentsZ; j++) {
            const segment = new THREE.BoxGeometry(segmentSize, height, segmentSize);
            const material = config.materialType === 'modern' ? materials.concrete : materials.brick;
            const segmentMesh = new THREE.Mesh(segment, material);
            segmentMesh.position.set(
              (i - segmentsX/2 + 0.5) * segmentSize,
              height/2,
              (j - segmentsZ/2 + 0.5) * segmentSize
            );
            segmentMesh.castShadow = true;
            segmentMesh.receiveShadow = true;
            lod1Group.add(segmentMesh);
          }
        }
      };

      // LOD 2 - Medium detail (moderate distance)
      const createLOD2 = () => {
        const segmentSize = 2;
        const segmentsX = Math.ceil(width / segmentSize);
        const segmentsZ = Math.ceil(depth / segmentSize);
        
        for (let i = 0; i < segmentsX; i++) {
          for (let j = 0; j < segmentsZ; j++) {
            const segment = new THREE.BoxGeometry(segmentSize, height, segmentSize);
            let material = (i + j) % 2 === 0 ? materials.brick : materials.darkBrick;
            if (config.materialType === 'modern') {
              material = (i + j) % 2 === 0 ? materials.concrete : materials.lightConcrete;
            }
            const segmentMesh = new THREE.Mesh(segment, material);
            segmentMesh.position.set(
              (i - segmentsX/2 + 0.5) * segmentSize,
              height/2,
              (j - segmentsZ/2 + 0.5) * segmentSize
            );
            segmentMesh.castShadow = true;
            segmentMesh.receiveShadow = true;
            lod2Group.add(segmentMesh);
          }
        }

        // Add basic windows
        const windowRows = Math.floor(height / 6);
        const windowCols = Math.floor(width / 4);
        
        for (let row = 1; row <= windowRows; row++) {
          for (let col = 0; col < windowCols; col++) {
            const windowGeometry = new THREE.BoxGeometry(2, 3, 0.1);
            const windowMesh = new THREE.Mesh(windowGeometry, materials.window);
            windowMesh.position.set(
              (col - windowCols/2 + 0.5) * 4,
              row * 6 - 1,
              depth/2 + 0.05
            );
            lod2Group.add(windowMesh);
          }
        }
      };

      // LOD 3 - High detail (close distance)
      const createLOD3 = () => {
        const segmentSize = 1;
        const segmentsX = Math.ceil(width / segmentSize);
        const segmentsZ = Math.ceil(depth / segmentSize);
        
        for (let i = 0; i < segmentsX; i++) {
          for (let j = 0; j < segmentsZ; j++) {
            const segment = new THREE.BoxGeometry(segmentSize, height, segmentSize);
            // Create varied materials for realism
            let material = materials.brick;
            if (config.materialType === 'modern') material = materials.concrete;
            if ((i + j) % 3 === 0) material = config.materialType === 'modern' ? materials.lightConcrete : materials.darkBrick;
            if ((i + j) % 7 === 0) material = materials.stone;
            
            const segmentMesh = new THREE.Mesh(segment, material);
            segmentMesh.position.set(
              (i - segmentsX/2 + 0.5) * segmentSize,
              height/2,
              (j - segmentsZ/2 + 0.5) * segmentSize
            );
            segmentMesh.castShadow = true;
            segmentMesh.receiveShadow = true;
            lod3Group.add(segmentMesh);
          }
        }

        // Detailed windows with frames
        const windowRows = Math.floor(height / 4);
        const windowCols = Math.floor(width / 3);
        
        for (let row = 1; row <= windowRows; row++) {
          for (let col = 0; col < windowCols; col++) {
            // Window frame
            const frameGeometry = new THREE.BoxGeometry(2.2, 3.2, 0.2);
            const frameMesh = new THREE.Mesh(frameGeometry, materials.concrete);
            frameMesh.position.set(
              (col - windowCols/2 + 0.5) * 3,
              row * 4,
              depth/2 + 0.1
            );
            lod3Group.add(frameMesh);
            
            // Window glass
            const windowGeometry = new THREE.BoxGeometry(2, 3, 0.05);
            const windowMesh = new THREE.Mesh(windowGeometry, materials.window);
            windowMesh.position.set(
              (col - windowCols/2 + 0.5) * 3,
              row * 4,
              depth/2 + 0.15
            );
            lod3Group.add(windowMesh);
          }
        }

        // Add entrance details
        if (config.hasEntrance) {
          // Main door
          const doorGeometry = new THREE.BoxGeometry(3, 4, 0.3);
          const doorMesh = new THREE.Mesh(doorGeometry, materials.door);
          doorMesh.position.set(0, 2, depth/2 + 0.15);
          lod3Group.add(doorMesh);
          
          // Door frame with columns
          const leftColumn = new THREE.BoxGeometry(0.5, 5, 0.5);
          const rightColumn = new THREE.BoxGeometry(0.5, 5, 0.5);
          const leftColumnMesh = new THREE.Mesh(leftColumn, materials.marble);
          const rightColumnMesh = new THREE.Mesh(rightColumn, materials.marble);
          leftColumnMesh.position.set(-2, 2.5, depth/2 + 0.4);
          rightColumnMesh.position.set(2, 2.5, depth/2 + 0.4);
          lod3Group.add(leftColumnMesh);
          lod3Group.add(rightColumnMesh);
        }
      };

      // LOD 4 - Ultra detail (very close)
      const createLOD4 = () => {
        const segmentSize = 0.5;
        const segmentsX = Math.ceil(width / segmentSize);
        const segmentsZ = Math.ceil(depth / segmentSize);
        
        for (let i = 0; i < segmentsX; i++) {
          for (let j = 0; j < segmentsZ; j++) {
            const segment = new THREE.BoxGeometry(segmentSize, height, segmentSize);
            // Ultra detailed material variation
            let material = materials.brick;
            if (config.materialType === 'modern') material = materials.concrete;
            if ((i + j) % 2 === 0) material = config.materialType === 'modern' ? materials.lightConcrete : materials.darkBrick;
            if ((i + j) % 5 === 0) material = materials.stone;
            if ((i + j) % 11 === 0) material = materials.marble;
            
            const segmentMesh = new THREE.Mesh(segment, material);
            segmentMesh.position.set(
              (i - segmentsX/2 + 0.5) * segmentSize,
              height/2,
              (j - segmentsZ/2 + 0.5) * segmentSize
            );
            segmentMesh.castShadow = true;
            segmentMesh.receiveShadow = true;
            lod4Group.add(segmentMesh);
          }
        }

        // Ultra detailed architectural elements
        const windowRows = Math.floor(height / 3);
        const windowCols = Math.floor(width / 2.5);
        
        for (let row = 1; row <= windowRows; row++) {
          for (let col = 0; col < windowCols; col++) {
            // Multiple window panes
            for (let paneX = 0; paneX < 2; paneX++) {
              for (let paneY = 0; paneY < 2; paneY++) {
                const paneGeometry = new THREE.BoxGeometry(0.8, 1.2, 0.02);
                const paneMesh = new THREE.Mesh(paneGeometry, materials.window);
                paneMesh.position.set(
                  (col - windowCols/2 + 0.5) * 2.5 + (paneX - 0.5) * 0.9,
                  row * 3 + (paneY - 0.5) * 1.3,
                  depth/2 + 0.15
                );
                lod4Group.add(paneMesh);
              }
            }
            
            // Window sill
            const sillGeometry = new THREE.BoxGeometry(2.2, 0.2, 0.3);
            const sillMesh = new THREE.Mesh(sillGeometry, materials.stone);
            sillMesh.position.set(
              (col - windowCols/2 + 0.5) * 2.5,
              row * 3 - 1.5,
              depth/2 + 0.2
            );
            lod4Group.add(sillMesh);
          }
        }
      };

      // Create all LOD levels
      createLOD1();
      createLOD2();
      createLOD3();
      createLOD4();

      // Initially hide all LOD groups
      lod1Group.visible = false;
      lod2Group.visible = false;
      lod3Group.visible = false;
      lod4Group.visible = false;

      buildingGroup.add(lod1Group);
      buildingGroup.add(lod2Group);
      buildingGroup.add(lod3Group);
      buildingGroup.add(lod4Group);

      // Store LOD groups for later access
      buildingGroup.userData = {
        lod1: lod1Group,
        lod2: lod2Group,
        lod3: lod3Group,
        lod4: lod4Group,
        position: { x, z },
        config
      };

      return buildingGroup;
    };

    // Create campus with varied building types
    const campus = new THREE.Group();

    // Main academic building (traditional brick)
    const mainBuilding = createAdvancedBuilding(40, 25, 20, 0, 0, { 
      hasEntrance: true, 
      materialType: 'traditional' 
    });
    buildingsRef.current.push(mainBuilding);
    campus.add(mainBuilding);

    // Library (modern concrete)
    const library = createAdvancedBuilding(35, 20, 18, -60, -30, { 
      hasEntrance: true, 
      materialType: 'modern' 
    });
    buildingsRef.current.push(library);
    campus.add(library);

    // Science building (mixed materials)
    const scienceBuilding = createAdvancedBuilding(45, 28, 15, 50, -25, { 
      hasEntrance: true, 
      materialType: 'modern' 
    });
    buildingsRef.current.push(scienceBuilding);
    campus.add(scienceBuilding);

    // Dormitories (traditional)
    const dorm1 = createAdvancedBuilding(20, 35, 12, -45, 45, { 
      hasEntrance: true, 
      materialType: 'traditional' 
    });
    const dorm2 = createAdvancedBuilding(20, 35, 12, 45, 45, { 
      hasEntrance: true, 
      materialType: 'traditional' 
    });
    buildingsRef.current.push(dorm1, dorm2);
    campus.add(dorm1);
    campus.add(dorm2);

    // Cafeteria (modern)
    const cafeteria = createAdvancedBuilding(30, 15, 25, 0, -50, { 
      hasEntrance: true, 
      materialType: 'modern' 
    });
    buildingsRef.current.push(cafeteria);
    campus.add(cafeteria);

    // Gymnasium (large modern)
    const gym = createAdvancedBuilding(35, 20, 20, -70, 10, { 
      hasEntrance: true, 
      materialType: 'modern' 
    });
    buildingsRef.current.push(gym);
    campus.add(gym);

    // Administration (prestigious traditional)
    const adminBuilding = createAdvancedBuilding(25, 18, 15, 70, 20, { 
      hasEntrance: true, 
      materialType: 'traditional' 
    });
    buildingsRef.current.push(adminBuilding);
    campus.add(adminBuilding);

    // Create segmented ground
    const createGround = () => {
      const groundGroup = new THREE.Group();
      const groundSize = 300;
      const segmentSize = 4;
      const segments = Math.ceil(groundSize / segmentSize);
      
      for (let i = 0; i < segments; i++) {
        for (let j = 0; j < segments; j++) {
          const groundGeometry = new THREE.PlaneGeometry(segmentSize, segmentSize);
          const material = (i + j) % 3 === 0 ? materials.darkGrass : materials.grass;
          const groundMesh = new THREE.Mesh(groundGeometry, material);
          groundMesh.rotation.x = -Math.PI / 2;
          groundMesh.position.set(
            (i - segments/2 + 0.5) * segmentSize,
            0,
            (j - segments/2 + 0.5) * segmentSize
          );
          groundMesh.receiveShadow = true;
          groundGroup.add(groundMesh);
        }
      }
      
      return groundGroup;
    };

    const ground = createGround();
    campus.add(ground);

    // Enhanced landscaping
    const createDetailedTree = (x, z, scale = 1) => {
      const tree = new THREE.Group();
      
      // Trunk with segments
      const trunkSegments = 6;
      for (let i = 0; i < trunkSegments; i++) {
        const trunkGeometry = new THREE.CylinderGeometry(0.4 * scale, 0.6 * scale, 1 * scale);
        const trunkMesh = new THREE.Mesh(trunkGeometry, materials.door);
        trunkMesh.position.y = i * scale + 0.5 * scale;
        trunkMesh.castShadow = true;
        tree.add(trunkMesh);
      }
      
      // Leaves with multiple spheres
      for (let i = 0; i < 3; i++) {
        const leavesGeometry = new THREE.SphereGeometry(2 * scale + Math.random() * scale);
        const leavesMesh = new THREE.Mesh(leavesGeometry, materials.grass);
        leavesMesh.position.set(
          (Math.random() - 0.5) * 2 * scale,
          5 * scale + (Math.random() - 0.5) * 2 * scale,
          (Math.random() - 0.5) * 2 * scale
        );
        leavesMesh.castShadow = true;
        tree.add(leavesMesh);
      }
      
      tree.position.set(x, 0, z);
      return tree;
    };

    // Add varied trees
    const treePositions = [
      [-80, -40, 1.2], [80, -40, 0.8], [-80, 70, 1.0], [80, 70, 1.1],
      [-30, 70, 0.9], [30, 70, 1.3], [-90, 30, 0.7], [90, 30, 1.0],
      [0, 80, 1.1], [-60, -70, 1.2], [60, -70, 0.9], [0, -80, 1.0]
    ];
    
    treePositions.forEach(([x, z, scale]) => {
      campus.add(createDetailedTree(x, z, scale));
    });

    scene.add(campus);
    setupLighting();

    // LOD update function
    const updateLOD = () => {
      const cameraPosition = cameraRef.current.position;
      let totalSegments = 0;
      
      buildingsRef.current.forEach(building => {
        if (!building.userData.lod1) return;
        
        const buildingPosition = building.userData.position || { x: 0, z: 0 };
        const distance = Math.sqrt(
          Math.pow(cameraPosition.x - buildingPosition.x, 2) +
          Math.pow(cameraPosition.z - buildingPosition.z, 2)
        );

        // Hide all LOD levels first
        building.userData.lod1.visible = false;
        building.userData.lod2.visible = false;
        building.userData.lod3.visible = false;
        building.userData.lod4.visible = false;

        // Show appropriate LOD level based on distance
        if (distance > 120) {
          building.userData.lod1.visible = true;
          totalSegments += building.userData.lod1.children.length;
        } else if (distance > 60) {
          building.userData.lod2.visible = true;
          totalSegments += building.userData.lod2.children.length;
        } else if (distance > 25) {
          building.userData.lod3.visible = true;
          totalSegments += building.userData.lod3.children.length;
        } else {
          building.userData.lod4.visible = true;
          totalSegments += building.userData.lod4.children.length;
        }
      });

      // Update LOD level indicator
      const avgDistance = buildingsRef.current.reduce((sum, building) => {
        const buildingPosition = building.userData.position || { x: 0, z: 0 };
        return sum + Math.sqrt(
          Math.pow(cameraPosition.x - buildingPosition.x, 2) +
          Math.pow(cameraPosition.z - buildingPosition.z, 2)
        );
      }, 0) / buildingsRef.current.length;

      let currentLOD = 1;
      if (avgDistance <= 25) currentLOD = 4;
      else if (avgDistance <= 60) currentLOD = 3;
      else if (avgDistance <= 120) currentLOD = 2;

      setLodLevel(currentLOD);
      setSegmentCount(totalSegments);
    };

    // Mouse controls
    const handleMouseDown = (event) => {
      console.log('Mouse down detected:', event.button);
      mouseRef.current.isDown = true;
      mouseRef.current.button = event.button;
      mouseRef.current.x = event.clientX;
      mouseRef.current.y = event.clientY;
      
      // Change cursor based on button
      if (event.button === 0) {
        renderer.domElement.style.cursor = 'grabbing';
      } else if (event.button === 2) {
        renderer.domElement.style.cursor = 'move';
      }
    };

    const handleMouseUp = () => {
      mouseRef.current.isDown = false;
      mouseRef.current.button = -1;
      // Reset cursor
      renderer.domElement.style.cursor = 'grab';
    };

    const handleMouseMove = (event) => {
      if (!mouseRef.current.isDown) return;

      console.log('Mouse moving with button:', mouseRef.current.button);
      const deltaX = event.clientX - mouseRef.current.x;
      const deltaY = event.clientY - mouseRef.current.y;

      if (mouseRef.current.button === 0) { // Left mouse - orbit rotation
        cameraStateRef.current.rotation.y -= deltaX * 0.01;
        cameraStateRef.current.rotation.x -= deltaY * 0.01;
        // Limit vertical rotation
        cameraStateRef.current.rotation.x = Math.max(-Math.PI/2 + 0.1, Math.min(Math.PI/2 - 0.1, cameraStateRef.current.rotation.x));
      } else if (mouseRef.current.button === 2) { // Right mouse - pan target
        const factor = 0.3;
        cameraStateRef.current.target.x += deltaX * factor;
        cameraStateRef.current.target.z += deltaY * factor;
      }

      mouseRef.current.x = event.clientX;
      mouseRef.current.y = event.clientY;
    };

    const handleWheel = (event) => {
      const factor = event.deltaY > 0 ? 1.1 : 0.9;
      const distance = Math.sqrt(
        cameraStateRef.current.position.x ** 2 + 
        cameraStateRef.current.position.z ** 2
      );
      
      if (distance * factor > 5 && distance * factor < 300) {
        cameraStateRef.current.position.x *= factor;
        cameraStateRef.current.position.z *= factor;
        cameraStateRef.current.position.y *= factor;
      }
    };

    // Add event listeners
    console.log('Adding event listeners to canvas:', renderer.domElement);
    renderer.domElement.addEventListener('mousedown', handleMouseDown);
    renderer.domElement.addEventListener('mouseup', handleMouseUp);
    renderer.domElement.addEventListener('mousemove', handleMouseMove);
    renderer.domElement.addEventListener('wheel', handleWheel);
    renderer.domElement.addEventListener('contextmenu', (e) => e.preventDefault());

    // Animation loop
    const animate = () => {
      animationRef.current = requestAnimationFrame(animate);

      // Update camera position with improved orbit controls
      const { rotation, zoom, target } = cameraStateRef.current;
      
      // Calculate orbit position around target
      const radius = 120 * zoom; // Base distance from target
      const theta = rotation.y;
      const phi = rotation.x;
      
      camera.position.x = target.x + radius * Math.sin(theta) * Math.cos(phi);
      camera.position.y = Math.max(5, target.y + radius * Math.sin(phi) + 20);
      camera.position.z = target.z + radius * Math.cos(theta) * Math.cos(phi);
      
      // Look at the target point
      camera.lookAt(target.x, target.y, target.z);

      // Update LOD system
      updateLOD();

      renderer.render(scene, camera);
    };

    animate();
    setIsLoading(false);

    // Handle resize
    const handleResize = () => {
      if (!mountRef.current) return;
      
      camera.aspect = mountRef.current.clientWidth / mountRef.current.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(mountRef.current.clientWidth, mountRef.current.clientHeight);
    };

    window.addEventListener('resize', handleResize);

    // Cleanup
    return () => {
      window.removeEventListener('resize', handleResize);
      
      // Remove mouse event listeners
      if (renderer.domElement) {
        renderer.domElement.removeEventListener('mousedown', handleMouseDown);
        renderer.domElement.removeEventListener('mouseup', handleMouseUp);
        renderer.domElement.removeEventListener('mousemove', handleMouseMove);
        renderer.domElement.removeEventListener('wheel', handleWheel);
        renderer.domElement.removeEventListener('contextmenu', (e) => e.preventDefault());
      }
      
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      if (mountRef.current && renderer.domElement) {
        mountRef.current.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, []);

  // Toggle wireframe
  const toggleWireframe = () => {
    if (!sceneRef.current) return;
    
    sceneRef.current.traverse((child) => {
      if (child.isMesh && child.material) {
        child.material.wireframe = !showWireframe;
      }
    });
    setShowWireframe(!showWireframe);
  };

  // Change time of day
  const changeTimeOfDay = (time) => {
    if (!sceneRef.current || !rendererRef.current) return;
    
    setTimeOfDay(time);
    
    switch (time) {
      case 'dawn':
        rendererRef.current.setClearColor(0xFFB6C1, 1);
        break;
      case 'day':
        rendererRef.current.setClearColor(0x87CEEB, 1);
        break;
      case 'dusk':
        rendererRef.current.setClearColor(0xFF6347, 1);
        break;
      case 'night':
        rendererRef.current.setClearColor(0x191970, 1);
        break;
    }
  };

  // Reset camera
  const resetCamera = () => {
    cameraStateRef.current = {
      position: { x: 80, y: 50, z: 80 },
      rotation: { x: -0.3, y: 0.8 },
      zoom: 1
    };
  };

  const getLODColor = () => {
    switch(lodLevel) {
      case 1: return 'text-red-400';
      case 2: return 'text-yellow-400';
      case 3: return 'text-green-400';
      case 4: return 'text-blue-400';
      default: return 'text-white';
    }
  };

  return (
    <div className="w-full h-screen bg-gray-900 relative overflow-hidden">
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-900 z-50">
          <div className="text-white text-xl">Building Advanced 3D Campus...</div>
        </div>
      )}
      
      {/* Advanced Control Panel */}
      <div className="absolute top-4 left-4 bg-black bg-opacity-80 text-white p-4 rounded-lg z-10 space-y-3 min-w-64">
        <h3 className="text-lg font-bold text-blue-400">🏫 Advanced Campus Controls</h3>
        
        {/* LOD Information */}
        <div className="bg-gray-800 p-3 rounded space-y-2">
          <h4 className="text-sm font-semibold text-yellow-400">Level of Detail (LOD)</h4>
          <div className="flex justify-between items-center">
            <span className="text-xs">Current LOD:</span>
            <span className={`text-sm font-bold ${getLODColor()}`}>
              Level {lodLevel} {lodLevel === 4 && '(Ultra Detail)'}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-xs">Active Segments:</span>
            <span className="text-sm font-mono text-green-400">{segmentCount.toLocaleString()}</span>
          </div>
          <div className="text-xs text-gray-400">
            Zoom closer to see more detail levels
          </div>
        </div>
        
        <div className="space-y-2">
          <button
            onClick={toggleWireframe}
            className="w-full px-3 py-2 bg-blue-600 hover:bg-blue-700 rounded text-sm transition-colors"
          >
            {showWireframe ? '🏗️ Solid View' : '📐 Wireframe View'}
          </button>
          
          <button
            onClick={resetCamera}
            className="w-full px-3 py-2 bg-green-600 hover:bg-green-700 rounded text-sm transition-colors"
          >
            🎯 Reset Camera
          </button>
        </div>
        
        <div className="space-y-2">
          <label className="text-sm font-medium text-yellow-400">🌅 Time of Day:</label>
          <select
            value={timeOfDay}
            onChange={(e) => changeTimeOfDay(e.target.value)}
            className="w-full px-2 py-1 bg-gray-800 text-white rounded text-sm border border-gray-600"
          >
            <option value="dawn">🌄 Dawn</option>
            <option value="day">☀️ Day</option>
            <option value="dusk">🌆 Dusk</option>
            <option value="night">🌙 Night</option>
          </select>
        </div>
      </div>

      {/* LOD Explanation Panel */}
      <div className="absolute top-4 right-4 bg-black bg-opacity-80 text-white p-4 rounded-lg z-10 max-w-sm">
        <h3 className="text-lg font-bold mb-2 text-purple-400">🔬 Advanced LOD System</h3>
        <div className="text-sm space-y-2">
          <div className="flex items-center space-x-2">
            <span className="text-red-400 font-bold">LOD 1:</span>
            <span>Far view - Large segments (4x4)</span>
          </div>
          <div className="flex items-center space-x-2">
            <span className="text-yellow-400 font-bold">LOD 2:</span>
            <span>Medium - 2x2 segments + windows</span>
          </div>
          <div className="flex items-center space-x-2">
            <span className="text-green-400 font-bold">LOD 3:</span>
            <span>Close - 1x1 segments + details</span>
          </div>
          <div className="flex items-center space-x-2">
            <span className="text-blue-400 font-bold">LOD 4:</span>
            <span>Ultra - 0.5x0.5 micro-segments</span>
          </div>
        </div>
      </div>

      {/* Enhanced Instructions */}
      <div className="absolute bottom-4 left-4 bg-black bg-opacity-80 text-white p-4 rounded-lg z-10 max-w-xs">
        <h3 className="text-lg font-bold mb-2 text-cyan-400">🎮 Advanced Controls</h3>
        <div className="text-sm space-y-1">
          <p><strong className="text-yellow-400">Left Click + Drag:</strong> Orbit camera</p>
          <p><strong className="text-green-400">Right Click + Drag:</strong> Pan view</p>
          <p><strong className="text-blue-400">Mouse Wheel:</strong> Zoom (triggers LOD)</p>
          <p><strong className="text-purple-400">Zoom Close:</strong> Ultra-detailed segments</p>
        </div>
      </div>

      {/* Building Information */}
      <div className="absolute bottom-4 right-4 bg-black bg-opacity-80 text-white p-4 rounded-lg z-10">
        <h3 className="text-lg font-bold mb-2 text-orange-400">🏛️ Campus Buildings</h3>
        <div className="text-sm space-y-1">
          <p>🏢 <span className="text-blue-300">Main Academic</span> - Traditional Brick</p>
          <p>📚 <span className="text-green-300">Library</span> - Modern Concrete</p>
          <p>🔬 <span className="text-purple-300">Science Building</span> - Mixed Materials</p>
          <p>🏠 <span className="text-yellow-300">Dormitories</span> - Traditional Style</p>
          <p>🍽️ <span className="text-red-300">Cafeteria</span> - Modern Design</p>
          <p>🏃 <span className="text-cyan-300">Gymnasium</span> - Large Modern</p>
          <p>🏛️ <span className="text-pink-300">Administration</span> - Prestigious</p>
        </div>
        <div className="mt-3 text-xs text-gray-400">
          Each building constructed from thousands of individual segments
        </div>
      </div>

      <div ref={mountRef} className="w-full h-full" />
    </div>
  );
};

export default CollegeCampus3D;