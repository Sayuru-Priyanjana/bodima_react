import React from 'react';
import { FiMapPin, FiStar } from 'react-icons/fi';
import { Link } from 'react-router-dom';
import './PropertyCard.css';

const PropertyCard = ({ property }) => {
  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-LK', {
      style: 'currency',
      currency: 'LKR',
      minimumFractionDigits: 0
    }).format(price);
  };

  return (
    <div className="property-card">
      {property.placeImages && property.placeImages.length > 0 && (
        <div className="property-image-container">
          <img 
            src={property.placeImages[0].image_url} 
            alt={property.place_name} 
            className="property-image"
          />
        </div>
      )}
      <div className="property-details">
        <div className="property-header">
          <h3 className="property-title">{property.place_name}</h3>
          <div className="property-price">{formatPrice(property.rent)}</div>
        </div>
        <div className="property-meta">
          <span className="property-type">{property.type}</span>
          <span className="property-rooms">{property.rooms} {property.rooms > 1 ? 'Rooms' : 'Room'}</span>
          {property.furniture_availability && (
            <span className="property-furnished">Furnished</span>
          )}
        </div>
        <div className="property-location">
          <FiMapPin className="icon" />
          <span>{property.address}</span>
          {property.distanceFromCenter !== undefined && (
            <span className="property-distance">
              &nbsp;| {property.distanceFromCenter.toFixed(2)} km from center
            </span>
          )}
        </div>
        <p className="property-description">
          {property.description.length > 100 
            ? `${property.description.substring(0, 100)}...` 
            : property.description}
        </p>
        <div className="property-footer">
          <Link 
            to={`/property/${property.place_id}`} 
            className="view-details-button"
          >
            View Details
          </Link>
        </div>
      </div>
    </div>
  );
};

export default PropertyCard;