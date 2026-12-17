import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import '../App.css';
import { API_URL } from '../config';

const ComparadorSimilitud = () => {
  const { folio } = useParams();
  const navigate = useNavigate();

  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [obraOriginal, setObraOriginal] = useState(null);
  const [similares, setSimilares] = useState([]);

  useEffect(() => {
    const cargar = async () => {
      setCargando(true);
      setError('');
      try {
        const resp = await fetch(API_URL + `obras/${folio}/similares`);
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

  // 👇 Función que crea el caso (recibe el "similar" por parámetro)
  const reportarPlagio = async (similar) => {
    try {
      const folioCaso = `CASO-${Date.now()}`;

      const resp = await fetch(API_URL + 'casos', {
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
      navigate('/casos');
    } catch (err) {
      alert(`No se pudo crear el caso: ${err.message}`);
    }
  };

  if (cargando) return <p className="comparador-msg">Cargando comparación...</p>;
  if (error) return <p className="comparador-msg comparador-error">⚠️ {error}</p>;
  if (!obraOriginal) return <p className="comparador-msg">Obra no encontrada.</p>;

  return (
    <div className="comparador-container">
      <h2 className="comparador-titulo">Comparador de Similitud</h2>

      <div className="tarjeta-original">
        <h3>Obra original</h3>
        {obraOriginal.rutaArchivo && (
          <img
            src={API_URL + `${obraOriginal.rutaArchivo}`}
            alt={`Obra original: ${obraOriginal.titulo}`} 
            className="comparador-img"
          />
        )}
        <p><strong>Folio:</strong> {obraOriginal.folio}</p>
        <p><strong>Título:</strong> {obraOriginal.titulo}</p>
        <p><strong>Categoría:</strong> {obraOriginal.categoria}</p>
        <p><strong>Autor:</strong> {obraOriginal.autor}</p>
        <p><strong>Descripción:</strong> {obraOriginal.descripcion || '(Sin descripción)'}</p>
      </div>

      <h3 className="comparador-subtitulo">Posibles coincidencias</h3>

      {similares.length === 0 && (
        <p className="comparador-msg">No hay otras obras para comparar.</p>
      )}

      <div className="comparador-grid">
        {similares.map((similar) => (
          <div key={similar.folio} className="tarjeta-similar">
            {similar.rutaArchivo && (
              <img
                src={API_URL + `${similar.rutaArchivo}`}
                alt={`Posible coincidencia: ${similar.titulo}`}
                className="comparador-img"
              />
            )}
            <p><strong>Folio:</strong> {similar.folio}</p>
            <p><strong>Título:</strong> {similar.titulo}</p>
            <p><strong>Categoría:</strong> {similar.categoria}</p>
            <p><strong>Autor:</strong> {similar.autor}</p>
            <p><strong>Descripción:</strong> {similar.descripcion || '(Sin descripción)'}</p>

            <div className="medidor">
              <div
                className="medidor-relleno"
                style={{
                  width: `${similar.porcentajeSimilitud}%`,
                  backgroundColor:
                    similar.porcentajeSimilitud > 70 ? '#EF4444' :
                    similar.porcentajeSimilitud >= 40 ? '#F59E0B' : '#10B981'
                }}
              />
            </div>
            <p className="medidor-texto">{similar.porcentajeSimilitud}% de similitud</p>

            {/* 👇 El botón va DENTRO del .map, así "similar" existe */}
            {similar.porcentajeSimilitud > 70 && (
              <button
                className="btn-reportar"
                onClick={() => reportarPlagio(similar)}
              >
                ⚠️ Reportar como plagio
              </button>
            )}
          </div>
        ))}
      </div>

      <button className="btn-volver" onClick={() => navigate(-1)}>
        ← Volver
      </button>
    </div>
  );
};

export default ComparadorSimilitud;