// src/components/Footer.jsx

import React from 'react';
import './Footer.css'; 

// 1. Importa los íconos que necesitas de react-icons
import { FaFacebookF, FaTwitter, FaTiktok, FaInstagram, FaYoutube } from 'react-icons/fa';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-container">
        
        <div className="footer-column">
          <h4>Oficina central</h4>
          <p>Jr. Washington 1894, Cercado de Lima</p>
          <p>Lunes a viernes de 8:30 a. m. a 5:30 p. m.</p>
        </div>

        <div className="footer-column">
          <h4>Contáctanos:</h4>
          <p>informes@onpe.gob.pe</p>
          <p>(01) 4170630</p>
          <p>WhatsApp: 995 404 991</p>
        </div>

        <div className="footer-column">
          <h4>Síguenos:</h4>
          <div className="social-icons">
            {/* 2. Reemplaza los caracteres con los componentes de íconos */}
            <a href="https://www.facebook.com/" target="_blank" rel="noopener noreferrer" aria-label="Facebook">
              <FaFacebookF />
            </a>
            <a href="https://twitter.com/" target="_blank" rel="noopener noreferrer" aria-label="Twitter">
              <FaTwitter />
            </a>
            <a href="https://www.tiktok.com/" target="_blank" rel="noopener noreferrer" aria-label="TikTok">
              <FaTiktok />
            </a>
            <a href="https://www.instagram.com/" target="_blank" rel="noopener noreferrer" aria-label="Instagram">
              <FaInstagram />
            </a>
            <a href="https://www.youtube.com/" target="_blank" rel="noopener noreferrer" aria-label="Youtube">
              <FaYoutube />
            </a>
          </div>
        </div>

      </div>
    </footer>
  );
}