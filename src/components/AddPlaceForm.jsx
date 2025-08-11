import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import './AddPlaceForm.css';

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
  
  const [mapCenter, setMapCenter] = useState([6.9271, 79.8612]); // Default center (Colombo)
  const [selectedPosition, setSelectedPosition] = useState(null);
  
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
    
    if (!selectedPosition) {
      alert('Please select a location on the map');
      return;
    }
    
    console.log(user)
    const token = localStorage.getItem('token');
    
    if (!user.id || !token) {
      alert('User not authenticated. Please login.');
      return;
    }

    try {
      const requestBody = {
        owner: {
          id: parseInt(user.id)
        },
        place_name: formData.place_name,
        location: formData.location,
        address: formData.address,
        rent: parseFloat(formData.rent),
        description: formData.description,
        type: formData.type,
        rooms: parseInt(formData.rooms),
        furniture_availability: formData.furniture_availability,
        mobile: formData.mobile,
        views: 0
      };

      const response = await fetch('http://localhost:8080/api/places', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(requestBody),
      });

      console.log(JSON.stringify(requestBody));
      console.log('Response status:', response.status);

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to add place');
      }

      const data = await response.json();
      navigate(`/add-images/${data.place_id}`);
    } catch (error) {
      console.error('Error:', error);
      alert(error.message || 'Failed to add place');
    }
  };

  return (
    <div className="add-place-container">
      <h1>Add New Property</h1>
      <form onSubmit={handleSubmit} className="place-form">
        <div className="form-group">
          <label>Property Name*</label>
          <input
            type="text"
            name="place_name"
            value={formData.place_name}
            onChange={handleChange}
            required
          />
        </div>


        <div className="form-group">
          <label>Address*</label>
          <input
            type="text"
            name="address"
            value={formData.address}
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
              value={formData.rent}
              onChange={handleChange}
              required
            />
          </div>
          <div className="form-group">
            <label>Property Type*</label>
            <select
              name="type"
              value={formData.type}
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
              value={formData.rooms}
              onChange={handleChange}
              required
            />
          </div>
          <div className="form-group">
            <label>Contact Number*</label>
            <input
              type="tel"
              name="mobile"
              value={formData.mobile}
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
            checked={formData.furniture_availability}
            onChange={handleChange}
          />
          <label htmlFor="furniture">Furniture Available</label>
        </div>

        <div className="form-group">
          <label>Description*</label>
          <textarea
            name="description"
            value={formData.description}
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


        <button type="submit" className="submit-btn">Submit Property</button>
      </form>
    </div>
  );
};

export default AddPlaceForm;