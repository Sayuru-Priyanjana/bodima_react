// src/App.jsx
import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, BrowserRouter } from 'react-router-dom';
import Login from './components/Login';
import Register from './components/Register';
import Dashboard from './components/Dashboard';
import './App.css';
import ProtectedRoute from './components/ProtectedRoute';
import AddPlaceForm from './components/AddPlaceForm';
import AddImagesForm from './components/AddImagesForm';
import PropertyDetails from './components/PropertyDetails';
import UserPlaces from './components/UserPlaces';
import EditPlaceForm from './components/EditPlaceForm';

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