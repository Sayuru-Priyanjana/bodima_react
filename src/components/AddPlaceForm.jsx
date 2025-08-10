import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './AddPlaceForm.css';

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
  const user = JSON.parse(localStorage.getItem('bodima_user'));

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
   
    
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

        <div className="form-row">
          <div className="form-group">
            <label>Latitude*</label>
            <input
              type="number"
              step="any"
              name="latitude"
              value={formData.latitude}
              onChange={handleChange}
              required
            />
          </div>
          <div className="form-group">
            <label>Longitude*</label>
            <input
              type="number"
              step="any"
              name="longitude"
              value={formData.longitude}
              onChange={handleChange}
              required
            />
          </div>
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

        <button type="submit" className="submit-btn">Submit Property</button>
      </form>
    </div>
  );
};

export default AddPlaceForm;