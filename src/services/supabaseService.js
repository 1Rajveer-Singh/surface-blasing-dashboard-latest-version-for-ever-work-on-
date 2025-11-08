import { createClient } from '@supabase/supabase-js';

// Supabase configuration with your credentials
const SUPABASE_URL = 'https://jmxdvfkxvfugnzbqmdaq.supabase.co';
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpteGR2Zmt4dmZ1Z256YnFtZGFxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MzgyNTQ4NzUsImV4cCI6MjA1MzgzMDg3NX0.oT8DajiYLxUG6xOJ7zvZi_HJKp0KLF2-2-l_LjQ6S3w';

class SupabaseService {
  constructor() {
    this.supabase = null;
    this.initialized = false;
    this.mockData = this.generateMockData();
  }

  async initialize() {
    try {
      // Initialize Supabase client
      this.supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
      
      // Test connection with a simple query
      const { data, error } = await this.supabase.from('equipment').select('*').limit(1);
      
      if (error && error.code !== 'PGRST116') { // PGRST116 is "relation does not exist"
        console.warn('Supabase connection failed, using mock data:', error.message);
        this.initialized = false;
      } else {
        console.log('Supabase connected successfully');
        this.initialized = true;
      }
    } catch (error) {
      console.warn('Supabase initialization failed, using mock data:', error.message);
      this.initialized = false;
    }
  }

