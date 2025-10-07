// src/context/PartyContext.jsx

import React, { createContext, useState, useContext } from 'react';

const PartyContext = createContext();

export const useParties = () => {
  return useContext(PartyContext);
};

export const PartyProvider = ({ children }) => {
  const [parties, setParties] = useState([]);

  const addParty = (party) => {
    setParties(prev => [...prev, party]);
  };

  const updateParty = (updatedParty) => {
    setParties(prev => 
      prev.map(party =>
        party.id === updatedParty.id ? { ...party, name: updatedParty.name } : party
      )
    );
  };

  const deleteParty = (idToDelete) => {
    setParties(prev => prev.filter(party => party.id !== idToDelete));
  };

  const value = { parties, addParty, updateParty, deleteParty };

  return (
    <PartyContext.Provider value={value}>
      {children}
    </PartyContext.Provider>
  );
};