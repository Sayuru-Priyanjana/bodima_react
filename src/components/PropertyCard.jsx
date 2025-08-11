import React from 'react';
import { FiMapPin, FiStar } from 'react-icons/fi';
import { Link } from 'react-router-dom';
import styles from './styles/PropertyCard.module.css'; 

const PropertyCard = ({ property }) => {
  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-LK', {
      style: 'currency',
      currency: 'LKR',
      minimumFractionDigits: 0
    }).format(price);
  };

  return (
    <div className={styles.propertyCard}>
      {property.placeImages && property.placeImages.length > 0 ? (
        <div className={styles.propertyImageContainer}>
          <img 
            src={property.placeImages[0].image_url} 
            alt={property.place_name} 
            className={styles.propertyImage}
          />
        </div>
      ) : (
        <div className={styles.propertyImageContainer}>
          <div className={styles.propertyImagePlaceholder}>
            <FiMapPin className={styles.locationIcon} size={48} />
          </div>
        </div>
      )}
      
      <div className={styles.propertyDetails}>
        <div className={styles.propertyHeader}>
          <h3 className={styles.propertyTitle}>{property.place_name}</h3>
          <div className={styles.propertyPrice}>{formatPrice(property.rent)}</div>
        </div>
        
        <div className={styles.propertyMeta}>
          <span className={styles.propertyType}>{property.type}</span>
          <span className={styles.propertyRooms}>{property.rooms} {property.rooms > 1 ? 'Rooms' : 'Room'}</span>
          {property.furniture_availability && (
            <span className={styles.propertyFurnished}>Furnished</span>
          )}
          {property.rating && (
            <span className={styles.propertyRating}>
              <FiStar className={styles.starIcon} />
              {property.rating}
            </span>
          )}
        </div>
        
        <div className={styles.propertyLocation}>
          <FiMapPin className={styles.locationIcon} />
          <span>{property.address}</span>
          {property.distanceFromCenter !== undefined && (
            <span className={styles.propertyDistance}>
              &nbsp;| {property.distanceFromCenter.toFixed(2)} km
            </span>
          )}
        </div>
        
        <p className={styles.propertyDescription}>
          {property.description && property.description.length > 100 
            ? `${property.description.substring(0, 100)}...` 
            : property.description}
        </p>
        
        <div className={styles.propertyFooter}>
          <Link 
            to={`/property/${property.place_id}`} 
            className={styles.viewDetailsButton}
          >
            View Details
          </Link>
        </div>
      </div>
    </div>
  );
};

export default PropertyCard;