// src/components/ProtectedRoute.jsx

import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    // Si el usuario no está autenticado, lo redirige a la página de login.
    return <Navigate to="/login" />;
  }

  // Si está autenticado, muestra el componente que se le pasó (los children).
  return children;
};

export default ProtectedRoute;