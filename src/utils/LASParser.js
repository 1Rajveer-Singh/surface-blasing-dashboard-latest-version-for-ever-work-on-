/**
 * LAS File Parser for Geological Data
 * Parses Log ASCII Standard files for 3D geological modeling
 */

export class LASParser {
  constructor() {
    this.wellInfo = {};
    this.curveInfo = {};
    this.parameters = {};
    this.data = [];
    this.lithologyColors = {
      1: { name: 'Granite', color: '#FF6B6B', density: 2650 },
      2: { name: 'Limestone', color: '#4ECDC4', density: 2710 },
      3: { name: 'Sandstone', color: '#45B7D1', density: 2450 },
      4: { name: 'Shale', color: '#96CEB4', density: 2350 },
      5: { name: 'Coal', color: '#2C3E50', density: 1400 }
    };
  }

  /**
   * Parse LAS file content
   */
  async parse(content) {
    try {
      const lines = content.split('\n').map(line => line.trim()).filter(line => line);
      let currentSection = '';
      
      for (const line of lines) {
        if (line.startsWith('~')) {
          currentSection = this.getSectionType(line);
          continue;
        }
        
        if (line.startsWith('#') || !line) continue;
        
        switch (currentSection) {
          case 'WELL':
            this.parseWellInfo(line);
            break;
          case 'CURVE':
            this.parseCurveInfo(line);
            break;
          case 'PARAMETER':
            this.parseParameter(line);
            break;
          case 'DATA':
            this.parseDataLine(line);
            break;
        }
      }
      
      return this.formatParsedData();
    } catch (error) {
      console.error('Error parsing LAS file:', error);
      throw new Error('Failed to parse LAS file');
    }
  }

  getSectionType(line) {
    if (line.includes('WELL')) return 'WELL';
    if (line.includes('CURVE')) return 'CURVE';
    if (line.includes('PARAMETER')) return 'PARAMETER';
    if (line.includes('ASCII')) return 'DATA';
    return '';
  }

  parseWellInfo(line) {
    const parts = line.split(/\s+/);
    if (parts.length >= 3) {
      const key = parts[0].split('.')[0];
      const value = parts[1];
      const description = parts.slice(3).join(' ');
      this.wellInfo[key] = { value, description };
    }
  }

  parseCurveInfo(line) {
    const parts = line.split(/\s+/);
    if (parts.length >= 2) {
      const key = parts[0].split('.')[0];
      const unit = parts[0].split('.')[1] || '';
      const description = parts.slice(2).join(' ');
      this.curveInfo[key] = { unit, description };
    }
  }

  parseParameter(line) {
    const parts = line.split(/\s+/);
    if (parts.length >= 3) {
      const key = parts[0].split('.')[0];
      const value = parts[1];
      const description = parts.slice(2).join(' ');
      this.parameters[key] = { value, description };
    }
  }

  parseDataLine(line) {
    if (line.includes('DEPT') && line.includes('LITH')) {
      // Skip header line
      return;
    }
    
    const values = line.split(/\s+/).map(val => {
      const num = parseFloat(val);
      return isNaN(num) ? val : num;
    });
    
    if (values.length >= 11) {
      const dataPoint = {
        depth: values[0],
        lithology: values[1],
        density: values[2],
        porosity: values[3],
        compressiveStrength: values[4],
        hardness: values[5],
        fractureDensity: values[6],
        quality: values[7],
        altitude: values[8],
        xPos: values[9],
        yPos: values[10]
      };
      
      this.data.push(dataPoint);
    }
  }

  formatParsedData() {
    return {
      wellInfo: this.wellInfo,
      curveInfo: this.curveInfo,
      parameters: this.parameters,
      data: this.data,
      lithologyTypes: this.lithologyColors,
      summary: {
        totalDepth: this.data.length > 0 ? Math.max(...this.data.map(d => d.depth)) : 0,
        startDepth: this.data.length > 0 ? Math.min(...this.data.map(d => d.depth)) : 0,
        dataPoints: this.data.length,
        lithologyDistribution: this.calculateLithologyDistribution()
      }
    };
  }

