import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FiMapPin, FiHome, FiStar, FiUser, FiPhone, FiDollarSign, FiLayers } from 'react-icons/fi';
import axios from 'axios';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import './PropertyDetails.css';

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
        const token = localStorage.getItem('token');
        const response = await axios.get(`http://localhost:8080/api/places/${id}`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        console.log('Fetched property:', response.data);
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
    return <div className="loading-container">Loading property details...</div>;
  }

  if (error) {
    return <div className="error-container">Error: {error}</div>;
  }

  if (!property) {
    return <div className="not-found-container">Property not found</div>;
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
    <div className="property-details-container">
      <div className="property-header">
        <h1>{property.place_name}</h1>
        <div className="price-badge">{formatPrice(property.rent)}</div>
      </div>

      {/* Image Gallery */}
      <div className="image-gallery">
        <div className="main-image">
          {property.placeImages && property.placeImages.length > 0 ? (
            <img 
              src={property.placeImages[activeImageIndex].image_url} 
              alt={`${property.place_name} - ${activeImageIndex + 1}`}
            />
          ) : (
            <div className="no-image-placeholder">
              <FiHome className="icon" />
              <span>No images available</span>
            </div>
          )}
        </div>
        
        {property.placeImages && property.placeImages.length > 1 && (
          <div className="thumbnail-container">
            {property.placeImages.map((image, index) => (
              <div 
                key={image.image_id} 
                className={`thumbnail ${index === activeImageIndex ? 'active' : ''}`}
                onClick={() => setActiveImageIndex(index)}
              >
                <img src={image.image_url} alt={`Thumbnail ${index + 1}`} />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Property Details */}
      <div className="property-content">
        <div className="details-section">
          <h2>Property Details</h2>
          
          <div className="details-grid">
            <div className="detail-item">
              <FiHome className="icon" />
              <div>
                <span className="label">Type</span>
                <span className="value">{property.type}</span>
              </div>
            </div>
            
            <div className="detail-item">
              <FiLayers className="icon" />
              <div>
                <span className="label">Rooms</span>
                <span className="value">{property.rooms}</span>
              </div>
            </div>
            
            <div className="detail-item">
              <FiStar className="icon" />
              <div>
                <span className="label">Furniture</span>
                <span className="value">
                  {property.furniture_availability ? 'Available' : 'Not Available'}
                </span>
              </div>
            </div>
            
            <div className="detail-item">
              <FiMapPin className="icon" />
              <div>
                <span className="label">Location</span>
                <span className="value">{property.address}</span>
              </div>
            </div>
            
            <div className="detail-item">
              <FiDollarSign className="icon" />
              <div>
                <span className="label">Monthly Rent</span>
                <span className="value">{formatPrice(property.rent)}</span>
              </div>
            </div>
            
            <div className="detail-item">
              <FiUser className="icon" />
              <div>
                <span className="label">Owner</span>
                <span className="value">{property.owner.username}</span>
              </div>
            </div>
            
            <div className="detail-item">
              <FiPhone className="icon" />
              <div>
                <span className="label">Contact</span>
                <span className="value">{property.mobile}</span>
              </div>
            </div>


            


          </div>
        </div>

        {/* Description Section */}
        <div className="description-section">
          <h2>Description</h2>
          <p>{property.description}</p>
        </div>




         
 {/* Location Section with Map */}
<div className="location-section">
  <h2>Location</h2>
  <div className="map-container">
    {validCoords ? (
      <MapContainer 
        center={coordinates} 
        zoom={15} 
        style={{ height: '100%', width: '100%', borderRadius: '8px' }}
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
      <div className="invalid-coords-message">
        <span>Location coordinates are missing or invalid. Map cannot be displayed.</span>
      </div>
    )}
  </div>
  {validCoords && (
    <div className="coordinates-info">
      <FiMapPin className="icon" />
      <span>Coordinates: {coordinates[0].toFixed(6)}, {coordinates[1].toFixed(6)}</span>
    </div>
  )}
</div>






        {/* Action Buttons */}
        <div className="action-buttons">
          <button className="contact-button">
            Contact Owner
          </button>
          <button className="back-button" onClick={() => navigate(-1)}>
            Back to Listings
          </button>
        </div>
      </div>
    </div>
  );
};

export default PropertyDetails;