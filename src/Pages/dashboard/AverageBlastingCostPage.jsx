import React from 'react';
import { useOutletContext } from 'react-router-dom';
import BlastCostAnalytics from '../../Dashboard/Surface Blasting/Average_blasting_cost';

const AverageBlastingCostPage = () => {
  const { darkMode } = useOutletContext();
  
  // Mock data for now - in real app this would come from API or context
  const mockFilteredData = [
    {
      blastcode: 1,
      minename: 'Mine A',
      pitname: 'Pit 1',
      zonename: 'Zone 1',
      benchname: 'Bench 1',
      rock_name: 'Granite',
      blastdate: '2024-01-15',
      drilling_cost: 1200,
      manpower_cost: 800,
      accessories_cost: 400,
      explosive_cost: 1500,
      total_exp_cost: 3900
    },
    {
      blastcode: 2,
      minename: 'Mine A',
      pitname: 'Pit 1',
      zonename: 'Zone 2',
      benchname: 'Bench 2',
      rock_name: 'Limestone',
      blastdate: '2024-01-16',
      drilling_cost: 1100,
      manpower_cost: 750,
      accessories_cost: 350,
      explosive_cost: 1400,
      total_exp_cost: 3600
    }
  ];
  
  return (
    <div className="p-6">
      <BlastCostAnalytics filteredData={mockFilteredData} DarkMode={!darkMode} />
    </div>
  );
};

export default AverageBlastingCostPage;