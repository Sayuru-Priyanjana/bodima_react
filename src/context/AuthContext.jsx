// src/context/AuthContext.jsx
import { createContext, useState, useEffect } from 'react';
import { getToken } from '../utils/auth';
import api from '../api/api';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // useEffect(() => {
  //   const loadUser = async () => {
  //     if (getToken()) {
  //       try {
  //         const response = await api.get('/auth/login');
  //         setUser(response.data);
  //       } catch (error) {
  //         console.error('Auto-login failed', error);
  //       }
  //     }
  //     setLoading(false);
  //   };
  //   loadUser();
  // }, []);

  const login = (token, userData) => {
    setToken(token);
    setUser(userData);
    
  };

  const logout = () => {
    removeToken();
    setUser(null);
    localStorage.removeItem('bodima_user');
    console.log("User logged out");
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );


  

};