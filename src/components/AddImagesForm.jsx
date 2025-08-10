import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import './AddImagesForm.css';

const AddImagesForm = () => {
  const { placeId } = useParams();
  const navigate = useNavigate();
  const [imageLinks, setImageLinks] = useState(['']);
  const [primaryImageIndex, setPrimaryImageIndex] = useState(0);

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
    const token = localStorage.getItem('token');
    
    if (!token) {
      alert('User not authenticated. Please login.');
      return;
    }

    try {
      const images = imageLinks
        .filter(link => link.trim() !== '')
        .map((link, index) => ({
          image_url: link,
          place: { place_id: parseInt(placeId) },
          is_primary: index === primaryImageIndex
        }));

      const response = await fetch('http://localhost:8080/api/images/bulk', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(images),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to add images');
      }

      alert('Images added successfully!');
      navigate('/dashboard');
    } catch (error) {
      console.error('Error:', error);
      alert(error.message || 'Failed to add images');
    }
  };

  return (
    <div className="add-images-container">
      <h1>Add Images for Property</h1>
      <p className="property-id">Property ID: {placeId}</p>
      
      <form onSubmit={handleSubmit} className="images-form">
        {imageLinks.map((link, index) => (
          <div key={index} className="image-link-group">
            <div className="link-input-container">
              <label>Image URL {index + 1}</label>
              <input
                type="url"
                value={link}
                onChange={(e) => handleLinkChange(index, e.target.value)}
                placeholder="https://example.com/image.jpg"
              />
            </div>
            <div className="link-actions">
              <button
                type="button"
                className={`primary-btn ${primaryImageIndex === index ? 'active' : ''}`}
                onClick={() => setPrimaryImageIndex(index)}
              >
                {primaryImageIndex === index ? 'Primary' : 'Set as Primary'}
              </button>
              <button
                type="button"
                className="remove-btn"
                onClick={() => removeLink(index)}
                disabled={imageLinks.length <= 1}
              >
                Remove
              </button>
            </div>
          </div>
        ))}

        <button type="button" className="add-more-btn" onClick={addMoreLink}>
          + Add More Images
        </button>

        <button type="submit" className="submit-btn">Submit Images</button>
      </form>
    </div>
  );
};

export default AddImagesForm;