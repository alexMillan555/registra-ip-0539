import React, { useEffect, useState } from 'react';
import '../App.css';
import { API_URL } from '../config';

const CentroNotificaciones = () => {
  const [notificaciones, setNotificaciones] = useState([]);
  const [noLeidas, setNoLeidas] = useState(0);
  const [cargando, setCargando] = useState(true);

  const cargar = async () => {
    try {
      const resp = await fetch(API_URL+'notificaciones');
      const data = await resp.json();
      if (resp.ok) {
        setNotificaciones(data.notificaciones || []);
        setNoLeidas(data.noLeidas || 0);
      }
    } catch {
      // silencioso para no interrumpir el polling
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargar();
    const id = setInterval(cargar, 10000); // cada 10 segundos
    return () => clearInterval(id);
  }, []);

  const marcarLeida = async (id) => {
    try {
      const resp = await fetch(API_URL + `notificaciones/${id}/leida`, {
        method: 'PATCH'
      });
      if (resp.ok) {
        setNotificaciones(prev =>
          prev.map(n => (n.id === id ? { ...n, leida: true } : n))
        );
        setNoLeidas(prev => Math.max(0, prev - 1));
      }
    } catch {
      // silencioso
    }
  };

  if (cargando) return <p className="notif-msg">Cargando notificaciones...</p>;

  return (
    <div className="notif-container">
      <h2 className="notif-titulo">
        Centro de Notificaciones
        {noLeidas > 0 && <span className="notif-badge">{noLeidas}</span>}
      </h2>

      {notificaciones.length === 0 ? (
        <p className="notif-msg">No hay notificaciones.</p>
      ) : (
        <ul className="notif-lista">
          {notificaciones.map(n => (
            <li
              key={n.id}
              className={`notif-item ${n.leida ? 'leida' : 'no-leida'}`}
            >
              <div className="notif-contenido">
                <p className="notif-mensaje">{n.mensaje}</p>
                <p className="notif-fecha">
                  {new Date(n.fecha).toLocaleString()}
                </p>
              </div>
              {!n.leida && (
                <button
                  className="btn-marcar-leida"
                  onClick={() => marcarLeida(n.id)}
                >
                  Marcar como leída
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default CentroNotificaciones;