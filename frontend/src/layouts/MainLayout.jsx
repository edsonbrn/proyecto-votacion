// src/layouts/MainLayout.jsx

import React from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer'; // 1. Importa el Footer
import './MainLayout.css'; // Si tienes estilos para el layout

const MainLayout = ({ children }) => {
  return (
    <div className="main-layout-container">
      <Navbar />

      <main>
        {children}
      </main>
      
      <Footer /> {/* 2. Añade el Footer al final */}
    </div>
  );
};

export default MainLayout;