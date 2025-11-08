import React from 'react';
import { useOutletContext } from 'react-router-dom';

// Import all KPI components
import BlastCostDashboard from '../../Dashboard/Surface Blasting/Blast_cost_per_ton';
import BurdenSpacingStemmingDashboard from '../../Dashboard/Surface Blasting/Burden_spacing_steaming';
import FlyrockDashboard from '../../Dashboard/Surface Blasting/Flyrock';
import VibrationDashboard from '../../Dashboard/Surface Blasting/Ground_and_Air_Vibration';
import ProductionPerHoleDashboard from '../../Dashboard/Surface Blasting/Production_per_Hole';
import ProductionPerMeterDashboard from '../../Dashboard/Surface Blasting/Production_per_meter';
import SpecificChargeDashboard from '../../Dashboard/Surface Blasting/Specific_Charge';
import SpecificDrillingDashboard from '../../Dashboard/Surface Blasting/Specific_Drilling';
import TotalBlastingCostDashboard from '../../Dashboard/Surface Blasting/Total_Blasting_cost';
import BlastAnalyticsDashboard from '../../Dashboard/Surface Blasting/Total_Explosive_consumption_powder_Factor';

// Mock data generator
const generateMockData = (count = 5) => {
  const mines = ['Mine A', 'Mine B', 'Mine C'];
  const pits = ['Pit 1', 'Pit 2', 'Pit 3'];
  const zones = ['Zone 1', 'Zone 2', 'Zone 3'];
  const benches = ['Bench 1', 'Bench 2', 'Bench 3'];
  const rocks = ['Granite', 'Limestone', 'Sandstone', 'Shale'];
  
  return Array.from({ length: count }, (_, i) => ({
    blastcode: i + 1,
    minename: mines[i % mines.length],
    pitname: pits[i % pits.length],
    zonename: zones[i % zones.length],
    benchname: benches[i % benches.length],
    rock_name: rocks[i % rocks.length],
    blastdate: new Date(2024, 0, 15 + i).toISOString().split('T')[0],
    date: new Date(2024, 0, 15 + i).toISOString().split('T')[0],
    drilling_cost: 1000 + (i * 100),
    manpower_cost: 600 + (i * 50),
    accessories_cost: 300 + (i * 25),
    explosive_cost: 1300 + (i * 75),
    total_exp_cost: 3200 + (i * 250),
    flyrock: Math.random() * 50,
    air_blast: Math.random() * 10,
    ppv: Math.random() * 5,
    actual_production: 5000 + (i * 500),
    planned_production: 4800 + (i * 450),
    hole_depth: 12 + (i * 0.5),
    burden: 3.5 + (i * 0.1),
    spacing: 4.0 + (i * 0.1),
    stemming: 2.5 + (i * 0.1),
    powder_factor: 0.8 + (i * 0.05)
  }));
};

// Page wrapper component factory
const createKPIPage = (Component, componentName) => {
  const KPIPage = () => {
    const { darkMode } = useOutletContext();
    const mockData = generateMockData(10);
    
    return (
      <div className="p-6">
        <Component filteredData={mockData} DarkMode={!darkMode} />
      </div>
    );
  };
  
  KPIPage.displayName = `${componentName}Page`;
  return KPIPage;
};

// Export all KPI pages
export const BlastCostPerTonPage = createKPIPage(BlastCostDashboard, 'BlastCostPerTon');
export const BurdenSpacingPage = createKPIPage(BurdenSpacingStemmingDashboard, 'BurdenSpacing');
export const FlyrockAnalysisPage = createKPIPage(FlyrockDashboard, 'FlyrockAnalysis');
export const GroundAirVibrationPage = createKPIPage(VibrationDashboard, 'GroundAirVibration');
export const ProductionPerHolePage = createKPIPage(ProductionPerHoleDashboard, 'ProductionPerHole');
export const ProductionPerMeterPage = createKPIPage(ProductionPerMeterDashboard, 'ProductionPerMeter');
export const SpecificChargePage = createKPIPage(SpecificChargeDashboard, 'SpecificCharge');
export const SpecificDrillingPage = createKPIPage(SpecificDrillingDashboard, 'SpecificDrilling');
export const TotalBlastingCostPage = createKPIPage(TotalBlastingCostDashboard, 'TotalBlastingCost');
export const ExplosiveConsumptionPage = createKPIPage(BlastAnalyticsDashboard, 'ExplosiveConsumption');