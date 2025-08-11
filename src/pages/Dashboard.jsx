import React, { useState, useEffect, useContext, useCallback } from 'react';
import { FiLogOut, FiHome, FiUser, FiSettings, FiHelpCircle, FiMapPin, FiPhone, FiMail, FiInstagram, FiTwitter, FiFacebook, FiStar } from 'react-icons/fi';
import { AuthContext } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import PropertyGrid from '../components/PropertyGrid';
import api from '../api/api';
import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import styles from '../pages/styles/Dashboard.module.css';
import Footer from '../components/Footer'; 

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
      className={styles.mapContainer}
    >
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
      />
      <LocationSelector setSearchCenter={setSearchCenter} />
      
      {/* Center marker with blue icon */}
      <Marker position={center} icon={blueIcon}>
        <Popup>
          <div className={styles.mapPopup}>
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
              <div className={styles.propertyPopup}>
                <h4>{property.place_name}</h4>
                <div className={styles.popupDetails}>
                  <p><FiMapPin /> {property.address}</p>
                  <p>Rent: LKR {property.rent.toLocaleString()}</p>
                  <p>Type: {property.type} | Rooms: {property.rooms}</p>
                  {property.distanceFromCenter && (
                    <p>Distance: {property.distanceFromCenter.toFixed(1)} km</p>
                  )}
                </div>
                <Link 
                  to={`/property/${property.place_id}`} 
                  className={styles.popupLink}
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

