import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import api from '../api/api';
import './EditPlaceForm.css';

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
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchPlace = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await api.get(`/places/${id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        
        const placeData = response.data;
        console.log('Fetched place:', placeData);
        
        setPlace(placeData);
        
        if (placeData.latitude && placeData.longitude) {
          setSelectedPosition({ lat: placeData.latitude, lng: placeData.longitude });
          setMapCenter([placeData.latitude, placeData.longitude]);
        }
        
        setLoading(false);
      } catch (err) {
        setError(err.message);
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
    
    if (!selectedPosition) {
      alert('Please select a location on the map');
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

      console.log("Submitting:", requestBody);

      await api.put(`/places`, requestBody, {
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}` 
        }
      });

      navigate('/my-places');
    } catch (error) {
      console.error('Error:', error);
      alert('Failed to update property');
    }
  };

  if (loading) return <div className="loading">Loading property details...</div>;
  if (error) return <div className="error">Error: {error}</div>;

  return (
    <div className="edit-place-container">
      <h1>Edit Property</h1>
      <form onSubmit={handleSubmit} className="edit-place-form">
        <div className="form-group">
          <label>Property Name*</label>
          <input
            type="text"
            name="place_name"
            value={place.place_name}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label>Select Location*</label>
          <div className="map-container">
            <MapContainer 
              center={mapCenter} 
              zoom={13} 
              style={{ height: '400px', width: '100%' }}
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
            <p className="location-info">
              Selected: {selectedPosition.lat.toFixed(6)}, {selectedPosition.lng.toFixed(6)}
            </p>
          ) : (
            <p className="location-hint">Click on the map to select a location</p>
          )}
        </div>

        <div className="form-group">
          <label>Address*</label>
          <input
            type="text"
            name="address"
            value={place.address}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Monthly Rent (LKR)*</label>
            <input
              type="number"
              name="rent"
              value={place.rent}
              onChange={handleChange}
              min="0"
              step="0.01"
              required
            />
          </div>
          <div className="form-group">
            <label>Property Type*</label>
            <select
              name="type"
              value={place.type}
              onChange={handleChange}
              required
            >
              <option value="House">House</option>
              <option value="Apartment">Apartment</option>
              <option value="Room">Room</option>
            </select>
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Number of Rooms*</label>
            <input
              type="number"
              name="rooms"
              min="1"
              value={place.rooms}
              onChange={handleChange}
              required
            />
          </div>
          <div className="form-group">
            <label>Contact Number*</label>
            <input
              type="tel"
              name="mobile"
              value={place.mobile}
              onChange={handleChange}
              required
            />
          </div>
        </div>

        <div className="form-group checkbox-group">
          <input
            type="checkbox"
            id="furniture"
            name="furniture_availability"
            checked={place.furniture_availability}
            onChange={handleChange}
          />
          <label htmlFor="furniture">Furniture Available</label>
        </div>

        <div className="form-group">
          <label>Description*</label>
          <textarea
            name="description"
            value={place.description}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-actions">
          <button type="button" className="cancel-button" onClick={() => navigate('/my-places')}>
            Cancel
          </button>
          <button type="submit" className="save-button">
            Save Changes
          </button>
        </div>
      </form>
    </div>
  );
};

export default EditPlaceForm;