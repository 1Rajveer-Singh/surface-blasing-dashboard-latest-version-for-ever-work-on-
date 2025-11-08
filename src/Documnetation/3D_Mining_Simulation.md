# 3D Mining Simulation System Documentation

## Overview
The 3D Mining Simulation System is a comprehensive web-based application that provides interactive geological modeling, drilling simulation, and blast planning capabilities using .las geological data and Three.js 3D rendering.

## Features

### 1. Geological Data Processing
- **LAS File Parser**: Comprehensive parser for Log ASCII Standard (.las) files
- **3D Terrain Rendering**: Converts geological data into interactive 3D terrain
- **Lithology Visualization**: Color-coded rock type representation
- **Real-time Data Analysis**: Live geological statistics and distributions

### 2. Interactive 3D Environment
- **Three.js Rendering**: Advanced 3D graphics with WebGL acceleration
- **OrbitControls**: Mouse-controlled camera navigation (rotate, zoom, pan)
- **Realistic Lighting**: Ambient, directional, and point lighting systems
- **Shadow Mapping**: Dynamic shadow casting for depth perception

### 3. Drilling Simulation
- **Interactive Drill Placement**: Click-to-place drill holes on terrain
- **Depth Visualization**: Configurable drill hole depths
- **Real-time Updates**: Live drill hole counter and management
- **3D Drill Markers**: Visual representation of drilling operations

### 4. Blast Planning System
- **Multiple Explosive Types**: 
  - ANFO (Ammonium Nitrate/Fuel Oil)
  - PETN (Pentaerythritol tetranitrate)
  - TNT (Trinitrotoluene)
  - Composition B
  - Emulsion Explosives
- **Configurable Charges**: Adjustable explosive amounts (10-100kg)
- **Blast Timing**: Precise delay sequencing for controlled detonations
- **Visual Blast Points**: 3D markers showing explosive placement

### 5. Physics-Based Blast Simulation
- **Particle Systems**: Realistic explosion effects with debris
- **Kinematic Physics**: Gravitational effects on blast particles
- **Sequential Detonation**: Time-delayed blast execution
- **Visual Effects**: Dynamic lighting and particle animations

## Technical Architecture

### File Structure
```
src/
├── components/
│   └── 3D/
│       ├── MiningSimulation.jsx      # Main component
│       ├── MiningSimulation.css      # Styling
│       └── GeologicalRenderer.js     # Three.js renderer
├── utils/
│   └── LASParser.js                  # LAS file parser
└── public/
    └── demo-geological-data.las      # Sample geological data
```

### Core Components

#### LASParser.js
```javascript
class LASParser {
  // Parses LAS file format
  // Converts geological data to 3D coordinates
  // Provides lithology color mapping
  // Calculates terrain bounds and properties
}
```

#### GeologicalRenderer.js
```javascript
class GeologicalRenderer {
  // Three.js scene management
  // 3D terrain generation from LAS data
  // Interactive drill hole placement
  // Blast point visualization
  // Physics-based explosion simulation
}
```

#### MiningSimulation.jsx
```javascript
const MiningSimulation = () => {
  // React component wrapper
  // User interface controls
  // State management for drilling/blasting
  // Event handling for user interactions
}
```

## Usage Instructions

### 1. Navigation
- Access the simulation via: **Advanced Features → 3D Mining Simulation**
- Use the sidebar navigation in the main application

### 2. Viewing Mode
- **Mouse Controls**:
  - Left click + drag: Rotate view
  - Right click + drag: Pan view
  - Scroll wheel: Zoom in/out
- **Terrain Features**:
  - Color-coded lithology visualization
  - Geological data points
  - Coordinate system indicators

### 3. Drilling Mode
- Click the **"🔧 Drill"** button to enter drilling mode
- Click anywhere on the terrain to place drill holes
- Each drill hole shows:
  - Red cone marker at surface
  - Cylindrical hole visualization
  - Configurable depth settings

### 4. Blast Planning Mode
- Click the **"💥 Blast"** button to enter blast mode
- Configure explosive settings:
  - **Explosive Type**: Select from available explosives
  - **Charge Amount**: Adjust using slider (10-100kg)
  - **Delay Time**: Set detonation delay (0-10 seconds)
- Click on terrain to place explosive charges

### 5. Blast Execution
- Click **"💥 Execute Blast"** to start simulation
- Blasts execute in sequence based on delay times
- Watch realistic particle effects and physics simulation

