
// src/pages/Inicio/Index.jsx

import React from "react";
import MainLayout from "../../layouts/MainLayout";
// 1. Import the banner image from your assets folder
import bannerImage from '../../assets/banner-hero-onpe.png';

const PaginaInicio = () => {
  return (
    <MainLayout>
      {/* 2. Add the <img> tag to display the banner */}
      {/* It's good practice to place it in a header or a specific div for styling */}
      <header className="inicio-header">
        <img 
          src={bannerImage} 
          alt="Banner de bienvenida" 
          className="hero-banner" 
        />
      </header>

      {/* Your existing content */}
      <div style={{ padding: '20px' }}>
        <h1>Bienvenido a la página de Inicio</h1>
        <p>Este es el contenido específico de la página de inicio.</p>
        <p>El Navbar de arriba es parte del layout, no de esta página.</p>
      </div>
    </MainLayout>
  );
};

export default PaginaInicio;