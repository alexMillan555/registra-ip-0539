import React from 'react';
import { getRol } from '../utils/sesion';

const GestionUsuarios = () => {
  const rol = getRol();

  if (rol !== 'Administrador') {
    return <p>No tienes permiso para ver esta página.</p>;
  }

  return (
    <div className="usuarios-container">
      <h2>Gestión de Usuarios</h2>
      <p>Aquí se administrarán los usuarios del sistema.</p>
      {/* Puedes listar usuarios de prueba o un formulario simple */}
    </div>
  );
};

export default GestionUsuarios;