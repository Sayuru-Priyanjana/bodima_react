import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiEdit, FiTrash2, FiPlus } from 'react-icons/fi';
import api from '../api/api';
import './UserPlaces.css';

const UserPlaces = () => {
  const [places, setPlaces] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchUserPlaces = async () => {
      try {
        // Get current user ID from localStorage
        const user = JSON.parse(localStorage.getItem('bodima_user'));
        if (!user || !user.id) {
          throw new Error('User not authenticated');
        }
        
        const token = localStorage.getItem('token');
        const response = await api.get(`/places/user/${user.id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        
        setPlaces(response.data);
        setLoading(false);
      } catch (err) {
        setError(err.message);
        setLoading(false);
      }
    };

    fetchUserPlaces();
  }, []);

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-LK', {
      style: 'currency',
      currency: 'LKR',
      minimumFractionDigits: 0
    }).format(price);
  };

  const handleEdit = (placeId) => {
    navigate(`/edit-place/${placeId}`);
  };

  const handleDelete = async (placeId) => {
    if (window.confirm('Are you sure you want to delete this property?')) {
      try {
        const token = localStorage.getItem('token');
        await api.delete(`/places/${placeId}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        
        // Remove the deleted place from state
        setPlaces(places.filter(place => place.place_id !== placeId));
      } catch (err) {
        console.error('Error deleting property:', err);
        alert('Failed to delete property');
      }
    }
  };

  const handleAddNew = () => {
    navigate('/add-place');
  };

  if (loading) return <div className="loading">Loading your properties...</div>;
  if (error) return <div className="error">Error: {error}</div>;

  return (
    <div className="user-places-container">
      <div className="user-places-header">
        <h1>My Properties</h1>
        <button onClick={handleAddNew} className="add-button">
          <FiPlus /> Add New Property
        </button>
      </div>
      
      {places.length === 0 ? (
        <div className="no-properties">
          <p>You haven't listed any properties yet.</p>
          <button onClick={handleAddNew} className="add-button">
            List Your First Property
          </button>
        </div>
      ) : (
        <div className="properties-grid">
          {places.map(place => (
            <div key={place.place_id} className="property-card">
              {place.placeImages && place.placeImages.length > 0 ? (
                <div className="property-image-container">
                  <img 
                    src={place.placeImages[0].image_url} 
                    alt={place.place_name} 
                  />
                </div>
              ) : (
                <div className="no-image-placeholder">
                  <div className="placeholder-icon">🏠</div>
                  <span>No Images</span>
                </div>
              )}
              
              <div className="property-details">
                <div className="property-header">
                  <h3>{place.place_name}</h3>
                  <div className="property-price">{formatPrice(place.rent)}</div>
                </div>
                
                <div className="property-meta">
                  <span>{place.type}</span>
                  <span>{place.rooms} {place.rooms > 1 ? 'Rooms' : 'Room'}</span>
                  {place.furniture_availability && <span>Furnished</span>}
                </div>
                
                <div className="property-address">
                  {place.address}
                </div>
                
                <div className="property-status">
                  <span>Views: {place.views}</span>
                  <span>Listed on: {new Date(place.created_at).toLocaleDateString()}</span>
                </div>
                
                <div className="property-actions">
                  <button 
                    onClick={() => handleEdit(place.place_id)} 
                    className="edit-button"
                  >
                    <FiEdit /> Edit
                  </button>
                  <button 
                    onClick={() => handleDelete(place.place_id)} 
                    className="delete-button"
                  >
                    <FiTrash2 /> Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default UserPlaces;