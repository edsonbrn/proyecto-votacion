// frontend/src/App.jsx

import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';

import { AuthProvider } from './context/AuthContext.jsx';
import { PartyProvider } from './context/PartyContext.jsx';

import AuthPage from './pages/Auth/Login.jsx';
import Dashboard from './pages/Dashboard.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import Inicio from './pages/Inicio/Index.jsx';
import Reglamento from './pages/Reglamento/Index.jsx';
import VotoPage from './pages/Voto/Index.jsx';

// Importa las nuevas páginas de votación
import Votacion from './pages/Votacion';
import Votar from './pages/Votar';

import AuthMultifactor from './pages/Auth/AuthMultifactor';

function App() {
  return (
    <AuthProvider>
      <PartyProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Inicio />} />
            <Route path="/reglamento" element={<Reglamento />} />
            <Route path="/votar" element={<VotoPage />} />
            <Route path="/login" element={<AuthPage />} />
            
            {/* Nuevas rutas de votación */}
            <Route 
              path="/votacion" 
              element={
                <ProtectedRoute>
                  <Votacion />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/votar/:eleccionId" 
              element={
                <ProtectedRoute>
                  <Votar />
                </ProtectedRoute>
              } 
            />
            
            {/* Ruta de Autenticación Multifactor - AGREGADA */}
            <Route 
              path="/multifactor" 
              element={
                <ProtectedRoute>
                  <AuthMultifactor />
                </ProtectedRoute>
              } 
            />
            
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute role="admin">
                  <Dashboard />
                </ProtectedRoute>
              }
            />
          </Routes>
        </BrowserRouter>
      </PartyProvider>
    </AuthProvider>
  );
}

export default App;