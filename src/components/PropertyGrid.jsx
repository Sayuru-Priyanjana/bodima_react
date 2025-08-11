import React from 'react';
import PropertyCard from './PropertyCard';
import styles from './styles/PropertyGrid.module.css';

const PropertyGrid = ({ properties, loading, error }) => {
  if (loading) {
    return (
      <div className={styles.loadingMessage}>
        <div className={styles.loadingSpinner}></div>
        <p className={styles.messageText}>Loading properties...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.errorMessage}>
        <h3>Error Loading Properties</h3>
        <p className={styles.messageText}>{error}</p>
        <button 
          className={styles.actionButton}
          onClick={() => window.location.reload()}
        >
          Try Again
        </button>
      </div>
    );
  }

  if (properties.length === 0) {
    return (
      <div className={styles.noPropertiesMessage}>
        <h3>No Properties Found</h3>
        <p className={styles.messageText}>We couldn't find any properties matching your criteria.</p>
        <button 
          className={styles.actionButton}
          onClick={() => window.location.reload()}
        >
          Refresh Search
        </button>
      </div>
    );
  }

  return (
    <div className={styles.propertiesGrid}>
      {properties.map(property => (
        <PropertyCard key={property.place_id} property={property} />
      ))}
    </div>
  );
};

export default PropertyGrid;