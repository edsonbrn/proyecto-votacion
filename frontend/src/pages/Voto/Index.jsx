// src/pages/Voto/Index.jsx

import React from 'react';
import { Link } from 'react-router-dom'; // 1. Import the Link component
import MainLayout from '../../layouts/MainLayout';

export default function VotoPage() {
  return (
    <MainLayout>
      <div style={{ padding: '50px', textAlign: 'center' }}>
        <h1>Voto Electrónico</h1>
        <p>Aquí encontrarás toda la información sobre el voto electrónico.</p>
        
        {/* 2. Add the Link component styled as a button */}
        <Link to="/login" className="btn-primary">
          Ir al Formulario de Votación
        </Link>

      </div>
    </MainLayout>
  );
}