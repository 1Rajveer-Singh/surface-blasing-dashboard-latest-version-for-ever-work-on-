-- Surface Blasting Dashboard - Supabase Database Setup
-- Run these SQL commands in your Supabase SQL Editor

-- 1. Equipment Status Table
CREATE TABLE IF NOT EXISTS equipment (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  type VARCHAR(50) NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'operational',
  efficiency DECIMAL(5,2) DEFAULT 0,
  location VARCHAR(100),
  last_maintenance TIMESTAMP,
  next_maintenance TIMESTAMP,
  operating_hours INTEGER DEFAULT 0,
  fuel INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- 2. Production Data Table
CREATE TABLE IF NOT EXISTS production (
  id SERIAL PRIMARY KEY,
  date DATE NOT NULL,
  planned INTEGER DEFAULT 0,
  actual INTEGER DEFAULT 0,
  efficiency DECIMAL(5,2) DEFAULT 0,
  shift VARCHAR(20) DEFAULT 'day',
  sector VARCHAR(50),
  material_type VARCHAR(50),
  created_at TIMESTAMP DEFAULT NOW()
);

-- 3. Safety Incidents Table
CREATE TABLE IF NOT EXISTS safety (
  id SERIAL PRIMARY KEY,
  incident_date TIMESTAMP NOT NULL,
  type VARCHAR(50) NOT NULL,
  severity VARCHAR(20) NOT NULL,
  description TEXT,
  location VARCHAR(100),
  resolved BOOLEAN DEFAULT FALSE,
  reported_by VARCHAR(100),
  created_at TIMESTAMP DEFAULT NOW()
);

-- 4. Operations Table
CREATE TABLE IF NOT EXISTS operations (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'planning',
  progress INTEGER DEFAULT 0,
  start_time TIMESTAMP,
  estimated_completion TIMESTAMP,
  actual_completion TIMESTAMP,
  crew INTEGER DEFAULT 0,
  equipment_assigned TEXT[],
  location VARCHAR(100),
  created_at TIMESTAMP DEFAULT NOW()
);

-- 5. KPI Metrics Table
CREATE TABLE IF NOT EXISTS kpis (
  id SERIAL PRIMARY KEY,
  date DATE NOT NULL,
  production_daily INTEGER DEFAULT 0,
  production_weekly INTEGER DEFAULT 0,
  production_monthly INTEGER DEFAULT 0,
  efficiency_overall DECIMAL(5,2) DEFAULT 0,
  efficiency_equipment DECIMAL(5,2) DEFAULT 0,
  efficiency_personnel DECIMAL(5,2) DEFAULT 0,
  safety_incidents INTEGER DEFAULT 0,
  safety_days_without_incident INTEGER DEFAULT 0,
  safety_compliance_score DECIMAL(5,2) DEFAULT 0,
  cost_daily DECIMAL(10,2) DEFAULT 0,
  cost_per_ton DECIMAL(8,2) DEFAULT 0,
  cost_maintenance DECIMAL(10,2) DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Insert Demo Data for Equipment
INSERT INTO equipment (name, type, status, efficiency, location, last_maintenance, next_maintenance, operating_hours, fuel) VALUES
('Drill Rig #1', 'drilling', 'operational', 92.5, 'Sector A', NOW() - INTERVAL '5 days', NOW() + INTERVAL '10 days', 1250, 85),
('Drill Rig #2', 'drilling', 'operational', 88.3, 'Sector B', NOW() - INTERVAL '3 days', NOW() + INTERVAL '12 days', 980, 72),
('Drill Rig #3', 'drilling', 'maintenance', 0, 'Workshop', NOW(), NOW() + INTERVAL '30 days', 1580, 15),
('Excavator CAT 390F', 'excavation', 'operational', 95.1, 'Sector A', NOW() - INTERVAL '7 days', NOW() + INTERVAL '8 days', 890, 90),
('Blast Truck BT-200', 'blasting', 'operational', 87.2, 'Sector C', NOW() - INTERVAL '2 days', NOW() + INTERVAL '13 days', 650, 68);

-- Insert Demo Data for Production (Last 30 days)
INSERT INTO production (date, planned, actual, efficiency, shift, sector, material_type) 
SELECT 
  date_trunc('day', NOW() - INTERVAL '1 day' * generate_series(0, 29)),
  800 + (random() * 200)::int,
  750 + (random() * 250)::int,
  70 + (random() * 30),
  CASE WHEN random() > 0.5 THEN 'day' ELSE 'night' END,
  'Sector ' || chr(65 + (random() * 3)::int),
  CASE WHEN random() > 0.3 THEN 'limestone' ELSE 'sandstone' END;

-- Insert Demo Data for Safety Incidents
INSERT INTO safety (incident_date, type, severity, description, location, resolved, reported_by) VALUES
(NOW() - INTERVAL '2 days', 'near-miss', 'low', 'Equipment came close to personnel area during operation', 'Sector B', true, 'John Martinez'),
(NOW() - INTERVAL '5 days', 'injury', 'medium', 'Minor cut during routine maintenance work', 'Workshop', true, 'Sarah Wilson'),
(NOW() - INTERVAL '12 days', 'equipment', 'low', 'Hydraulic fluid leak detected and contained', 'Sector A', true, 'Mike Johnson'),
(NOW() - INTERVAL '18 days', 'near-miss', 'medium', 'Blast debris came close to safety perimeter', 'Sector C', true, 'Lisa Chen');

-- Insert Demo Data for Operations
INSERT INTO operations (name, status, progress, start_time, estimated_completion, crew, equipment_assigned, location) VALUES
('Blast Pattern A-7', 'in-progress', 75, NOW() - INTERVAL '4 hours', NOW() + INTERVAL '2 hours', 8, ARRAY['Drill Rig #1', 'Excavator CAT 390F'], 'Sector A'),
('Site Preparation B-12', 'planning', 0, NOW() + INTERVAL '6 hours', NOW() + INTERVAL '24 hours', 6, ARRAY['Drill Rig #2'], 'Sector B'),
('Blast Pattern A-6', 'completed', 100, NOW() - INTERVAL '12 hours', NOW() - INTERVAL '2 hours', 8, ARRAY['Drill Rig #1', 'Blast Truck BT-200'], 'Sector A'),
('Maintenance Check M-15', 'in-progress', 60, NOW() - INTERVAL '2 hours', NOW() + INTERVAL '4 hours', 4, ARRAY['Drill Rig #3'], 'Workshop');

-- Insert Demo Data for KPIs (Last 7 days)
INSERT INTO kpis (date, production_daily, production_weekly, production_monthly, efficiency_overall, efficiency_equipment, efficiency_personnel, safety_incidents, safety_days_without_incident, safety_compliance_score, cost_daily, cost_per_ton, cost_maintenance)
SELECT 
  date_trunc('day', NOW() - INTERVAL '1 day' * generate_series(0, 6)),
  1000 + (random() * 500)::int,
  7000 + (random() * 1500)::int,
  30000 + (random() * 5000)::int,
  80 + (random() * 20),
  85 + (random() * 15),
  75 + (random() * 25),
  (random() * 3)::int,
  (random() * 90)::int,
  90 + (random() * 10),
  12000 + (random() * 8000),
  10 + (random() * 10),
  2000 + (random() * 3000);

-- Enable Row Level Security (RLS) for better security
ALTER TABLE equipment ENABLE ROW LEVEL SECURITY;
ALTER TABLE production ENABLE ROW LEVEL SECURITY;
ALTER TABLE safety ENABLE ROW LEVEL SECURITY;
ALTER TABLE operations ENABLE ROW LEVEL SECURITY;
ALTER TABLE kpis ENABLE ROW LEVEL SECURITY;

-- Create policies to allow read access (for now, allowing all reads)
CREATE POLICY "Allow public read access on equipment" ON equipment FOR SELECT USING (true);
CREATE POLICY "Allow public read access on production" ON production FOR SELECT USING (true);
CREATE POLICY "Allow public read access on safety" ON safety FOR SELECT USING (true);
CREATE POLICY "Allow public read access on operations" ON operations FOR SELECT USING (true);
CREATE POLICY "Allow public read access on kpis" ON kpis FOR SELECT USING (true);

-- Create functions for real-time updates (optional)
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Add triggers for updated_at timestamps
CREATE TRIGGER update_equipment_updated_at BEFORE UPDATE ON equipment FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_equipment_status ON equipment(status);
CREATE INDEX IF NOT EXISTS idx_production_date ON production(date);
CREATE INDEX IF NOT EXISTS idx_safety_incident_date ON safety(incident_date);
CREATE INDEX IF NOT EXISTS idx_operations_status ON operations(status);
CREATE INDEX IF NOT EXISTS idx_kpis_date ON kpis(date);

-- Insert current date KPI for today
INSERT INTO kpis (date, production_daily, production_weekly, production_monthly, efficiency_overall, efficiency_equipment, efficiency_personnel, safety_incidents, safety_days_without_incident, safety_compliance_score, cost_daily, cost_per_ton, cost_maintenance) VALUES
(CURRENT_DATE, 1250, 8500, 32000, 87.5, 92.1, 84.2, 0, 45, 98.5, 15400, 12.32, 2500)
ON CONFLICT DO NOTHING;

-- Verify data insertion
SELECT 'Equipment count: ' || COUNT(*) FROM equipment;
SELECT 'Production records: ' || COUNT(*) FROM production;
SELECT 'Safety incidents: ' || COUNT(*) FROM safety;
SELECT 'Operations count: ' || COUNT(*) FROM operations;
SELECT 'KPI records: ' || COUNT(*) FROM kpis;
