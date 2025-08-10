// src/components/Register.jsx
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiEye, FiEyeOff, FiLock, FiMail, FiPhone, FiUser } from 'react-icons/fi';
import { FcGoogle } from 'react-icons/fc';
import './Auth.css';
import api from '../api/api'

const Register = ({onLogin, onRegister }) => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    mobile: '',
    is_user: true,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };
  
  const handleUserTypeChange = (isUser) => {
    setFormData({ ...formData, is_user: isUser });
  };
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      const response = await api.post('/auth/register', {
        username: formData.email,
        password: formData.password,
        isUser:formData.is_user,
        mobile:formData.mobile
        
      });
      console.log('Register response:', response.data);

      
      if (response.data && response.data.token && response.data.user) {
        localStorage.setItem('token', response.data.token);
        localStorage.setItem('bodima_user', JSON.stringify(response.data.user));
        onLogin && onLogin(response.data.token, response.data.user);
        
        navigate('/dashboard');
      } else {
        setError('Login failed. No token received.');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Register failed');
    } finally {
      setLoading(false);
    }
  
  };
  
  const handleGoogleRegister = () => {
    alert('Google registration would be implemented here');
  };

  return (
    <div className="register-container">
      <div className="register-card">
        <div className="register-content">
          <div className="register-header">
            <div className="register-icon">
              <FiUser className="icon" />
            </div>
            <h1>Create an Account</h1>
            <p>Join Bodima to find or list dorms</p>
          </div>
          
          {error && (
            <div className="error-message">
              <span>{error}</span>
            </div>
          )}
          
          <form onSubmit={handleSubmit} className="register-form">
            <div className="form-group">
              <label>Email *</label>
              <div className="input-group">
                <div className="input-icon">
                  <FiMail />
                </div>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="your@email.com"
                  required
                />
              </div>
            </div>
            
            <div className="form-group">
              <label>Password *</label>
              <div className="input-group">
                <div className="input-icon">
                  <FiLock />
                </div>
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="password-toggle"
                >
                  {showPassword ? <FiEyeOff /> : <FiEye />}
                </button>
              </div>
            </div>
            
            <div className="form-group">
              <label>Mobile (optional)</label>
              <div className="input-group">
                <div className="input-icon">
                  <FiPhone />
                </div>
                <input
                  type="tel"
                  name="mobile"
                  value={formData.mobile}
                  onChange={handleChange}
                  placeholder="+94 123 456 789"
                />
              </div>
            </div>
            
            <div className="form-group">
              <label>Register as</label>
              <div className="user-type-buttons">
                <button
                  type="button"
                  onClick={() => handleUserTypeChange(true)}
                  className={`user-type-button ${formData.is_user ? 'active' : ''}`}
                >
                  Student
                </button>
                <button
                  type="button"
                  onClick={() => handleUserTypeChange(false)}
                  className={`user-type-button ${!formData.is_user ? 'active' : ''}`}
                >
                  Dorm Owner
                </button>
              </div>
            </div>
            
            <button
              type="submit"
              disabled={loading}
              className={`register-button ${loading ? 'loading' : ''}`}
            >
              {loading ? (
                <span className="button-loader">
                  <span className="spinner"></span>
                  Creating account...
                </span>
              ) : (
                'Create Account'
              )}
            </button>
          </form>
          
          <div className="social-register">
            <button
              onClick={handleGoogleRegister}
              className="google-button"
            >
              <FcGoogle className="google-icon" />
              Sign up with Google
            </button>
          </div>
          
          <div className="login-link">
            <p>
              Already have an account?{' '}
              <Link to="/login">Sign in</Link>
            </p>
          </div>
        </div>
        
        <div className="register-footer">
          <p>© {new Date().getFullYear()} Bodima. All rights reserved.</p>
        </div>
      </div>
    </div>
  );
};

export default Register;





