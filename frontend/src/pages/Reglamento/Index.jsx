import React from "react";
import MainLayout from "../../layouts/MainLayout";

const PaginaReglamento = () => {
  return (
    // 1. Usas MainLayout como una etiqueta que envuelve todo
    <MainLayout>
      {/* 2. Todo lo que pongas aquí dentro será el 'children' que recibe MainLayout */}
      <div>
        <h1>¡Bienvenido a la página de Reglamento!</h1>
        
      </div>
    </MainLayout>
  );
};

export default PaginaReglamento;