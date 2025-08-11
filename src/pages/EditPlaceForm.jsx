import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import api from '../api/api';
import styles from './styles/EditPlaceForm.module.css';

// Fix for default marker icons
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const LocationMarker = ({ position, setPosition }) => {
  useMapEvents({
    click(e) {
      setPosition(e.latlng);
    },
  });

  return position ? (
    <Marker position={position}>
      <Popup>Selected Location</Popup>
    </Marker>
  ) : null;
};

const EditPlaceForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [place, setPlace] = useState({
    place_id: null,
    place_name: '',
    latitude: null,
    longitude: null,
    address: '',
    rent: '',
    description: '',
    type: 'House',
    rooms: 1,
    furniture_availability: true,
    mobile: '',
    views: 0,
    created_at: '',
    updated_at: '',
    owner: null,
    placeImages: []
  });
  const [mapCenter, setMapCenter] = useState([6.9271, 79.8612]); // Default center (Colombo)
  const [selectedPosition, setSelectedPosition] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchPlace = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem('token');
        const response = await api.get(`/places/${id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        
        const placeData = response.data;
        setPlace(placeData);
        
        if (placeData.latitude && placeData.longitude) {
          const position = { lat: placeData.latitude, lng: placeData.longitude };
          setSelectedPosition(position);
          setMapCenter([placeData.latitude, placeData.longitude]);
        }
        
        setLoading(false);
      } catch (err) {
        setError(err.response?.data?.message || err.message || 'Failed to load property');
        setLoading(false);
      }
    };
    
    fetchPlace();
  }, [id]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setPlace(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handlePositionSelect = (position) => {
    setSelectedPosition(position);
    setPlace(prev => ({
      ...prev,
      latitude: position.lat,
      longitude: position.lng
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    
    if (!selectedPosition) {
      setError('Please select a location on the map');
      setSubmitting(false);
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const requestBody = {
        place_id: place.place_id,
        place_name: place.place_name,
        latitude: place.latitude,
        longitude: place.longitude,
        address: place.address,
        rent: parseFloat(place.rent),
        description: place.description,
        type: place.type,
        rooms: parseInt(place.rooms),
        furniture_availability: place.furniture_availability,
        mobile: place.mobile,
        views: place.views,
        created_at: place.created_at,
        updated_at: new Date().toISOString(),
        owner: place.owner,
        placeImages: place.placeImages
      };

      await api.put(`/places`, requestBody, {
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}` 
        }
      });

      navigate('/my-places', { 
        state: { successMessage: 'Property updated successfully!' } 
      });
    } catch (error) {
      console.error('Error:', error);
      setError(error.response?.data?.message || error.message || 'Failed to update property');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className={styles.loadingContainer}>
        <div className={styles.loadingSpinner}></div>
        <p>Loading property details...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className={styles.errorContainer}>
        <h2>Error Loading Property</h2>
        <p className={styles.errorText}>{error}</p>
        <button 
          className={styles.retryButton}
          onClick={() => window.location.reload()}
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1 className={styles.title}>Edit Property</h1>
        <p className={styles.subtitle}>Update your property listing details</p>
      </div>
      
      <form onSubmit={handleSubmit} className={styles.form}>
        <div className={styles.formRow}>
          <div className={styles.formGroup}>
            <label className={styles.label}>Property Name*</label>
            <input
              type="text"
              name="place_name"
              value={place.place_name}
              onChange={handleChange}
              className={styles.input}
              required
              placeholder="Enter property name"
            />
          </div>
          
          <div className={styles.formGroup}>
            <label className={styles.label}>Address*</label>
            <input
              type="text"
              name="address"
              value={place.address}
              onChange={handleChange}
              className={styles.input}
              required
              placeholder="Full address"
            />
          </div>
        </div>

        <div className={styles.formRow}>
          <div className={styles.formGroup}>
            <label className={styles.label}>Monthly Rent (LKR)*</label>
            <input
              type="number"
              name="rent"
              value={place.rent}
              onChange={handleChange}
              className={styles.input}
              required
              placeholder="Enter amount"
              min="0"
            />
          </div>
          
          <div className={styles.formGroup}>
            <label className={styles.label}>Property Type*</label>
            <select
              name="type"
              value={place.type}
              onChange={handleChange}
              className={styles.select}
              required
            >
              <option value="House">House</option>
              <option value="Apartment">Apartment</option>
              <option value="Room">Room</option>
              <option value="Hostel">Hostel</option>
            </select>
          </div>
        </div>

        <div className={styles.formRow}>
          <div className={styles.formGroup}>
            <label className={styles.label}>Number of Rooms*</label>
            <input
              type="number"
              name="rooms"
              min="1"
              value={place.rooms}
              onChange={handleChange}
              className={styles.input}
              required
            />
          </div>
          
          <div className={styles.formGroup}>
            <label className={styles.label}>Contact Number*</label>
            <input
              type="tel"
              name="mobile"
              value={place.mobile}
              onChange={handleChange}
              className={styles.input}
              required
              placeholder="e.g., +94 77 123 4567"
            />
          </div>
        </div>

        <div className={styles.formGroup}>
          <div className={styles.checkboxGroup}>
            <input
              type="checkbox"
              id="furniture"
              name="furniture_availability"
              checked={place.furniture_availability}
              onChange={handleChange}
              className={styles.checkbox}
            />
            <label htmlFor="furniture" className={styles.checkboxLabel}>
              Furniture Available
            </label>
          </div>
        </div>

        <div className={styles.formGroup}>
          <label className={styles.label}>Description*</label>
          <textarea
            name="description"
            value={place.description}
            onChange={handleChange}
            className={styles.textarea}
            required
            placeholder="Describe your property in detail..."
            rows="4"
          />
        </div>

        <div className={styles.formGroup}>
          <label className={styles.label}>Select Location*</label>
          <div className={styles.mapContainer}>
            <MapContainer 
              center={mapCenter} 
              zoom={13} 
              className={styles.map}
            >
              <TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              />
              <LocationMarker 
                position={selectedPosition} 
                setPosition={handlePositionSelect} 
              />
            </MapContainer>
          </div>
          {selectedPosition ? (
            <p className={styles.locationInfo}>
              Selected: {selectedPosition.lat.toFixed(6)}, {selectedPosition.lng.toFixed(6)}
            </p>
          ) : (
            <p className={styles.locationHint}>Click on the map to select a location</p>
          )}
        </div>

        {error && (
          <div className={styles.errorMessage}>
            {error}
          </div>
        )}

        <div className={styles.formActions}>
          <button 
            type="button" 
            className={styles.cancelButton}
            onClick={() => navigate('/my-places')}
            disabled={submitting}
          >
            Cancel
          </button>
          <button 
            type="submit" 
            className={styles.saveButton}
            disabled={submitting}
          >
            {submitting ? 'Saving Changes...' : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default EditPlaceForm;