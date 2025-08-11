import React, { useState } from 'react';
import { FiEye, FiEyeOff, FiLock, FiMail } from 'react-icons/fi';
import { FcGoogle } from 'react-icons/fc';
import { Link, useNavigate } from 'react-router-dom'; 
import api from '../api/api';
import styles from './styles/Register.module.css';

const Login = ({ onLogin }) => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };
  

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const response = await api.post('/auth/login', {
        username: formData.email,
        password: formData.password,
      });

      // Store token in localStorage
      if (response.data && response.data.token && response.data.user) {
        localStorage.setItem('token', response.data.token);
        localStorage.setItem('bodima_user', JSON.stringify(response.data.user));
        onLogin && onLogin(response.data.token, response.data.user);
        
        navigate('/dashboard');
      } else {
        setError('Login failed. No token received.');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };
  
  const handleGoogleLogin = () => {
    setLoading(true);
    
    // Create a temporary window for OAuth flow
    const authWindow = window.open('about:blank', 'oauthWindow', 'width=500,height=600');
    
    // Listen for messages from the OAuth window
    const messageListener = (event) => {
      if (event.origin !== "http://localhost:8080") return;
      
      if (event.data.token && event.data.user) {
        window.removeEventListener('message', messageListener);
        authWindow.close();
        
        localStorage.setItem('token', event.data.token);
        localStorage.setItem('bodima_user', JSON.stringify(event.data.user));
        onLogin && onLogin(event.data.token, event.data.user);
        navigate('/dashboard');
        setLoading(false);
      }
    };
    
    window.addEventListener('message', messageListener);
    
    // Navigate the popup to the OAuth endpoint
    authWindow.location.href = 'http://localhost:8080/api/auth/oauth2/authorization/google';
  };

  return (
    <div className={styles.authContainer}>
      <div className={styles.authCard}>
        <div className={styles.authContent}>
          <div className={styles.authHeader}>
            <div className={styles.authIcon}>
              <FiLock className={styles.icon} />
            </div>
            <h1 className={styles.authTitle}>Welcome to Bodima</h1>
            <p className={styles.authSubtitle}>Sign in to find your perfect dorm</p>
          </div>
          
          {error && (
            <div className={styles.errorMessage}>
              <span>{error}</span>
            </div>
          )}
          
          <form onSubmit={handleSubmit} className={styles.authForm}>
            <div className={styles.formGroup}>
              <label className={styles.label}>Email</label>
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
              <label className={styles.label}>Password</label>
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
            
            <div className={styles.formOptions}>
              <div className={styles.rememberMe}>
                <input
                  id="remember"
                  type="checkbox"
                  className={styles.checkbox}
                />
                <label htmlFor="remember" className={styles.checkboxLabel}>
                  Remember me
                </label>
              </div>
              <Link to="#" className={styles.forgotPassword}>
                Forgot password?
              </Link>
            </div>
            
            <button
              type="submit"
              disabled={loading}
              className={`${styles.authButton} ${loading ? styles.loading : ''}`}
            >
              {loading ? (
                <span className={styles.buttonLoader}>
                  <span className={styles.spinner}></span>
                  Signing in...
                </span>
              ) : (
                'Sign in to your account'
              )}
            </button>
          </form>
          
          <div className={styles.divider}>
            <span>or</span>
          </div>
          
          <div className={styles.socialAuth}>
            <button
              onClick={handleGoogleLogin}
              className={styles.googleButton}
              disabled={loading}
            >
              <FcGoogle className={styles.googleIcon} />
              <span>Sign in with Google</span>
            </button>
          </div>
          
          <div className={styles.authFooter}>
            <p>
              Don't have an account?{' '}
              <Link to="/register" className={styles.authLink}>Register now</Link>
            </p>
            <p className={styles.copyright}>© {new Date().getFullYear()} Bodima. All rights reserved.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;