  generateMockData() {
    const now = new Date();
    const dates = Array.from({ length: 30 }, (_, i) => {
      const date = new Date(now);
      date.setDate(date.getDate() - i);
      return date;
    }).reverse();

    return {
      equipment: [
        {
          id: 1,
          name: 'Drill Rig #1',
          type: 'drilling',
          status: 'operational',
          efficiency: 92.5,
          location: 'Sector A',
          lastMaintenance: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000),
          nextMaintenance: new Date(now.getTime() + 10 * 24 * 60 * 60 * 1000),
          operatingHours: 1250,
          fuel: 85
        },
        {
          id: 2,
          name: 'Drill Rig #2',
          type: 'drilling',
          status: 'operational',
          efficiency: 88.3,
          location: 'Sector B',
          lastMaintenance: new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000),
          nextMaintenance: new Date(now.getTime() + 12 * 24 * 60 * 60 * 1000),
          operatingHours: 980,
          fuel: 72
        },
        {
          id: 3,
          name: 'Drill Rig #3',
          type: 'drilling',
          status: 'maintenance',
          efficiency: 0,
          location: 'Workshop',
          lastMaintenance: new Date(),
          nextMaintenance: new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000),
          operatingHours: 1580,
          fuel: 15
        },
        {
          id: 4,
          name: 'Excavator CAT 390F',
          type: 'excavation',
          status: 'operational',
          efficiency: 95.1,
          location: 'Sector A',
          lastMaintenance: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000),
          nextMaintenance: new Date(now.getTime() + 8 * 24 * 60 * 60 * 1000),
          operatingHours: 890,
          fuel: 90
        },
        {
          id: 5,
          name: 'Blast Truck BT-200',
          type: 'blasting',
          status: 'operational',
          efficiency: 87.2,
          location: 'Sector C',
          lastMaintenance: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000),
          nextMaintenance: new Date(now.getTime() + 13 * 24 * 60 * 60 * 1000),
          operatingHours: 650,
          fuel: 68
        }
      ],
      production: {
        daily: dates.map(date => ({
          date: date.toISOString().split('T')[0],
          planned: Math.floor(Math.random() * 200) + 800,
          actual: Math.floor(Math.random() * 250) + 750,
          efficiency: Math.floor(Math.random() * 30) + 70
        })),
        realTime: {
          currentShift: {
            target: 150,
            achieved: 142,
            efficiency: 94.7,
            holesCompleted: 28,
            totalHoles: 32,
            avgDrillTime: 12.5,
            materialsUsed: {
              explosive: 450,
              fuel: 120,
              water: 2500
            }
          },
          equipment: {
            active: 4,
            idle: 1,
            maintenance: 1,
            alerts: 2
          }
        },
        weekly: {
          totalTons: 8500,
          avgEfficiency: 87.2,
          bestDay: 1250,
          worstDay: 650,
          trend: 'increasing'
        }
      },
      safety: {
        incidents: [
          {
            id: 1,
            date: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000),
            type: 'near-miss',
            severity: 'low',
            description: 'Equipment came close to personnel area',
            location: 'Sector B',
            resolved: true
          },
          {
            id: 2,
            date: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000),
            type: 'injury',
            severity: 'medium',
            description: 'Minor cut during maintenance',
            location: 'Workshop',
            resolved: true
          }
        ],
        metrics: {
          daysSafeOperation: 45,
          totalIncidents: 3,
          incidentRate: 0.02,
          complianceScore: 98.5,
          trainedPersonnel: 45,
          totalPersonnel: 48,
          lastInspection: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
        },
        dailyChecks: dates.slice(-7).map(date => ({
          date: date.toISOString().split('T')[0],
          completed: Math.floor(Math.random() * 5) + 15,
          total: 20,
          score: Math.floor(Math.random() * 20) + 80
        }))
      },
      operations: {
        current: [
          {
            id: 1,
            name: 'Blast Pattern A-7',
            status: 'in-progress',
            progress: 75,
            startTime: new Date(now.getTime() - 4 * 60 * 60 * 1000),
            estimatedCompletion: new Date(now.getTime() + 2 * 60 * 60 * 1000),
            crew: 8,
            equipment: ['Drill Rig #1', 'Excavator CAT 390F'],
            location: 'Sector A'
          },
          {
            id: 2,
            name: 'Site Preparation B-12',
            status: 'planning',
            progress: 0,
            startTime: new Date(now.getTime() + 6 * 60 * 60 * 1000),
            estimatedCompletion: new Date(now.getTime() + 24 * 60 * 60 * 1000),
            crew: 6,
            equipment: ['Drill Rig #2'],
            location: 'Sector B'
          }
        ],
        completed: [
          {
            id: 3,
            name: 'Blast Pattern A-6',
            status: 'completed',
            progress: 100,
            startTime: new Date(now.getTime() - 12 * 60 * 60 * 1000),
            completionTime: new Date(now.getTime() - 2 * 60 * 60 * 1000),
            crew: 8,
            equipment: ['Drill Rig #1', 'Blast Truck BT-200'],
            location: 'Sector A',
            results: {
              holesCompleted: 24,
              materialMoved: 850,
              efficiency: 92
            }
          }
        ]
      },
      kpis: {
        production: {
          daily: { value: 1250, target: 1200, trend: 'up', change: 4.2 },
          weekly: { value: 8500, target: 8000, trend: 'up', change: 6.25 },
          monthly: { value: 32000, target: 30000, trend: 'up', change: 6.67 }
        },
        efficiency: {
          overall: { value: 87.5, target: 85, trend: 'up', change: 2.9 },
          equipment: { value: 92.1, target: 90, trend: 'up', change: 2.3 },
          personnel: { value: 84.2, target: 80, trend: 'up', change: 5.25 }
        },
        safety: {
          incidents: { value: 0, target: 0, trend: 'stable', change: 0 },
          daysWithoutIncident: { value: 45, target: 30, trend: 'up', change: 50 },
          complianceScore: { value: 98.5, target: 95, trend: 'up', change: 3.68 }
        },
        costs: {
          daily: { value: 15400, target: 16000, trend: 'down', change: -3.75 },
          perTon: { value: 12.32, target: 13.33, trend: 'down', change: -7.57 },
          maintenance: { value: 2500, target: 3000, trend: 'down', change: -16.67 }
        }
      }
    };
  }

  // Equipment methods
  async getEquipmentStatus() {
    if (this.initialized) {
      try {
        const { data, error } = await this.supabase
          .from('equipment')
          .select('*')
          .order('name');
        
        if (error) throw error;
        return data || this.mockData.equipment;
      } catch (error) {
        console.error('Error fetching equipment:', error);
        return this.mockData.equipment;
      }
    }
    return this.mockData.equipment;
  }

  subscribeToEquipmentUpdates(callback) {
    if (this.initialized) {
      const subscription = this.supabase
        .channel('equipment')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'equipment' }, callback)
        .subscribe();
      
      return () => subscription.unsubscribe();
    }
    
    // Mock real-time updates
    const interval = setInterval(() => {
      const updatedEquipment = this.mockData.equipment.map(eq => ({
        ...eq,
        efficiency: Math.max(0, eq.status === 'operational' ? 
          eq.efficiency + (Math.random() - 0.5) * 5 : 0),
        fuel: Math.max(0, eq.fuel - Math.random() * 2)
      }));
      this.mockData.equipment = updatedEquipment;
      callback(updatedEquipment);
    }, 5000);

    return () => clearInterval(interval);
  }

  // Production methods
  async getProductionData() {
    if (this.initialized) {
      try {
        const { data, error } = await this.supabase
          .from('production')
          .select('*')
          .order('date', { ascending: false })
          .limit(30);
        
        if (error) throw error;
        return data || this.mockData.production;
      } catch (error) {
        console.error('Error fetching production:', error);
        return this.mockData.production;
      }
    }
    return this.mockData.production;
  }

  subscribeToProductionUpdates(callback) {
    if (this.initialized) {
      const subscription = this.supabase
        .channel('production')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'production' }, callback)
        .subscribe();
      
      return () => subscription.unsubscribe();
    }

    // Mock real-time updates
    const interval = setInterval(() => {
      const updatedProduction = {
        ...this.mockData.production,
        realTime: {
          ...this.mockData.production.realTime,
          currentShift: {
            ...this.mockData.production.realTime.currentShift,
            achieved: this.mockData.production.realTime.currentShift.achieved + Math.floor(Math.random() * 3),
            efficiency: Math.min(100, this.mockData.production.realTime.currentShift.efficiency + (Math.random() - 0.5) * 2)
          }
        }
      };
      this.mockData.production = updatedProduction;
      callback(updatedProduction);
    }, 3000);

    return () => clearInterval(interval);
  }

  // Safety methods
  async getSafetyData() {
    if (this.initialized) {
      try {
        const { data, error } = await this.supabase
          .from('safety')
          .select('*')
          .order('incident_date', { ascending: false });
        
        if (error) throw error;
        return data || this.mockData.safety;
      } catch (error) {
        console.error('Error fetching safety data:', error);
        return this.mockData.safety;
      }
    }
    return this.mockData.safety;
  }

  // Operations methods
  async getOperationsData() {
    if (this.initialized) {
      try {
        const { data, error } = await this.supabase
          .from('operations')
          .select('*')
          .order('start_time', { ascending: false });
        
        if (error) throw error;
        return data || this.mockData.operations;
      } catch (error) {
        console.error('Error fetching operations:', error);
        return this.mockData.operations;
      }
    }
    return this.mockData.operations;
  }

  // KPI methods
  async getKPIData() {
    if (this.initialized) {
      try {
        const { data, error } = await this.supabase
          .from('kpis')
          .select('*')
          .order('date', { ascending: false })
          .limit(1);
        
        if (error) throw error;
        return data?.[0] || this.mockData.kpis;
      } catch (error) {
        console.error('Error fetching KPI data:', error);
        return this.mockData.kpis;
      }
    }
    return this.mockData.kpis;
  }

  // Generic data insertion method
  async insertData(table, data) {
    if (this.initialized) {
      try {
        const { data: result, error } = await this.supabase
          .from(table)
          .insert(data);
        
        if (error) throw error;
        return result;
      } catch (error) {
        console.error(`Error inserting data into ${table}:`, error);
        return null;
      }
    }
    console.log(`Mock insert into ${table}:`, data);
    return data;
  }

  // Generic data update method
  async updateData(table, id, data) {
    if (this.initialized) {
      try {
        const { data: result, error } = await this.supabase
          .from(table)
          .update(data)
          .eq('id', id);
        
        if (error) throw error;
        return result;
      } catch (error) {
        console.error(`Error updating data in ${table}:`, error);
        return null;
      }
    }
    console.log(`Mock update in ${table} (ID: ${id}):`, data);
    return data;
  }

  // Health check
  async healthCheck() {
    if (this.initialized) {
      try {
        const { data, error } = await this.supabase
          .from('equipment')
          .select('*')
          .limit(1);
        
        return { connected: !error, error: error?.message };
      } catch (error) {
        return { connected: false, error: error.message };
      }
    }
    return { connected: false, error: 'Not initialized' };
  }

  // Get connection status
  getConnectionStatus() {
    return {
      initialized: this.initialized,
      url: SUPABASE_URL,
      usingMockData: !this.initialized
    };
  }
}

// Export singleton instance
export const supabaseService = new SupabaseService();