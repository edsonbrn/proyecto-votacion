// src/pages/VotingPage/Index.jsx

import React, { useState } from 'react';
import { useParties } from '../../context/PartyContext.jsx';
import MainLayout from '../../layouts/MainLayout';
import './VotingPage.css';

export default function VotingPage() {
  const { parties } = useParties(); // Lee los partidos del contexto
  const [selectedPartyId, setSelectedPartyId] = useState(null);
  const [hasVoted, setHasVoted] = useState(false);

  const handleConfirmVote = () => {
    if (selectedPartyId) {
      console.log(`Voto emitido por el partido ID: ${selectedPartyId}`);
      setHasVoted(true);
    } else {
      alert("Por favor, selecciona un partido antes de confirmar.");
    }
  };

  return (
    <MainLayout>
      <div className="voting-container">
        <h1>Cédula de Votación Electrónica</h1>
        {hasVoted ? (
          <div className="vote-confirmation">
            <h2>¡Gracias por tu voto!</h2>
            <p>Tu voto ha sido registrado exitosamente.</p>
          </div>
        ) : (
          <>
            <p className="voting-instructions">Selecciona el partido de tu preferencia y presiona "Confirmar Voto".</p>
            <div className="party-grid">
              {parties.length > 0 ? (
                parties.map(party => (
                  <div 
                    key={party.id}
                    className={`party-card ${selectedPartyId === party.id ? 'selected' : ''}`}
                    onClick={() => setSelectedPartyId(party.id)}
                  >
                    <img src={party.logoUrl} alt={`Logo de ${party.name}`} />
                    <h3>{party.name}</h3>
                  </div>
                ))
              ) : (
                <p>No hay partidos políticos registrados para esta elección.</p>
              )}
            </div>
            <button 
              className="confirm-vote-btn" 
              onClick={handleConfirmVote}
              disabled={!selectedPartyId}
            >
              Confirmar Voto
            </button>
          </>
        )}
      </div>
    </MainLayout>
  );
}