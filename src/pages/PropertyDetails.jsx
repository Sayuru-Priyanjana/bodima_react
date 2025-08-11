import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FiMapPin, FiHome, FiStar, FiUser, FiPhone, FiDollarSign, FiLayers } from 'react-icons/fi';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import api from '../api/api';
import styles from './styles/PropertyDetails.module.css';

// Fix for default marker icons in Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const PropertyDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  useEffect(() => {
    const fetchProperty = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem('token');
        const response = await api.get(`/places/${id}`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        setProperty(response.data);
        setLoading(false);
      } catch (err) {
        setError(err.message);
        setLoading(false);
      }
    };

    fetchProperty();
  }, [id]);

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-LK', {
      style: 'currency',
      currency: 'LKR',
      minimumFractionDigits: 0
    }).format(price);
  };

  if (loading) {
    return (
      <div className={styles.container}>
        <div className={styles.loadingContainer}>
          <div className={styles.loadingSpinner}></div>
          <p>Loading property details...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.container}>
        <div className={styles.errorContainer}>
          <h2 className={styles.errorTitle}>Error Loading Property</h2>
          <p>{error}</p>
        </div>
      </div>
    );
  }

  if (!property) {
    return (
      <div className={styles.container}>
        <div className={styles.notFoundContainer}>
          <h2>Property Not Found</h2>
          <p>The requested property could not be found.</p>
          <button 
            className={styles.backButton}
            onClick={() => navigate('/')}
          >
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  let coordinates = [null, null];
  if (property.location) {
    coordinates = property.location.split(',').map(coord => parseFloat(coord.trim()));
  } else if (property.latitude && property.longitude) {
    coordinates = [parseFloat(property.latitude), parseFloat(property.longitude)];
  }

  // Helper function to validate coordinates
  function isValidLatLng(lat, lng) {
    if (lat === null || lng === null) return false;
    if (typeof lat !== 'number' || typeof lng !== 'number') return false;
    if (isNaN(lat) || isNaN(lng)) return false;
    if (lat < -90 || lat > 90) return false;
    if (lng < -180 || lng > 180) return false;
    return true;
  }

  const validCoords = isValidLatLng(coordinates[0], coordinates[1]);

  return (
    <div className={styles.container}>
      <div className={styles.propertyHeader}>
        <h1>{property.place_name}</h1>
        <div className={styles.priceBadge}>{formatPrice(property.rent)}</div>
      </div>

      {/* Image Gallery */}
      <div className={styles.imageGallery}>
        <div className={styles.mainImage}>
          {property.placeImages && property.placeImages.length > 0 ? (
            <img 
              src={property.placeImages[activeImageIndex].image_url} 
              alt={`${property.place_name} - ${activeImageIndex + 1}`}
            />
          ) : (
            <div className={styles.noImagePlaceholder}>
              <FiHome className={styles.icon} size={48} />
              <span>No images available</span>
            </div>
          )}
        </div>
        
        {property.placeImages && property.placeImages.length > 1 && (
          <div className={styles.thumbnailContainer}>
            {property.placeImages.map((image, index) => (
              <div 
                key={image.image_id} 
                className={`${styles.thumbnail} ${index === activeImageIndex ? styles.active : ''}`}
                onClick={() => setActiveImageIndex(index)}
              >
                <img src={image.image_url} alt={`Thumbnail ${index + 1}`} />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Property Content */}
      <div className={styles.propertyContent}>
        {/* Property Details */}
        <div className={styles.section}>
          <h2>
            <FiHome className={styles.icon} />
            Property Details
          </h2>
          
          <div className={styles.detailsGrid}>
            <div className={styles.detailItem}>
              <FiHome className={styles.icon} />
              <div className={styles.detailContent}>
                <span className={styles.label}>Type</span>
                <span className={styles.value}>{property.type}</span>
              </div>
            </div>
            
            <div className={styles.detailItem}>
              <FiLayers className={styles.icon} />
              <div className={styles.detailContent}>
                <span className={styles.label}>Rooms</span>
                <span className={styles.value}>{property.rooms}</span>
              </div>
            </div>
            
            <div className={styles.detailItem}>
              <FiStar className={styles.icon} />
              <div className={styles.detailContent}>
                <span className={styles.label}>Furniture</span>
                <span className={styles.value}>
                  {property.furniture_availability ? 'Available' : 'Not Available'}
                </span>
              </div>
            </div>
            
            <div className={styles.detailItem}>
              <FiMapPin className={styles.icon} />
              <div className={styles.detailContent}>
                <span className={styles.label}>Location</span>
                <span className={styles.value}>{property.address}</span>
              </div>
            </div>
            
            <div className={styles.detailItem}>
              <FiDollarSign className={styles.icon} />
              <div className={styles.detailContent}>
                <span className={styles.label}>Monthly Rent</span>
                <span className={styles.value}>{formatPrice(property.rent)}</span>
              </div>
            </div>
            
            <div className={styles.detailItem}>
              <FiUser className={styles.icon} />
              <div className={styles.detailContent}>
                <span className={styles.label}>Owner</span>
                <span className={styles.value}>{property.owner?.username || 'N/A'}</span>
              </div>
            </div>
            
            <div className={styles.detailItem}>
              <FiPhone className={styles.icon} />
              <div className={styles.detailContent}>
                <span className={styles.label}>Contact</span>
                <span className={styles.value}>{property.mobile}</span>
              </div>
            </div>
          </div>
        </div>


                {/* Location Section with Map */}
        <div className={styles.section}>
          <h2>
            <FiMapPin className={styles.icon} />
            Location
          </h2>
          
          <div className={styles.mapContainer}>
            {validCoords ? (
              <MapContainer 
                center={coordinates} 
                zoom={15} 
                style={{ height: '100%', width: '100%' }}
              >
                <TileLayer
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                />
                <Marker position={coordinates}>
                  <Popup>
                    <strong>{property.place_name}</strong><br />
                    {property.address}
                  </Popup>
                </Marker>
              </MapContainer>
            ) : (
              <div className={styles.invalidCoordsMessage}>
                <span>Location coordinates are missing or invalid. Map cannot be displayed.</span>
              </div>
            )}
          </div>
          
          {validCoords && (
            <div className={styles.coordinatesInfo}>
              <FiMapPin className={styles.icon} />
              <span>Coordinates: {coordinates[0].toFixed(6)}, {coordinates[1].toFixed(6)}</span>
            </div>
          )}
        </div>

        {/* Description Section */}
        <div className={styles.section}>
          <h2>Description</h2>
          <p>{property.description}</p>
        </div>



        {/* Action Buttons */}
        <div className={styles.actionButtons}>
          <button className={styles.contactButton}>
            Contact Owner
          </button>
          <button 
            className={styles.backButton}
            onClick={() => navigate(-1)}
          >
            Back to Listings
          </button>
        </div>
      </div>
    </div>
  );
};

export default PropertyDetails;