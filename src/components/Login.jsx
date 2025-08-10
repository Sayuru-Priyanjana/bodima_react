// src/components/Login.jsx
import React, { useState } from 'react';
import { FiEye, FiEyeOff, FiLock, FiMail, FiPhone, FiUser } from 'react-icons/fi';
import { FcGoogle } from 'react-icons/fc';
import api from '../api/api'
import { Link, useNavigate } from 'react-router-dom'; 


const Login = ({ onLogin }) => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
    const navigate = useNavigate(); // <-- add this
  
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
      setError(err.response?.data?.message || 'Login failed');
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
    <div className="login-container">
      <div className="login-card">
        <div className="login-content">
          <div className="login-header">
            <div className="login-icon">
              <FiLock className="icon" />
            </div>
            <h1>Welcome to Bodima</h1>
            <p>Sign in to find your perfect dorm</p>
          </div>
          
          {error && (
            <div className="error-message">
              <span>{error}</span>
            </div>
          )}
          
          <form onSubmit={handleSubmit} className="login-form">
            <div className="form-group">
              <label>Email</label>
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
                />
              </div>
            </div>
            
            <div className="form-group">
              <label>Password</label>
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
            
            <div className="form-options">
              <div className="remember-me">
                <input
                  id="remember"
                  type="checkbox"
                />
                <label htmlFor="remember">Remember me</label>
              </div>
              <Link to="#" className="forgot-password">
                Forgot password?
              </Link>
            </div>
            
            <button
              type="submit"
              disabled={loading}
              className={`login-button ${loading ? 'loading' : ''}`}
            >
              {loading ? (
                <span className="button-loader">
                  <span className="spinner"></span>
                  Signing in...
                </span>
              ) : (
                'Sign in to your account'
              )}
            </button>
          </form>
          
          <div className="social-login">
            <button
              onClick={handleGoogleLogin}
              className="google-button"
            >
              <FcGoogle className="google-icon" />
              Sign in with Google
            </button>
          </div>
          
          <div className="register-link">
            <p>
              Don't have an account?{' '}
              <Link to="/register">Register now</Link>
            </p>
          </div>
        </div>
        
        <div className="login-footer">
          <p>© {new Date().getFullYear()} Bodima. All rights reserved.</p>
        </div>
      </div>
    </div>
  );
};

export default Login;