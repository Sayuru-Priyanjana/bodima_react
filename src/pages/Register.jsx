import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiEye, FiEyeOff, FiLock, FiMail, FiPhone, FiUser } from 'react-icons/fi';
import { FcGoogle } from 'react-icons/fc';
import api from '../api/api';
import styles from './styles/Register.module.css';

const Register = ({ onLogin }) => {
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
        isUser: formData.is_user,
        mobile: formData.mobile
      });
      
      if (response.data && response.data.token && response.data.user) {
        localStorage.setItem('token', response.data.token);
        localStorage.setItem('bodima_user', JSON.stringify(response.data.user));
        onLogin && onLogin(response.data.token, response.data.user);
        
        navigate('/dashboard');
      } else {
        setError('Registration failed. No token received.');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };
  
  const handleGoogleRegister = () => {
    alert('Google registration would be implemented here');
  };

  return (
    <div className={styles.authContainer}>
      <div className={styles.authCard}>
        <div className={styles.authContent}>
          <div className={styles.authHeader}>
            <div className={styles.authIcon}>
              <FiUser className={styles.icon} />
            </div>
            <h1 className={styles.authTitle}>Create an Account</h1>
            <p className={styles.authSubtitle}>Join Bodima to find or list dorms</p>
          </div>
          
          {error && (
            <div className={styles.errorMessage}>
              <span>{error}</span>
            </div>
          )}
          
          <form onSubmit={handleSubmit} className={styles.authForm}>
            <div className={styles.formGroup}>
              <label className={styles.label}>Email *</label>
              <div className={styles.inputGroup}>
                <div className={styles.inputIcon}>
                  <FiMail />
                </div>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="your@email.com"
                  className={styles.input}
                  required
                />
              </div>
            </div>
            
            <div className={styles.formGroup}>
              <label className={styles.label}>Password *</label>
              <div className={styles.inputGroup}>
                <div className={styles.inputIcon}>
                  <FiLock />
                </div>
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                  className={styles.input}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className={styles.passwordToggle}
                >
                  {showPassword ? <FiEyeOff /> : <FiEye />}
                </button>
              </div>
            </div>
            
            <div className={styles.formGroup}>
              <label className={styles.label}>Mobile (optional)</label>
              <div className={styles.inputGroup}>
                <div className={styles.inputIcon}>
                  <FiPhone />
                </div>
                <input
                  type="tel"
                  name="mobile"
                  value={formData.mobile}
                  onChange={handleChange}
                  placeholder="+94 123 456 789"
                  className={styles.input}
                />
              </div>
            </div>
            
            <div className={styles.formGroup}>
              <label className={styles.label}>Register as</label>
              <div className={styles.userTypeButtons}>
                <button
                  type="button"
                  onClick={() => handleUserTypeChange(true)}
                  className={`${styles.userTypeButton} ${formData.is_user ? styles.active : ''}`}
                >
                  Student
                </button>
                <button
                  type="button"
                  onClick={() => handleUserTypeChange(false)}
                  className={`${styles.userTypeButton} ${!formData.is_user ? styles.active : ''}`}
                >
                  Dorm Owner
                </button>
              </div>
            </div>
            
            <button
              type="submit"
              disabled={loading}
              className={`${styles.authButton} ${loading ? styles.loading : ''}`}
            >
              {loading ? (
                <span className={styles.buttonLoader}>
                  <span className={styles.spinner}></span>
                  Creating account...
                </span>
              ) : (
                'Create Account'
              )}
            </button>
          </form>
          
          <div className={styles.divider}>
            <span>or</span>
          </div>
          
          <div className={styles.socialAuth}>
            <button
              onClick={handleGoogleRegister}
              className={styles.googleButton}
            >
              <FcGoogle className={styles.googleIcon} />
              <span>Sign up with Google</span>
            </button>
          </div>
          
          <div className={styles.authFooter}>
            <p>
              Already have an account?{' '}
              <Link to="/login" className={styles.authLink}>Sign in</Link>
            </p>
            <p className={styles.copyright}>© {new Date().getFullYear()} Bodima. All rights reserved.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;