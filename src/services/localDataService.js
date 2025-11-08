// Local data service to replace Supabase
class LocalDataService {
  constructor() {
    this.data = null;
    this.initialized = false;
  }

  async initialize() {
    try {
      const response = await fetch('/CleanRecords_api.json');
      if (!response.ok) {
        throw new Error(`Failed to fetch data: ${response.statusText}`);
      }
      const jsonData = await response.json();
      this.data = jsonData.data || [];
      this.initialized = true;
      console.log('Local data service initialized with', this.data.length, 'records');
      return true;
    } catch (error) {
      console.error('Failed to initialize local data service:', error);
      this.initialized = false;
      return false;
    }
  }

  // Equipment status based on blast data
  async getEquipmentStatus() {
    if (!this.initialized || !this.data) {
      await this.initialize();
    }

    // Generate equipment status from blast data
    const equipmentTypes = ['drilling', 'excavation', 'blasting', 'transportation'];
    const equipment = [];

    // Group data by mine to simulate different equipment
    const mineGroups = this.groupBy(this.data, 'minename');
    
    Object.keys(mineGroups).slice(0, 6).forEach((mine, index) => {
      const mineData = mineGroups[mine];
      const latestBlast = mineData[mineData.length - 1];
      
      equipment.push({
        id: index + 1,
        name: `${equipmentTypes[index % equipmentTypes.length]} Equipment ${index + 1}`,
        type: equipmentTypes[index % equipmentTypes.length],
        status: this.getRandomStatus(),
        efficiency: this.calculateEfficiency(mineData),
        location: mine,
        lastMaintenance: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000),
        nextMaintenance: new Date(Date.now() + Math.random() * 30 * 24 * 60 * 60 * 1000),
        operatingHours: Math.floor(Math.random() * 2000) + 500,
        fuel: Math.floor(Math.random() * 100) + 1,
        currentBlast: latestBlast?.blastcode || null
      });
    });

