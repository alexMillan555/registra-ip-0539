// src/components/BadgeNotificaciones.jsx
import React, { useEffect, useState } from 'react';
import { API_URL } from '../config';

const BadgeNotificaciones = () => {
  const [noLeidas, setNoLeidas] = useState(0);

  useEffect(() => {
    const cargar = async () => {
      try {
        const r = await fetch(API_URL + 'notificaciones');
        const d = await r.json();
        if (r.ok) setNoLeidas(d.noLeidas || 0);
      } catch {
        // silencioso para no romper el polling
      }
    };

    cargar();
    const id = setInterval(cargar, 10000);
    return () => clearInterval(id);
  }, []);

  if (noLeidas === 0) return null;
  return <span className="notif-badge-menu">{noLeidas}</span>;
};

export default BadgeNotificaciones;