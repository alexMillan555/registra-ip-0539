import React from 'react';
import { Link } from 'react-router-dom';
import { getRol } from '../utils/sesion';
import BadgeNotificaciones from '../components/BadgeNotificaciones';
import '../App.css';

const Layout = ({ children }) => {
    
  const rol = getRol();
  const esModOAdmin = rol === 'Moderador' || rol === 'Administrador';
  const esAdmin = rol === 'Administrador';

  return (
      <div className="app-container">
        {/* ENCABEZADO */}
        <header className="app-header">
          <div className="header-logo">
            <span className="logo-icon">🔒</span>
            <h1 className="header-title">REGISTRA-IP</h1>
          </div>
          <nav className="header-nav">
          <Link to="/dashboard">Inicio</Link>
          {esModOAdmin && <Link to="/casos">Casos</Link>}
          {esAdmin && <Link to="/usuarios">Gestionar usuarios</Link>}
          <Link to="/notificaciones">🔔</Link>
          {/* <Link to="/notificaciones"> 🔔 <BadgeNotificaciones /></Link> */}
        </nav>
        </header>
  
        {/* CONTENIDO PRINCIPAL (Aquí se inyectan las otras vistas) */}
        <main className="app-main">
          {children}
        </main>
  
        {/* PIE DE PÁGINA (Opcional) */}
        <footer className="app-footer">
          <p>&copy; 2024 REGISTRA-IP. Todos los derechos reservados.</p>
        </footer>
      </div>
    );
  };
  
  export default Layout;