  calculateLithologyDistribution() {
    const distribution = {};
    this.data.forEach(point => {
      const lithType = point.lithology;
      if (!distribution[lithType]) {
        distribution[lithType] = {
          count: 0,
          percentage: 0,
          name: this.lithologyColors[lithType]?.name || 'Unknown',
          color: this.lithologyColors[lithType]?.color || '#999999'
        };
      }
      distribution[lithType].count++;
    });
    
    // Calculate percentages
    const total = this.data.length;
    Object.keys(distribution).forEach(key => {
      distribution[key].percentage = (distribution[key].count / total * 100).toFixed(1);
    });
    
    return distribution;
  }

  /**
   * Generate 3D coordinates for terrain visualization
   */
  generate3DCoordinates(gridSize = 50) {
    const coordinates = [];
    const bounds = this.calculateBounds();
    
    for (let i = 0; i < gridSize; i++) {
      for (let j = 0; j < gridSize; j++) {
        const x = bounds.minX + (bounds.maxX - bounds.minX) * (i / (gridSize - 1));
        const z = bounds.minY + (bounds.maxY - bounds.minY) * (j / (gridSize - 1));
        const y = this.interpolateElevation(x, z);
        const lithology = this.interpolateLithology(x, z);
        
        coordinates.push({
          x,
          y,
          z,
          lithology,
          color: this.lithologyColors[lithology]?.color || '#999999',
          properties: this.interpolateProperties(x, z)
        });
      }
    }
    
    return coordinates;
  }

  calculateBounds() {
    const xPositions = this.data.map(d => d.xPos);
    const yPositions = this.data.map(d => d.yPos);
    const elevations = this.data.map(d => d.altitude);
    
    return {
      minX: Math.min(...xPositions) - 100,
      maxX: Math.max(...xPositions) + 100,
      minY: Math.min(...yPositions) - 100,
      maxY: Math.max(...yPositions) + 100,
      minZ: Math.min(...elevations),
      maxZ: Math.max(...elevations)
    };
  }

  interpolateElevation(x, z) {
    // Simple nearest neighbor interpolation for demo
    let minDistance = Infinity;
    let nearestPoint = this.data[0];
    
    this.data.forEach(point => {
      const distance = Math.sqrt(
        Math.pow(point.xPos - x, 2) + Math.pow(point.yPos - z, 2)
      );
      if (distance < minDistance) {
        minDistance = distance;
        nearestPoint = point;
      }
    });
    
    return nearestPoint.altitude;
  }

  interpolateLithology(x, z) {
    // Find nearest data point for lithology
    let minDistance = Infinity;
    let nearestPoint = this.data[0];
    
    this.data.forEach(point => {
      const distance = Math.sqrt(
        Math.pow(point.xPos - x, 2) + Math.pow(point.yPos - z, 2)
      );
      if (distance < minDistance) {
        minDistance = distance;
        nearestPoint = point;
      }
    });
    
    return nearestPoint.lithology;
  }

  interpolateProperties(x, z) {
    let minDistance = Infinity;
    let nearestPoint = this.data[0];
    
    this.data.forEach(point => {
      const distance = Math.sqrt(
        Math.pow(point.xPos - x, 2) + Math.pow(point.yPos - z, 2)
      );
      if (distance < minDistance) {
        minDistance = distance;
        nearestPoint = point;
      }
    });
    
    return {
      density: nearestPoint.density,
      porosity: nearestPoint.porosity,
      compressiveStrength: nearestPoint.compressiveStrength,
      hardness: nearestPoint.hardness,
      fractureDensity: nearestPoint.fractureDensity,
      quality: nearestPoint.quality
    };
  }

  /**
   * Export data for Three.js visualization
   */
  exportForThreeJS() {
    return {
      terrain: this.generate3DCoordinates(),
      wellData: this.data,
      bounds: this.calculateBounds(),
      lithologyTypes: this.lithologyColors,
      wellInfo: this.wellInfo
    };
  }
}

export default LASParser;