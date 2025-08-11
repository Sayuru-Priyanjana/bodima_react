import React, { useState, useEffect, useContext, useCallback } from 'react';
import { FiLogOut, FiHome, FiUser, FiSettings, FiHelpCircle, FiMapPin } from 'react-icons/fi';
import { AuthContext } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import PropertyGrid from './PropertyGrid';
import api from '../api/api';
import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import './Dashboard.css';

// Custom icons
const blueIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

const redIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

// Custom component to handle location selection
const LocationSelector = ({ setSearchCenter }) => {
  const map = useMapEvents({
    click(e) {
      setSearchCenter([e.latlng.lat, e.latlng.lng]);
    },
  });
  return null;
};

const MapView = ({ properties, center, setSearchCenter }) => {
  return (
    <MapContainer 
      center={center} 
      zoom={13} 
      style={{ height: '100%', width: '100%', borderRadius: '8px' }}
    >
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      />
      <LocationSelector setSearchCenter={setSearchCenter} />
      
      {/* Center marker with blue icon */}
      <Marker position={center} icon={blueIcon}>
        <Popup>
          <div className="map-popup">
            <h4>Search Center</h4>
            <p>Coordinates: {center[0].toFixed(6)}, {center[1].toFixed(6)}</p>
          </div>
        </Popup>
      </Marker>
      
      {/* Property markers with red icons */}
      {properties.map(property => {
        const coords = property.location 
          ? property.location.split(',').map(Number)
          : [property.latitude, property.longitude];
        
        return (
          <Marker 
            key={property.place_id} 
            position={coords}
            icon={redIcon}
          >
            <Popup>
              <div className="property-popup">
                <h4>{property.place_name}</h4>
                <div className="popup-details">
                  <p><FiMapPin /> {property.address}</p>
                  <p>Rent: LKR {property.rent.toLocaleString()}</p>
                  <p>Type: {property.type} | Rooms: {property.rooms}</p>
                  {property.distanceFromCenter && (
                    <p>Distance: {property.distanceFromCenter.toFixed(1)} km</p>
                  )}
                </div>
                <Link 
                  to={`/property/${property.place_id}`} 
                  className="popup-link"
                >
                  View Full Details
                </Link>
              </div>
            </Popup>
          </Marker>
        );
      })}
    </MapContainer>
  );
};

const Dashboard = ({ userType, onLogout }) => {
  const { logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('bodima_user'));
  const [places, setPlaces] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchCenter, setSearchCenter] = useState([6.21995971200091, 80.26614975515342]);
  const [radius, setRadius] = useState(10); // Default 10km
  const [debounceTimer, setDebounceTimer] = useState(null);

  const fetchPlaces = useCallback(async (lat, lng, rad) => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await api.get(
        `/places/search/radius?lat=${lat}&lng=${lng}&radius=${rad}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setPlaces(response.data);
      console.log('Fetched places:', response.data);
      setLoading(false);
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  }, []);

  // Debounced search to avoid too many API calls
  useEffect(() => {
    if (debounceTimer) {
      clearTimeout(debounceTimer);
    }
    
    const timer = setTimeout(() => {
      fetchPlaces(searchCenter[0], searchCenter[1], radius);
    }, 500);
    
    setDebounceTimer(timer);
    
    return () => {
      if (debounceTimer) {
        clearTimeout(debounceTimer);
      }
    };
  }, [searchCenter, radius, fetchPlaces]);

  const handleLogout = () => {
    navigate('/login');
    logout();
  };

  const handleRadiusChange = (e) => {
    setRadius(parseInt(e.target.value));
  };

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <div className="header-content">
          <div className="logo-container">
            <div className="logo-icon">
              <FiHome className="icon" />
            </div>
            <h1>Bodima</h1>
          </div>
          
          <div className="header-actions">
            <button className="action-button">
              <FiHelpCircle />
            </button>
            
            <button className="action-button">
              <FiSettings />
            </button>
            
            <button onClick={handleLogout} className="logout-button">
              <FiLogOut />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>
      
      <main className="dashboard-main">
        <div className="dashboard-card">
          <div className="welcome-section">
            <div className="welcome-icon">
              <FiUser className="icon" />
            </div>
            <h2>Welcome, {user?.username}!</h2>
            <p>
              {userType === 'user' 
                ? "You're all set to find your perfect dorm! Start browsing available dorms now."
                : "Get started by listing your dorm properties and managing your listings."}
            </p>
          </div>
          
          <div className="features-grid">
            <Link
              to={userType === 'user' ? '/find-dorms' : '/add-place'}
              className="feature-card"
              style={{ textDecoration: 'none', color: 'inherit' }}
            >
              <div className="feature-icon">
                <FiHome className="icon" />
              </div>
              <h3>{userType === 'user' ? 'Find Dorms' : 'List Your Dorm'}</h3>
              <p>
                {userType === 'user'
                  ? 'Browse available dorms with filters to find your perfect match.'
                  : 'Create and manage your dorm listings to attract students.'}
              </p>
            </Link>
            
           
              <div className="feature-card">
                <Link to="/my-places" className="feature-card" style={{ textDecoration: 'none', color: 'inherit' }}>
                    <div className="feature-icon">
                      <FiSettings className="icon" />
                    </div>
                      <h3>My Properties</h3>
                      <p>
                    Update your properties, preferences, and account settings.
                      </p>
                </Link>
            </div>

              
            
            <div className="feature-card">
              <div className="feature-icon">
                <FiHelpCircle className="icon" />
              </div>
              <h3>Help & Support</h3>
              <p>
                Get assistance, read FAQs, or contact our support team.
              </p>
            </div>
          </div>

          <div className="property-listing-section">
            <h2 className="section-title">Available Properties</h2>
            
            <div className="filter-controls">
              <div className="radius-control">
                <label htmlFor="radius-slider">Search Radius: {radius} km</label>
                <input
                  type="range"
                  id="radius-slider"
                  min="1"
                  max="100"
                  value={radius}
                  onChange={handleRadiusChange}
                  className="radius-slider"
                />
              </div>
              <div className="location-info">
                <p>Center: {searchCenter[0].toFixed(6)}, {searchCenter[1].toFixed(6)}</p>
              </div>
            </div>

            <div className="map-and-list-container">
              <div className="map-container">
                <MapView 
                  properties={places} 
                  center={searchCenter} 
                  setSearchCenter={setSearchCenter}
                />
              </div>
              
              <div className="property-list-container">
                <PropertyGrid 
                  properties={places} 
                  loading={loading} 
                  error={error} 
                />
              </div>
            </div>
          </div>
        </div>
      </main>
      
      <footer className="dashboard-footer">
        <div className="footer-content">
          <p>© {new Date().getFullYear()} Bodima. All rights reserved.</p>
          <p>Find your perfect dorm with ease</p>
        </div>
      </footer>
    </div>
  );
};

export default Dashboard;