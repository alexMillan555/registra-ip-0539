import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import '../App.css';

const ComparadorSimilitud = () => {
  const { folio } = useParams();          // viene de la URL /comparador/:folio
  const navigate = useNavigate();

  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [obraOriginal, setObraOriginal] = useState(null);
  const [similares, setSimilares] = useState([]);

  // ============================================================
  // Cargar datos del backend al montar o cambiar el folio
  // ============================================================
  useEffect(() => {
    const cargar = async () => {
      setCargando(true);
      setError('');
      try {
        const resp = await fetch(`http://localhost:4000/obras/${folio}/similares`);
        const data = await resp.json();
        if (!resp.ok) throw new Error(data.error || 'Error al cargar similitudes');
        setObraOriginal(data.obraOriginal);
        setSimilares(data.similares || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setCargando(false);
      }
    };
    if (folio) cargar();
  }, [folio]);

  // ============================================================
  // Color según el porcentaje (regla de la práctica)
  // ============================================================
  const colorPorcentaje = (p) => {
    if (p < 40) return '#10B981';   // verde
    if (p <= 70) return '#F59E0B';  // amarillo
    return '#EF4444';               // rojo
  };

  // Dentro de ComparadorSimilitud.jsx
const reportarPlagio = async (similar) => {
    try {
      // Generar folio personalizado: CASO-<timestamp>
      const folioCaso = `CASO-${Date.now()}`;
  
      const resp = await fetch('http://localhost:4000/casos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          folio: folioCaso,
          folioObraOriginal: obraOriginal.folio,
          folioObraSospechosa: similar.folio,
          porcentajeSimilitud: similar.porcentajeSimilitud
        })
      });
  
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || 'Error al crear el caso');
  
      alert(`Caso ${folioCaso} creado correctamente.`);
      navigate('/casos'); // ir al tablero Kanban
    } catch (err) {
      alert(`No se pudo crear el caso: ${err.message}`);
    }
  };

  // ============================================================
  // Render
  // ============================================================
  if (cargando) return <p className="comparador-msg">Cargando comparación...</p>;
  if (error) return <p className="comparador-msg comparador-error">⚠️ {error}</p>;
  if (!obraOriginal) return <p className="comparador-msg">Obra no encontrada.</p>;

  return (
    <div className="comparador-container">
      <h2 className="comparador-titulo">Comparador de Similitud</h2>

      {/* Obra original */}
      <div className="tarjeta-original">
        <h3>Obra original</h3>
        {obraOriginal.rutaArchivo && (
          <img
            src={`http://localhost:4000${obraOriginal.rutaArchivo}`}
            alt={obraOriginal.titulo}
            className="comparador-img"
          />
        )}
        <p><strong>Folio:</strong> {obraOriginal.folio}</p>
        <p><strong>Título:</strong> {obraOriginal.titulo}</p>
        <p><strong>Categoría:</strong> {obraOriginal.categoria}</p>
        <p><strong>Autor:</strong> {obraOriginal.autor}</p>
        <p><strong>Descripción:</strong> {obraOriginal.descripcion || '(Sin descripción)'}</p>
      </div>

      {/* Similares */}
      <h3 className="comparador-subtitulo">Posibles coincidencias</h3>

      {similares.length === 0 && (
        <p className="comparador-msg">No hay otras obras para comparar.</p>
      )}

      <div className="comparador-grid">
        {similares.map((s) => {
          const color = colorPorcentaje(s.porcentajeSimilitud);
          return (
            <div key={s.folio} className="tarjeta-similar">
              {s.rutaArchivo && (
                <img
                  src={`http://localhost:4000${s.rutaArchivo}`}
                  alt={s.titulo}
                  className="comparador-img"
                />
              )}
              <p><strong>Folio:</strong> {s.folio}</p>
              <p><strong>Título:</strong> {s.titulo}</p>
              <p><strong>Categoría:</strong> {s.categoria}</p>
              <p><strong>Autor:</strong> {s.autor}</p>
              <p><strong>Descripción:</strong> {s.descripcion || '(Sin descripción)'}</p>

              {/* Medidor de similitud */}
              <div className="medidor">
                <div
                  className="medidor-relleno"
                  style={{
                    width: `${s.porcentajeSimilitud}%`,
                    backgroundColor: color
                  }}
                />
              </div>
              <p className="medidor-texto" style={{ color }}>
                {s.porcentajeSimilitud}% de similitud
              </p>

              {/* Botón reportar solo si > 70% */}
              {s.porcentajeSimilitud > 70 && (
                  <button
                  className="btn-reportar"
                  onClick={() => reportarPlagio(similar)}
                >
                  ⚠️ Reportar como plagio
                </button>
              )}
            </div>
          );
        })}
      </div>

      <button className="btn-volver" onClick={() => navigate(-1)}>
        ← Volver
      </button>
    </div>
  );
};

export default ComparadorSimilitud;