// src/App.jsx
import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, BrowserRouter } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';

import './App.css';
import ProtectedRoute from './components/ProtectedRoute';
import AddPlaceForm from './pages/AddPlaceForm';
import AddImagesForm from './pages/AddImagesForm';
import PropertyDetails from './pages/PropertyDetails';
import UserPlaces from './pages/UserPlaces';
import EditPlaceForm from './pages/EditPlaceForm';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userType, setUserType] = useState('');

  const handleLogin = (token, userType) => {
    localStorage.setItem('token', token);
    setIsAuthenticated(true);
    setUserType(userType);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    setIsAuthenticated(false);
    setUserType('');
  };

  return (
        <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        
        {/* Protected routes */}
        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/" element={<Dashboard />} />
           <Route path="/add-place" element={<AddPlaceForm />} />
          <Route path="/add-images/:placeId" element={<AddImagesForm />} />
          <Route path="/property/:id" element={<PropertyDetails />} />
          <Route path="/my-places" element={<UserPlaces />} />
          <Route path="/edit-place/:id" element={<EditPlaceForm />} />
        </Route>
      </Routes>
    </BrowserRouter>

  );
}

export default App;