// Compact property card component for list view
const PropertyCard = ({ property }) => (
  
  <Link 
    to={`/property/${property.place_id}`}
    className={styles.propertyCard}
  >
    {property.placeImages[0] ? (
      <img 
        src={property.placeImages[0].image_url} 
        alt={property.place_name} 
        className={styles.propertyImage} 
      />
    ) : (
      <div className={styles.propertyImagePlaceholder}>
        <FiHome className={styles.icon} />
      </div>
    )}
    
    <div className={styles.propertyInfo}>
      <div className={styles.propertyHeader}>
        <h4 className={styles.propertyTitle}>{property.place_name}</h4>
        <div className={styles.propertyRating}>
          <FiStar className={styles.starIcon} />
          
        </div>
      </div>
      
      <p className={styles.propertyAddress}>
        <FiMapPin className={styles.iconSm} /> 
        {property.address.substring(0, 40)}{property.address.length > 40 ? '...' : ''}
      </p>
      
      <div className={styles.propertyDetails}>
        <span className={styles.propertyRent}>LKR {property.rent.toLocaleString()}</span>
        <span>•</span>
        <span>{property.rooms} {property.rooms > 1 ? 'Rooms' : 'Room'}</span>
        <span>•</span>
        <span>{property.distanceFromCenter ? `${property.distanceFromCenter.toFixed(1)} km` : 'Nearby'}</span>
      </div>
    </div>
  </Link>
);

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
      
      // Add mock images for demo
      const placesWithImages = response.data.map(place => ({
        ...place,
        image: place.image || 'https://placehold.co/600x400', 
      }));
      
      setPlaces(placesWithImages);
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
    <div className={styles.dashboardContainer}>
      <header className={styles.dashboardHeader}>
        <div className={styles.headerContent}>
          <div className={styles.logoContainer}>
            <div className={styles.logoIcon}>
              <FiHome className={styles.icon} />
            </div>
            <h1 className={styles.logoText}>Bodima</h1>
          </div>
          
          <div className={styles.headerActions}>
            <button className={`${styles.actionButton} ${styles.pulse}`}>
              <FiHelpCircle />
            </button>
            
            <button className={styles.actionButton}>
              <FiSettings />
            </button>
            
            <button onClick={handleLogout} className={styles.logoutButton}>
              <FiLogOut />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>
      
      <div className={styles.heroSection}>

        <div className={styles.heroContent}>
          <div className={styles.heroText}>
            <h2 className={styles.heroTitle}>Find Your Perfect Dormitory</h2>
            <p className={styles.heroSubtitle}>
              {userType === 'user' 
                ? "Browse hundreds of verified student accommodations near universities"
                : "Connect with thousands of students looking for quality housing"}
            </p>
            
            <div className={styles.heroStats}>
              <div className={styles.statItem}>
                <span className={styles.statNumber}>500+</span>
                <span className={styles.statLabel}>Dormitories</span>
              </div>
              <div className={styles.statItem}>
                <span className={styles.statNumber}>20+</span>
                <span className={styles.statLabel}>Universities</span>
              </div>
              <div className={styles.statItem}>
                <span className={styles.statNumber}>10K+</span>
                <span className={styles.statLabel}>Students</span>
              </div>
            </div>
          </div>
          <div className={styles.userWelcome}>
            <div className={styles.avatar}>
              <FiUser className={styles.userIcon} />
            </div>
            <div>
              <h3 className={styles.userGreeting}>Welcome, {user?.username}!</h3>
              <p className={styles.userStatus}>
                {userType === 'user' 
                  ? "Student looking for accommodation"
                  : "Property owner"}
              </p>
              <div className={styles.userStats}>
                <span><FiStar /> 4.8 Rating</span>
                <span>•</span>
                <span>Member since 2023</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <main className={styles.dashboardMain}>
        <div className={styles.dashboardCard}>


          <div className={styles.featuresGrid}>
            <Link
              to={userType === 'user' ? '/find-dorms' : '/add-place'}
              className={`${styles.featureCard} ${styles.cardHover}`}
            >
              <div className={`${styles.featureIcon} ${styles.iconPrimary}`}>
                <FiHome className={styles.icon} />
              </div>
              <h3>{userType === 'user' ? 'Find Dorms' : 'List Your Dorm'}</h3>
              <p>
                {userType === 'user'
                  ? 'Browse available dorms with filters to find your perfect match.'
                  : 'Create and manage your dorm listings to attract students.'}
              </p>
            </Link>
            
            <Link 
              to="/my-places" 
              className={`${styles.featureCard} ${styles.cardHover}`}
            >
              <div className={`${styles.featureIcon} ${styles.iconSecondary}`}>
                <FiSettings className={styles.icon} />
              </div>
              <h3>My Properties</h3>
              <p>
                Update your properties, preferences, and account settings.
              </p>
            </Link>
            
            <div className={`${styles.featureCard} ${styles.cardHover}`}>
              <div className={`${styles.featureIcon} ${styles.iconTertiary}`}>
                <FiHelpCircle className={styles.icon} />
              </div>
              <h3>Help & Support</h3>
              <p>
                Get assistance, read FAQs, or contact our support team.
              </p>
            </div>
          </div>

          <div className={styles.propertyListingSection}>
            <h2 className={styles.sectionTitle}>Available Properties Near You</h2>
            
            <div className={styles.filterControls}>
              <div className={styles.radiusControl}>
                <label htmlFor="radius-slider">Search Radius: <span className={styles.radiusValue}>{radius} km</span></label>
                <input
                  type="range"
                  id="radius-slider"
                  min="1"
                  max="100"
                  value={radius}
                  onChange={handleRadiusChange}
                  className={styles.radiusSlider}
                />
              </div>
              <div className={styles.locationInfo}>
                <p>Center: {searchCenter[0].toFixed(6)}, {searchCenter[1].toFixed(6)}</p>
              </div>
            </div>

            <div className={styles.mapAndListContainer}>
              <div className={styles.mapContainerWrapper}>
                <MapView 
                  properties={places} 
                  center={searchCenter} 
                  setSearchCenter={setSearchCenter}
                />
              </div>
              
              <div className={styles.propertyListContainer}>
                <div className={styles.propertyListHeader}>
                  <h3>{places.length} Properties Found</h3>
                  <span>Within {radius} km radius</span>
                </div>
                
                <div className={styles.propertyList}>
                  {loading ? (
                    <div className={styles.loading}>Loading properties...</div>
                  ) : error ? (
                    <div className={styles.error}>Error: {error}</div>
                  ) : places.length === 0 ? (
                    <div className={styles.noResults}>No properties found within the selected radius</div>
                  ) : (
                    places.map(property => (
                      <PropertyCard 
                        key={property.place_id} 
                        property={property} 
                      />
                    ))
                  )}
                </div>

              </div>    
            </div> 
            
          </div>


         

          <div className={styles.cardGrid}>
            <PropertyGrid properties={places}/>
          </div>


        </div>


        

                  


      </main>
      
      <Footer />
    </div>
  );
};

export default Dashboard;