### 6. Management Controls
- **Clear Drill Holes**: Remove all drill holes
- **Clear Blast Points**: Remove all explosive charges
- **Reset All**: Clear everything and return to view mode

## Data Format Specifications

### LAS File Structure
```
~VERSION INFORMATION
VERS. 2.0: CWLS LOG ASCII STANDARD - VERSION 2.0

~WELL INFORMATION BLOCK
STRT .M    100.0000: START DEPTH
STOP .M    500.0000: STOP DEPTH
STEP .M    0.5000  : STEP INCREMENT

~CURVE INFORMATION BLOCK
DEPT .M           : DEPTH
LITH .    UNITLESS: LITHOLOGY CODE
DENS .KG/M3       : BULK DENSITY
PORO .FRAC        : POROSITY
COMP .MPA         : COMPRESSIVE STRENGTH

~ASCII LOG DATA
DEPT  LITH  DENS   PORO  COMP  HARD  FRAC  QUAL  ALTI  XPOS     YPOS
100.0  1    2650.0  0.05  150.0  8    2.5   85   1200  500000   4000000
```

### Lithology Codes
- **1**: Granite (Red #FF6B6B) - High strength, low porosity
- **2**: Limestone (Cyan #4ECDC4) - Medium strength, medium porosity
- **3**: Sandstone (Blue #45B7D1) - Medium strength, high porosity
- **4**: Shale (Green #96CEB4) - Low strength, high porosity
- **5**: Coal (Dark #2C3E50) - Very low strength, very high porosity

## Explosive Properties

### ANFO (Default)
- **Density**: 0.8 kg/L
- **Velocity**: 4,200 m/s
- **Pressure**: 5.2 GPa
- **Color**: Orange (#FF6B35)

### PETN (High Performance)
- **Density**: 1.77 kg/L
- **Velocity**: 8,350 m/s
- **Pressure**: 33.5 GPa
- **Color**: Red (#FF1744)

### TNT (Standard)
- **Density**: 1.65 kg/L
- **Velocity**: 6,900 m/s
- **Pressure**: 21.0 GPa
- **Color**: Dark Red (#D32F2F)

## Performance Considerations

### Optimization Features
- **Lazy Loading**: Components loaded on demand
- **Efficient Rendering**: Three.js performance optimization
- **Memory Management**: Proper cleanup of 3D objects
- **Responsive Design**: Adapts to different screen sizes

### Browser Requirements
- **WebGL Support**: Required for 3D rendering
- **Modern Browser**: Chrome 60+, Firefox 55+, Safari 12+
- **Hardware Acceleration**: Recommended for smooth performance

## Development Notes

### Dependencies
```json
{
  "three": "^0.178.0",
  "react": "^19.1.0",
  "react-router-dom": "^7.6.2"
}
```

### Integration Points
- **Router Integration**: `/advanced/mining-simulation`
- **Layout System**: Uses MainLayout with sidebar navigation
- **Theme Support**: Respects application dark/light mode
- **Error Handling**: Comprehensive error boundaries

### Future Enhancements
1. **Multi-well Support**: Handle multiple LAS files
2. **Advanced Physics**: More realistic blast modeling
3. **Export Capabilities**: Save simulation results
4. **Collaborative Features**: Multi-user simulation planning
5. **AI Integration**: Automated blast pattern optimization

## Troubleshooting

### Common Issues
1. **White Screen**: Check browser WebGL support
2. **Slow Performance**: Reduce terrain resolution
3. **Mouse Controls Not Working**: Ensure proper Three.js loading
4. **LAS File Errors**: Verify file format compliance

### Debug Information
- Open browser dev tools to view console logs
- Check network tab for resource loading issues
- Monitor performance tab for rendering bottlenecks

## API Reference

### LASParser Methods
```javascript
const parser = new LASParser();
const data = await parser.parse(lasFileContent);
const coords = parser.generate3DCoordinates(gridSize);
const threeJSData = parser.exportForThreeJS();
```

### GeologicalRenderer Methods
```javascript
const renderer = new GeologicalRenderer(container);
renderer.renderTerrain(geologicalData);
renderer.addDrillHole(x, z, depth);
renderer.addBlastPoint(x, z, explosiveType, charge);
renderer.simulateBlast(blastPoint);
```

---

*This documentation covers the complete 3D Mining Simulation system. For additional support or feature requests, contact the development team.*