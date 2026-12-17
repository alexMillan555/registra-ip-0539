import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import '../App.css';
import { API_URL } from '../config';

const Galeria = () => {
  const [obras, setObras] = useState([]);
  const [categoria, setCategoria] = useState('Todas');
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    const cargar = async () => {
      try {
        const resp = await fetch(API_URL + 'obras');
        const data = await resp.json();
        if (resp.ok) setObras(data.obras || []);
      } catch {}
      finally { setCargando(false); }
    };
    cargar();
  }, []);

  const categorias = ['Todas', ...new Set(obras.map(o => o.categoria).filter(Boolean))];
  const filtradas = categoria === 'Todas'
    ? obras
    : obras.filter(o => o.categoria === categoria);

  if (cargando) return <p className="galeria-msg">Cargando obras...</p>;

  return (
    <div className="galeria-container">
      <h2 className="galeria-titulo">Galería de Obras</h2>

      {/* Filtro por categoría */}
      <div className="galeria-filtro">
        <label htmlFor="filtro-categoria">Filtrar por categoría:</label>
        <select
          id="filtro-categoria"
          value={categoria}
          onChange={(e) => setCategoria(e.target.value)}
        >
          {categorias.map(c => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      </div>

      {filtradas.length === 0 ? (
        <p className="galeria-msg">No hay obras en esta categoría.</p>
      ) : (
        <div className="galeria-grid">
          {filtradas.map(obra => (
            <div key={obra.folio} className="galeria-card">
              {obra.rutaArchivo && (
                <img
                  src={API_URL + `${obra.rutaArchivo}`}
                  alt={`Obra ${obra.titulo} de ${obra.autor}`}
                  className="galeria-img"
                />
              )}
              <p><strong>{obra.titulo}</strong></p>
              <p className="galeria-meta">{obra.categoria} · {obra.autor}</p>
              <p className="galeria-folio">{obra.folio}</p>
              <Link
                to={`/comparador/${obra.folio}`}
                className="galeria-btn"
              >
                🔍 Comparar similitud
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Galeria;