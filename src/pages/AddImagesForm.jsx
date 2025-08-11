import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import styles from './styles/AddImagesForm.module.css';
import api from '../api/api';

const AddImagesForm = () => {
  const { placeId } = useParams();
  const navigate = useNavigate();
  const [imageLinks, setImageLinks] = useState(['']);
  const [primaryImageIndex, setPrimaryImageIndex] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLinkChange = (index, value) => {
    const newLinks = [...imageLinks];
    newLinks[index] = value;
    setImageLinks(newLinks);
  };

  const addMoreLink = () => {
    setImageLinks([...imageLinks, '']);
  };

  const removeLink = (index) => {
    if (imageLinks.length <= 1) return;
    const newLinks = imageLinks.filter((_, i) => i !== index);
    setImageLinks(newLinks);
    if (primaryImageIndex === index) {
      setPrimaryImageIndex(0);
    } else if (primaryImageIndex > index) {
      setPrimaryImageIndex(primaryImageIndex - 1);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    
    const token = localStorage.getItem('token');
    
    if (!token) {
      setError('User not authenticated. Please login.');
      setLoading(false);
      return;
    }

    try {
      // Filter out empty links
      const validLinks = imageLinks.filter(link => link.trim() !== '');
      
      if (validLinks.length === 0) {
        setError('Please add at least one image URL');
        setLoading(false);
        return;
      }
      
      const images = validLinks.map((link, index) => ({
        image_url: link,
        place: { place_id: parseInt(placeId) },
        is_primary: index === primaryImageIndex
      }));

      const response = await api.post('/images/bulk', images);
      
      if (response.status === 200) {
        navigate('/dashboard', { 
          state: { successMessage: 'Images added successfully!' } 
        });
      } else {
        throw new Error('Failed to add images');
      }
    } catch (error) {
      console.error('Error:', error);
      setError(error.response?.data?.message || error.message || 'Failed to add images');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1 className={styles.title}>Add Property Images</h1>
        <p className={styles.subtitle}>Upload images for your property listing</p>
        <p className={styles.propertyId}>Property ID: {placeId}</p>
      </div>
      
      <form onSubmit={handleSubmit} className={styles.form}>
        <div className={styles.imageGrid}>
          {imageLinks.map((link, index) => (
            <div key={index} className={styles.imageCard}>
              <div className={styles.inputGroup}>
                <label className={styles.label}>Image URL {index + 1}</label>
                <input
                  type="url"
                  value={link}
                  onChange={(e) => handleLinkChange(index, e.target.value)}
                  className={styles.input}
                  placeholder="https://example.com/image.jpg"
                />
              </div>
              
              <div className={styles.actions}>
                <button
                  type="button"
                  className={`${styles.primaryButton} ${primaryImageIndex === index ? styles.activePrimary : ''}`}
                  onClick={() => setPrimaryImageIndex(index)}
                >
                  {primaryImageIndex === index ? (
                    <>
                      <span className={styles.checkIcon}>✓</span> Primary
                    </>
                  ) : (
                    'Set as Primary'
                  )}
                </button>
                
                <button
                  type="button"
                  className={styles.removeButton}
                  onClick={() => removeLink(index)}
                  disabled={imageLinks.length <= 1}
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className={styles.buttonGroup}>
          <button 
            type="button" 
            className={styles.addButton}
            onClick={addMoreLink}
          >
            + Add More Images
          </button>
          
          <button 
            type="submit" 
            className={styles.submitButton}
            disabled={loading}
          >
            {loading ? 'Uploading Images...' : 'Submit Images'}
          </button>
        </div>
        
        {error && <div className={styles.error}>{error}</div>}
      </form>
    </div>
  );
};

export default AddImagesForm;