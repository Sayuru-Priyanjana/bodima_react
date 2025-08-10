import React from 'react';
import PropertyCard from './PropertyCard';
import './PropertyGrid.css';

const PropertyGrid = ({ properties, loading, error }) => {
  if (loading) {
    return <div className="loading-message">Loading properties...</div>;
  }

  if (error) {
    return <div className="error-message">Error: {error}</div>;
  }

  if (properties.length === 0) {
    return <div className="no-properties-message">No properties found</div>;
  }

  return (
    <div className="properties-grid">
      {properties.map(property => (
        <PropertyCard key={property.place_id} property={property} />
      ))}
    </div>
  );
};

export default PropertyGrid;