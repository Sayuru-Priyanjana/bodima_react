import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import styles from './styles/AddPlaceForm.module.css';
import api from '../api/api';

// Fix for default marker icons
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Custom component to handle map clicks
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

const AddPlaceForm = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    place_name: '',
    location: '',
    address: '',
    rent: '',
    description: '',
    type: 'House',
    rooms: 1,
    furniture_availability: true,
    mobile: '',
  });
  
  const [mapCenter] = useState([6.9271, 79.8612]); // Default center (Colombo)
  const [selectedPosition, setSelectedPosition] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const user = JSON.parse(localStorage.getItem('bodima_user'));

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handlePositionSelect = (position) => {
    setSelectedPosition(position);
    setFormData(prev => ({
      ...prev,
      location: `${position.lat},${position.lng}`
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    if (!selectedPosition) {
      setError('Please select a location on the map');
      return;
    }
    
    if (!user?.id) {
      setError('User not authenticated. Please login.');
      return;
    }

    try {
      setLoading(true);
      
      const requestBody = {
        owner: {
          id: parseInt(user.id)
        },
        place_name: formData.place_name,
        longitude: selectedPosition.lng,
        latitude: selectedPosition.lat,
        address: formData.address,
        rent: parseFloat(formData.rent),
        description: formData.description,
        type: formData.type,
        rooms: parseInt(formData.rooms),
        furniture_availability: formData.furniture_availability,
        mobile: formData.mobile,
        views: 0
      };

      const response = await api.post('/places', requestBody);
      
      if (response.data && response.data.place_id) {
        navigate(`/add-images/${response.data.place_id}`);
      } else {
        throw new Error('Failed to add place: Invalid response');
      }
    } catch (error) {
      console.error('Error:', error);
      setError(error.response?.data?.message || error.message || 'Failed to add place');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1 className={styles.title}>Add New Property</h1>
        <p className={styles.subtitle}>Fill in the details of your property listing</p>
      </div>
      
      <form onSubmit={handleSubmit} className={styles.form}>
        <div className={styles.formRow}>
          <div className={styles.formGroup}>
            <label className={styles.label}>Property Name*</label>
            <input
              type="text"
              name="place_name"
              value={formData.place_name}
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
              value={formData.address}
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
              value={formData.rent}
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
              value={formData.type}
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
              value={formData.rooms}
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
              value={formData.mobile}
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
              checked={formData.furniture_availability}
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
            value={formData.description}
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

        <button 
          type="submit" 
          className={styles.submitButton}
          disabled={loading}
        >
          {loading ? 'Submitting...' : 'Submit Property'}
        </button>
      </form>
    </div>
  );
};

export default AddPlaceForm;