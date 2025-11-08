import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

/**
 * 3D Geological Terrain Renderer using Three.js
 * Renders geological data from LAS files as interactive 3D terrain
 */
export class GeologicalRenderer {
  constructor(container) {
    this.container = container;
    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.controls = null;
    this.terrain = null;
    this.drillHoles = [];
    this.blastPoints = [];
    this.animationId = null;
    
    this.init();
  }

  init() {
    // Scene setup
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x87CEEB); // Sky blue
    
    // Camera setup
    this.camera = new THREE.PerspectiveCamera(
      75,
      this.container.clientWidth / this.container.clientHeight,
      0.1,
      10000
    );
    this.camera.position.set(0, 500, 800);
    
    // Renderer setup
    this.renderer = new THREE.WebGLRenderer({ 
      antialias: true,
      alpha: true 
    });
    this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
    this.renderer.setPixelRatio(window.devicePixelRatio);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.container.appendChild(this.renderer.domElement);
    
    // Controls setup
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.05;
    this.controls.maxDistance = 2000;
    this.controls.minDistance = 50;
    
    // Lighting
    this.setupLighting();
    
    // Start render loop
    this.animate();
    
    // Handle resize
    window.addEventListener('resize', this.onWindowResize.bind(this));
  }

  setupLighting() {
    // Ambient light
    const ambientLight = new THREE.AmbientLight(0x404040, 0.6);
    this.scene.add(ambientLight);
    
    // Directional light (sun)
    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(500, 800, 300);
    directionalLight.castShadow = true;
    directionalLight.shadow.mapSize.width = 2048;
    directionalLight.shadow.mapSize.height = 2048;
    directionalLight.shadow.camera.near = 0.5;
    directionalLight.shadow.camera.far = 2000;
    directionalLight.shadow.camera.left = -1000;
    directionalLight.shadow.camera.right = 1000;
    directionalLight.shadow.camera.top = 1000;
    directionalLight.shadow.camera.bottom = -1000;
    this.scene.add(directionalLight);
    
    // Point light for dramatic effect
    const pointLight = new THREE.PointLight(0xffffff, 0.5, 1000);
    pointLight.position.set(0, 400, 0);
    this.scene.add(pointLight);
  }

  /**
   * Render geological terrain from LAS data
   */
  renderTerrain(geologicalData) {
    if (this.terrain) {
      this.scene.remove(this.terrain);
    }
    
    const { terrain, bounds } = geologicalData;
    const gridSize = Math.sqrt(terrain.length);
    
    // Create terrain geometry
    const geometry = new THREE.PlaneGeometry(
      bounds.maxX - bounds.minX,
      bounds.maxY - bounds.minY,
      gridSize - 1,
      gridSize - 1
    );
    
    // Update vertices with elevation data
    const vertices = geometry.attributes.position;
    const colors = new Float32Array(vertices.count * 3);
    
    for (let i = 0; i < terrain.length; i++) {
      const point = terrain[i];
      const vertex = vertices.getZ(i);
      vertices.setZ(i, point.y - bounds.minZ);
      
      // Set vertex colors based on lithology
      const color = new THREE.Color(point.color);
      colors[i * 3] = color.r;
      colors[i * 3 + 1] = color.g;
      colors[i * 3 + 2] = color.b;
    }
    
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geometry.computeVertexNormals();
    
    // Create material
    const material = new THREE.MeshLambertMaterial({
      vertexColors: true,
      wireframe: false,
      side: THREE.DoubleSide
    });
    
    // Create terrain mesh
    this.terrain = new THREE.Mesh(geometry, material);
    this.terrain.rotation.x = -Math.PI / 2;
    this.terrain.receiveShadow = true;
    this.terrain.castShadow = true;
    
    this.scene.add(this.terrain);
    
    // Add coordinate system
    this.addCoordinateSystem();
    
    // Add geological layers visualization
    this.addGeologicalLayers(geologicalData);
    
    return this.terrain;
  }

  addCoordinateSystem() {
    // X axis (red)
    const xGeometry = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(100, 0, 0)
    ]);
    const xMaterial = new THREE.LineBasicMaterial({ color: 0xff0000 });
    const xAxis = new THREE.Line(xGeometry, xMaterial);
    this.scene.add(xAxis);
    
    // Y axis (green)
    const yGeometry = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0, 100, 0)
    ]);
    const yMaterial = new THREE.LineBasicMaterial({ color: 0x00ff00 });
    const yAxis = new THREE.Line(yGeometry, yMaterial);
    this.scene.add(yAxis);
    
    // Z axis (blue)
    const zGeometry = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0, 0, 100)
    ]);
    const zMaterial = new THREE.LineBasicMaterial({ color: 0x0000ff });
    const zAxis = new THREE.Line(zGeometry, zMaterial);
    this.scene.add(zAxis);
  }

  addGeologicalLayers(geologicalData) {
    const { wellData, lithologyTypes } = geologicalData;
    
    // Group data by lithology for layer visualization
    const layers = {};
    wellData.forEach(point => {
      if (!layers[point.lithology]) {
        layers[point.lithology] = [];
      }
      layers[point.lithology].push(point);
    });
    
    // Create layer indicators
    Object.keys(layers).forEach((lithType, index) => {
      const points = layers[lithType];
      const color = lithologyTypes[lithType]?.color || '#999999';
      
      points.forEach(point => {
        const geometry = new THREE.SphereGeometry(2, 8, 6);
        const material = new THREE.MeshPhongMaterial({ 
          color: new THREE.Color(color),
          transparent: true,
          opacity: 0.8
        });
        const sphere = new THREE.Mesh(geometry, material);
        sphere.position.set(
          point.xPos - 500000, // Normalize coordinates
          point.altitude - 1100, // Normalize elevation
          point.yPos - 4000000 // Normalize coordinates
        );
        sphere.userData = {
          type: 'geological_point',
          lithology: lithType,
          properties: point
        };
        this.scene.add(sphere);
      });
    });
  }

  /**
   * Add drill hole at specified coordinates
   */
  addDrillHole(x, z, depth = 100) {
    const drillHole = new THREE.Group();
    
    // Drill hole cylinder
    const geometry = new THREE.CylinderGeometry(1, 1, depth, 8);
    const material = new THREE.MeshPhongMaterial({ 
      color: 0x444444,
      transparent: true,
      opacity: 0.8
    });
    const cylinder = new THREE.Mesh(geometry, material);
    cylinder.position.y = -depth / 2;
    drillHole.add(cylinder);
    
    // Drill hole marker at surface
    const markerGeometry = new THREE.ConeGeometry(3, 6, 8);
    const markerMaterial = new THREE.MeshPhongMaterial({ color: 0xff4444 });
    const marker = new THREE.Mesh(markerGeometry, markerMaterial);
    marker.position.y = 3;
    drillHole.add(marker);
    
    drillHole.position.set(x, 0, z);
    drillHole.userData = {
      type: 'drill_hole',
      depth: depth,
      position: { x, z }
    };
    
    this.scene.add(drillHole);
    this.drillHoles.push(drillHole);
    
    return drillHole;
  }

  /**
   * Add blast point with explosive configuration
   */
  addBlastPoint(x, z, explosiveType = 'ANFO', charge = 25) {
    const blastPoint = new THREE.Group();
    
    // Explosive charge visualization
    const chargeGeometry = new THREE.SphereGeometry(2 + charge * 0.1, 12, 8);
    const chargeMaterial = new THREE.MeshPhongMaterial({ 
      color: 0xffaa00,
      emissive: 0x331100,
      transparent: true,
      opacity: 0.9
    });
    const chargeMesh = new THREE.Mesh(chargeGeometry, chargeMaterial);
    blastPoint.add(chargeMesh);
    
    // Blast marker
    const markerGeometry = new THREE.CylinderGeometry(1, 1, 4, 6);
    const markerMaterial = new THREE.MeshPhongMaterial({ color: 0xff0000 });
    const marker = new THREE.Mesh(markerGeometry, markerMaterial);
    marker.position.y = 2;
    blastPoint.add(marker);
    
    blastPoint.position.set(x, 0, z);
    blastPoint.userData = {
      type: 'blast_point',
      explosiveType: explosiveType,
      charge: charge,
      position: { x, z },
      fired: false
    };
    
    this.scene.add(blastPoint);
    this.blastPoints.push(blastPoint);
    
    return blastPoint;
  }

  /**
   * Simulate blast effect
   */
  simulateBlast(blastPoint, callback) {
    if (!blastPoint || blastPoint.userData.fired) return;
    
    blastPoint.userData.fired = true;
    const position = blastPoint.position;
    const charge = blastPoint.userData.charge;
    
    // Create explosion effect
    this.createExplosionEffect(position, charge);
    
    // Remove blast point after explosion
    setTimeout(() => {
      this.scene.remove(blastPoint);
      const index = this.blastPoints.indexOf(blastPoint);
      if (index > -1) {
        this.blastPoints.splice(index, 1);
      }
      if (callback) callback();
    }, 2000);
  }

  createExplosionEffect(position, charge) {
    // Particle system for explosion
    const particleCount = 100 * (charge / 25);
    const particles = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const velocities = new Float32Array(particleCount * 3);
    
    for (let i = 0; i < particleCount; i++) {
      const i3 = i * 3;
      
      // Initial positions
      positions[i3] = position.x + (Math.random() - 0.5) * 10;
      positions[i3 + 1] = position.y + Math.random() * 5;
      positions[i3 + 2] = position.z + (Math.random() - 0.5) * 10;
      
      // Velocities
      velocities[i3] = (Math.random() - 0.5) * 50;
      velocities[i3 + 1] = Math.random() * 30 + 10;
      velocities[i3 + 2] = (Math.random() - 0.5) * 50;
    }
    
    particles.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    particles.setAttribute('velocity', new THREE.BufferAttribute(velocities, 3));
    
    const particleMaterial = new THREE.PointsMaterial({
      color: 0xff4400,
      size: 2,
      transparent: true,
      opacity: 0.8
    });
    
    const particleSystem = new THREE.Points(particles, particleMaterial);
    this.scene.add(particleSystem);
    
    // Animate particles
    let time = 0;
    const animateExplosion = () => {
      time += 0.016; // ~60fps
      
      const positions = particleSystem.geometry.attributes.position.array;
      const velocities = particleSystem.geometry.attributes.velocity.array;
      
      for (let i = 0; i < particleCount; i++) {
        const i3 = i * 3;
        
        positions[i3] += velocities[i3] * 0.016;
        positions[i3 + 1] += velocities[i3 + 1] * 0.016;
        positions[i3 + 2] += velocities[i3 + 2] * 0.016;
        
        // Apply gravity
        velocities[i3 + 1] -= 9.8 * 0.016;
      }
      
      particleSystem.geometry.attributes.position.needsUpdate = true;
      particleMaterial.opacity = Math.max(0, 1 - time / 2);
      
      if (time < 2) {
        requestAnimationFrame(animateExplosion);
      } else {
        this.scene.remove(particleSystem);
      }
    };
    
    animateExplosion();
  }

  /**
   * Get object at screen coordinates (for mouse interaction)
   */
  getObjectAtPoint(x, y) {
    const mouse = new THREE.Vector2();
    mouse.x = (x / this.container.clientWidth) * 2 - 1;
    mouse.y = -(y / this.container.clientHeight) * 2 + 1;
    
    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(mouse, this.camera);
    
    const intersects = raycaster.intersectObjects(this.scene.children, true);
    return intersects.length > 0 ? intersects[0] : null;
  }

  /**
   * Animation loop
   */
  animate() {
    this.animationId = requestAnimationFrame(this.animate.bind(this));
    
    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  }

  /**
   * Handle window resize
   */
  onWindowResize() {
    this.camera.aspect = this.container.clientWidth / this.container.clientHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
  }

  /**
   * Clean up resources
   */
  dispose() {
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
    }
    
    window.removeEventListener('resize', this.onWindowResize.bind(this));
    
    if (this.renderer) {
      this.renderer.dispose();
    }
    
    if (this.container && this.renderer) {
      this.container.removeChild(this.renderer.domElement);
    }
  }

  /**
   * Export scene data
   */
  exportSceneData() {
    return {
      drillHoles: this.drillHoles.map(hole => hole.userData),
      blastPoints: this.blastPoints.map(point => point.userData),
      cameraPosition: this.camera.position.toArray(),
      cameraRotation: this.camera.rotation.toArray()
    };
  }
}

export default GeologicalRenderer;