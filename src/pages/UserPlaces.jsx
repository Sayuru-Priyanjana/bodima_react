import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiEdit, FiTrash2, FiPlus } from 'react-icons/fi';
import api from '../api/api';
import styles from './styles/UserPlaces.module.css';

const UserPlaces = () => {
  const [places, setPlaces] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchUserPlaces = async () => {
      try {
        setLoading(true);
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

  if (loading) {
    return (
      <div className={styles.loadingContainer}>
        <div className={styles.loadingSpinner}></div>
        <p>Loading your properties...</p>
      </div>
    );
  }
  
  if (error) {
    return (
      <div className={styles.errorContainer}>
        <h2>Error Loading Properties</h2>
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
        <div className={styles.headerContent}>
          <h1 className={styles.title}>My Properties</h1>
          <button onClick={handleAddNew} className={styles.addButton}>
            <FiPlus className={styles.icon} /> 
            <span>Add New Property</span>
          </button>
        </div>
      </div>
      
      {places.length === 0 ? (
        <div className={styles.noProperties}>
          <div className={styles.emptyState}>
            <div className={styles.emptyIcon}>🏠</div>
            <h3>No Properties Listed</h3>
            <p>You haven't listed any properties yet. Start by adding your first property!</p>
            <button onClick={handleAddNew} className={styles.addPropertyButton}>
              List Your First Property
            </button>
          </div>
        </div>
      ) : (
        <div className={styles.propertiesGrid}>
          {places.map(place => (
            <div key={place.place_id} className={styles.propertyCard}>
              {place.placeImages && place.placeImages.length > 0 ? (
                <div className={styles.propertyImageContainer}>
                  <img 
                    src={place.placeImages[0].image_url} 
                    alt={place.place_name} 
                    className={styles.propertyImage}
                  />
                </div>
              ) : (
                <div className={styles.noImagePlaceholder}>
                  <div className={styles.placeholderIcon}>🏠</div>
                  <span>No Images</span>
                </div>
              )}
              
              <div className={styles.propertyDetails}>
                <div className={styles.propertyHeader}>
                  <h3 className={styles.propertyTitle}>{place.place_name}</h3>
                  <div className={styles.propertyPrice}>{formatPrice(place.rent)}</div>
                </div>
                
                <div className={styles.propertyMeta}>
                  <span className={styles.propertyType}>{place.type}</span>
                  <span className={styles.propertyRooms}>{place.rooms} {place.rooms > 1 ? 'Rooms' : 'Room'}</span>
                  {place.furniture_availability && (
                    <span className={styles.propertyFurnished}>Furnished</span>
                  )}
                </div>
                
                <div className={styles.propertyAddress}>
                  {place.address}
                </div>
                
                <div className={styles.propertyStatus}>
                  <span className={styles.views}>Views: {place.views}</span>
                  <span className={styles.createdDate}>
                    Listed: {new Date(place.created_at).toLocaleDateString()}
                  </span>
                </div>
                
                <div className={styles.propertyActions}>
                  <button 
                    onClick={() => handleEdit(place.place_id)} 
                    className={styles.editButton}
                  >
                    <FiEdit className={styles.actionIcon} /> 
                    <span>Edit</span>
                  </button>
                  <button 
                    onClick={() => handleDelete(place.place_id)} 
                    className={styles.deleteButton}
                  >
                    <FiTrash2 className={styles.actionIcon} /> 
                    <span>Delete</span>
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