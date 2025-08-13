import React from 'react';


import DataLoader from './Dashboard/Surface Blasting/DataLoader';

// ... import other KPI components

const SurfaceBlasting = () => {
  return (
    
      <div className="p-4 space-y-6">
        <DataLoader/>
        {/* KPI Components (They access context via useCSV) */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">  
        </div>
      </div>
    
  );
};

export default SurfaceBlasting;
