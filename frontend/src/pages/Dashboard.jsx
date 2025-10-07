// src/pages/Dashboard.jsx

import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useParties } from '../context/PartyContext.jsx';
import { useNavigate } from 'react-router-dom';
import './Dashboard.css';

export default function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { parties, addParty, updateParty, deleteParty } = useParties();

  const [partyName, setPartyName] = useState('');
  const [partyLogo, setPartyLogo] = useState(null);
  const [error, setError] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editingName, setEditingName] = useState('');
  
  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleCreateParty = (e) => {
    e.preventDefault();
    if (!partyName || !partyLogo) {
      setError('Both the name and logo are required.');
      return;
    }
    const newParty = { 
      id: Date.now(), 
      name: partyName, 
      logoUrl: URL.createObjectURL(partyLogo) 
    };
    addParty(newParty);
    setPartyName('');
    setPartyLogo(null);
    setError('');
    e.target.reset();
  };

  const handleDeleteParty = (idToDelete) => {
    if (window.confirm('Are you sure you want to delete this party?')) {
      deleteParty(idToDelete);
    }
  };

  const handleEditClick = (party) => {
    setEditingId(party.id);
    setEditingName(party.name);
  };
  
  const handleCancelEdit = () => {
    setEditingId(null);
    setEditingName('');
  };
  
  const handleUpdateParty = (e) => {
    e.preventDefault();
    if (!editingName) {
      alert("The party name cannot be empty.");
      return;
    }
    const originalParty = parties.find(p => p.id === editingId);
    updateParty({ id: editingId, name: editingName, logoUrl: originalParty.logoUrl });
    handleCancelEdit();
  };

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <h1>Panel de Administración</h1>
        <div>
          {user && <span>Bienvenido, {user.name || user.dni}</span>}
          <button onClick={handleLogout} className="logout-btn">Cerrar Sesión</button>
        </div>
      </header>

      <main className="dashboard-content">
          {user && user.role === 'admin' && (
    <div className="form-section">
      <h2>{editingId ? 'Modificar Partido Político' : 'Crear Nuevo Partido Político'}</h2>

      {editingId ? (
        <form onSubmit={handleUpdateParty}>
          <div className="input-group">
            <label htmlFor="editingName">Nuevo Nombre del Partido</label>
            <input 
              type="text" 
              id="editingName" 
              value={editingName}
              onChange={(e) => setEditingName(e.target.value)}
            />
          </div>
          <div className="form-buttons">
            <button type="button" onClick={handleCancelEdit} className="secondary-btn">Cancelar</button>
            <button type="submit" className="submit-btn">Guardar Cambios</button>
          </div>
        </form>
      ) : (
        <form onSubmit={handleCreateParty}>
          {error && <p className="error-message">{error}</p>}
          <div className="input-group">
            <label htmlFor="partyName">Nombre del Partido</label>
            <input 
              type="text" 
              id="partyName" 
              value={partyName}
              onChange={(e) => setPartyName(e.target.value)}
              placeholder="Ej: Partido Democrático"
            />
          </div>
          <div className="input-group">
            <label htmlFor="partyLogo">Logo del Partido</label>
            <input 
              type="file" 
              id="partyLogo" 
              accept="image/*"
              onChange={(e) => setPartyLogo(e.target.files[0])}
            />
          </div>
          <button type="submit" className="submit-btn">Crear Partido</button>
        </form>
      )}
    </div>
  )} 

        <div className="list-section">
          <h2>Partidos Políticos Registrados</h2>
          {parties.length === 0 ? (
            <p>Aún no hay partidos registrados.</p>
          ) : (
            <ul className="party-list">
              {parties.map(party => (
                <li key={party.id} className="party-item">
                  <img src={party.logoUrl} alt={`Logo de ${party.name}`} className="party-logo" />
                  <span className="party-name">{party.name}</span>
                  <div className="action-buttons">
                    <button onClick={() => handleEditClick(party)} className="edit-btn">Modificar</button>
                    <button onClick={() => handleDeleteParty(party.id)} className="delete-btn">Eliminar</button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </main>
    </div>
  );
}