import React from 'react';
import { useOutletContext } from 'react-router-dom';
import DataFilter from '../../Dashboard/Surface Blasting/DataLoader';

const DashboardOverviewPage = () => {
  const { darkMode } = useOutletContext();
  
  return (
    <div className="min-h-screen">
      <DataFilter />
    </div>
  );
};

export default DashboardOverviewPage;