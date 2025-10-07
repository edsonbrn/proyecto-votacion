// src/components/Navbar.jsx

import React from "react";
import { Link } from 'react-router-dom'; // 1. Importa el componente Link
import logo from "../assets/isologo.svg";
import "./Navbar.css"; 


export default function Navbar() {
  return (
    <nav className="navbar">
      <div className="nav-logo">
        {/* 2. El logo ahora es un Link que lleva a la página de inicio */}
        <Link to="/">
          <img src={logo} alt="Logo" />
        </Link>
      </div>

      <ul className="nav-links">
        {/* 3. Reemplaza cada 'a' por 'Link' y 'href' por 'to' */}
        <li><Link to="/">INICIO</Link></li>
        <li><Link to="/reglamento">REGLAMENTO</Link></li>
        <li><Link to="/voto">VOTO ELECTRÓNICO</Link></li>
        <li><Link to="/contacto">CONTACTO</Link></li>
      </ul>
    </nav>
  );
}