    return equipment;
  }

  // Production data from blast records
  async getProductionData(startDate, endDate) {
    if (!this.initialized || !this.data) {
      await this.initialize();
    }

    // Filter data by date range if provided
    let filteredData = this.data;
    if (startDate && endDate) {
      filteredData = this.data.filter(record => {
        const blastDate = this.parseDate(record.blastdate);
        const start = new Date(startDate);
        const end = new Date(endDate);
        return blastDate >= start && blastDate <= end;
      });
    }

    // Group by date and aggregate production
    const productionByDate = this.groupBy(filteredData, 'blastdate');
    
    return Object.keys(productionByDate).map(date => {
      const dayData = productionByDate[date];
      const totalProduction = dayData.reduce((sum, record) => sum + (record.ton_recover || 0), 0);
      const totalExplosives = dayData.reduce((sum, record) => sum + (record.total_explosive_kg || 0), 0);
      const averagePF = dayData.reduce((sum, record) => sum + (record.actual_pf_ton_kg || 0), 0) / dayData.length;
      
      return {
        date: this.formatDate(date),
        tons_produced: Math.round(totalProduction),
        tons_target: Math.round(totalProduction * (0.85 + Math.random() * 0.3)), // Random target around production
        efficiency_percentage: Math.round((totalProduction / (totalProduction * 1.1)) * 100 * 100) / 100,
        total_explosives: Math.round(totalExplosives),
        powder_factor: Math.round(averagePF * 100) / 100,
        blast_count: dayData.length
      };
    }).slice(-30); // Last 30 days
  }

  // Safety data from blast records
  async getSafetyData() {
    if (!this.initialized || !this.data) {
      await this.initialize();
    }

    // Generate safety metrics from blast data
    const safetyMetrics = this.data.map((record, index) => ({
      id: index + 1,
      incident_type: this.getSafetyIncidentType(record),
      severity: this.getSafetyLevel(record),
      date: this.parseDate(record.blastdate),
      location: `${record.minename} - ${record.pitname}`,
      resolved: Math.random() > 0.2, // 80% resolved
      flyrock_distance: record.flyrock || 0,
      air_blast_level: record.air_blast || 0,
      ppv_level: record.ppv || 0,
      blast_code: record.blastcode
    }));

    return safetyMetrics.slice(-100); // Last 100 safety records
  }

  // Operations data
  async getOperationsData() {
    if (!this.initialized || !this.data) {
      await this.initialize();
    }

    const recentData = this.data.slice(-50); // Last 50 operations
    
    return recentData.map(record => ({
      id: record.blastcode,
      operation_type: 'blasting',
      status: this.getOperationStatus(),
      start_time: this.parseDate(record.blastdate),
      end_time: new Date(this.parseDate(record.blastdate).getTime() + Math.random() * 4 * 60 * 60 * 1000),
      location: `${record.minename} - ${record.pitname}`,
      production: record.ton_recover || 0,
      efficiency: this.calculateBlastEfficiency(record),
      cost: record.total_exp_cost || 0,
      crew_size: Math.floor(Math.random() * 10) + 3,
      equipment_used: this.getEquipmentUsed(record)
    }));
  }

  // Real-time subscription simulation
  subscribeToEquipmentUpdates(callback) {
    const interval = setInterval(async () => {
      const data = await this.getEquipmentStatus();
      callback(data);
    }, 30000); // Update every 30 seconds

    return () => clearInterval(interval);
  }

  subscribeToProductionUpdates(callback) {
    const interval = setInterval(async () => {
      const data = await this.getProductionData();
      callback(data);
    }, 60000); // Update every minute

    return () => clearInterval(interval);
  }

  // Helper methods
  groupBy(array, key) {
    return array.reduce((result, currentValue) => {
      (result[currentValue[key]] = result[currentValue[key]] || []).push(currentValue);
      return result;
    }, {});
  }

  parseDate(dateString) {
    // Parse DD-MM-YYYY format
    if (!dateString || typeof dateString !== 'string') {
      return new Date(); // Return current date if invalid
    }
    
    const parts = dateString.split('-');
    if (parts.length !== 3) {
      return new Date(); // Return current date if format is wrong
    }
    
    const day = parseInt(parts[0], 10);
    const month = parseInt(parts[1], 10) - 1; // Month is 0-indexed
    const year = parseInt(parts[2], 10);
    
    // Validate the parsed values
    if (isNaN(day) || isNaN(month) || isNaN(year) || 
        day < 1 || day > 31 || month < 0 || month > 11 || year < 1900) {
      return new Date(); // Return current date if values are invalid
    }
    
    return new Date(year, month, day);
  }

  formatDate(dateString) {
    const date = this.parseDate(dateString);
    if (isNaN(date.getTime())) {
      // If date is still invalid, return current date in ISO format
      return new Date().toISOString().split('T')[0];
    }
    return date.toISOString().split('T')[0];
  }

  getRandomStatus() {
    const statuses = ['operational', 'maintenance', 'offline'];
    const weights = [0.7, 0.2, 0.1]; // 70% operational, 20% maintenance, 10% offline
    const random = Math.random();
    let sum = 0;
    
    for (let i = 0; i < weights.length; i++) {
      sum += weights[i];
      if (random <= sum) return statuses[i];
    }
    return statuses[0];
  }

  calculateEfficiency(blastData) {
    if (!blastData || blastData.length === 0) return 0;
    
    // Calculate efficiency based on powder factor and production
    const avgPF = blastData.reduce((sum, record) => sum + (record.actual_pf_ton_kg || 0), 0) / blastData.length;
    const efficiency = Math.max(0, Math.min(100, (1 / (avgPF + 0.1)) * 30 + Math.random() * 20 + 60));
    return Math.round(efficiency * 10) / 10;
  }

  getSafetyIncidentType(record) {
    if (record.flyrock > 100) return 'flyrock';
    if (record.air_blast > 120) return 'noise';
    if (record.ppv > 5) return 'vibration';
    return 'normal';
  }

  getSafetyLevel(record) {
    if (record.flyrock > 150 || record.air_blast > 140 || record.ppv > 8) return 'high';
    if (record.flyrock > 80 || record.air_blast > 110 || record.ppv > 3) return 'medium';
    return 'low';
  }

  getOperationStatus() {
    const statuses = ['completed', 'in_progress', 'scheduled', 'cancelled'];
    const weights = [0.6, 0.2, 0.15, 0.05];
    const random = Math.random();
    let sum = 0;
    
    for (let i = 0; i < weights.length; i++) {
      sum += weights[i];
      if (random <= sum) return statuses[i];
    }
    return statuses[0];
  }

  calculateBlastEfficiency(record) {
    // Calculate efficiency based on various factors
    const theoreticalTons = record.production_ton_therotical || 1;
    const actualTons = record.ton_recover || 0;
    const efficiency = (actualTons / theoreticalTons) * 100;
    return Math.min(100, Math.max(0, efficiency));
  }

  getEquipmentUsed(record) {
    return [
      `Drill Rig (${record.holedia}mm)`,
      'Explosive Loader',
      'Safety Equipment'
    ];
  }
}

// Create and export a single instance
export const localDataService = new LocalDataService();
