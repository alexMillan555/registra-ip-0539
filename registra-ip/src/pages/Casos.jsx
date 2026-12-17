import React, { useEffect, useState } from 'react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { useNavigate } from 'react-router-dom';
import '../App.css';

const COLUMNAS = [
  { id: 'Reportado', titulo: 'Reportado' },
  { id: 'En revisión', titulo: 'En revisión' },
  { id: 'Resuelto', titulo: 'Resuelto' }
];

const Casos = () => {
  const navigate = useNavigate();
  const [casos, setCasos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  // Cargar casos al montar
  useEffect(() => {
    const cargar = async () => {
      try {
        const resp = await fetch('http://localhost:4000/casos');
        const data = await resp.json();
        if (!resp.ok) throw new Error(data.error || 'Error al cargar casos');
        setCasos(data.casos || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setCargando(false);
      }
    };
    cargar();
  }, []);

  // Calcular tiempo en estado actual
  const tiempoEnEstado = (fechaISO) => {
    if (!fechaISO) return '—';
    const ms = Date.now() - new Date(fechaISO).getTime();
    const min = Math.floor(ms / 60000);
    if (min < 60) return `${min} min`;
    const hrs = Math.floor(min / 60);
    if (hrs < 24) return `${hrs} h`;
    const dias = Math.floor(hrs / 24);
    return `${dias} d`;
  };

  // Manejar fin del drag
  const onDragEnd = async (result) => {
    const { destination, source, draggableId } = result;

    // Si no hay destino o es la misma columna, no hacer nada
    if (!destination) return;
    if (destination.droppableId === source.droppableId) return;

    const nuevoEstado = destination.droppableId;

    try {
      const resp = await fetch(`http://localhost:4000/casos/${draggableId}/estado`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nuevoEstado })
      });

      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error || 'Transición inválida');

      // Actualizar estado local con el caso devuelto
      setCasos(prev =>
        prev.map(c => (c.folio === draggableId ? data.caso : c))
      );
    } catch (err) {
      alert(`No se pudo mover: ${err.message}`);
      // Nota: al no actualizar el estado local, la tarjeta "rebota" a su columna
    }
  };

  if (cargando) return <p className="casos-msg">Cargando casos...</p>;
  if (error) return <p className="casos-msg casos-error">⚠️ {error}</p>;

  // ✅ CORRECCIÓN: Estado vacío global cuando no hay ningún caso
  if (casos.length === 0) {
    return (
      <div className="casos-container">
        {/* Botón para regresar al dashboard */}
        <div className="casos-acciones">
            <button
            className="btn-volver-dashboard"
            onClick={() => navigate('/dashboard')}
            >
            ← Volver al Dashboard
            </button>
        </div>
        <h2 className="casos-titulo">Casos de Plagio</h2>
        <div className="casos-vacio">
          <p className="casos-vacio-icono">📭</p>
          <p className="casos-vacio-texto">Sin casos reportados</p>
          <p className="casos-vacio-subtexto">
            Cuando reportes una obra como plagio desde el comparador, aparecerá aquí.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="casos-container">
      <h2 className="casos-titulo">Casos de Plagio</h2>

      {/* Botón para regresar al dashboard */}
      <div className="casos-acciones">
        <button
          className="btn-volver-dashboard"
          onClick={() => navigate('/dashboard')}
        >
          ← Volver al Dashboard
        </button>
      </div>

      {/* Si no hay casos en absoluto, mostrar mensaje */}
      {casos.length === 0 ? (
        <p className="casos-vacio">Sin casos reportados</p>
      ) : (
        <DragDropContext onDragEnd={onDragEnd}>
          <div className="casos-board">
            {COLUMNAS.map((col) => {
              const casosCol = casos.filter(c => c.estado === col.id);
              return (
                <Droppable droppableId={col.id} key={col.id}>
                  {(provided) => (
                    <div
                      className="casos-columna"
                      ref={provided.innerRef}
                      {...provided.droppableProps}
                    >
                      <h3 className="columna-titulo">
                        {col.titulo} <span className="columna-count">({casosCol.length})</span>
                      </h3>

                      {casosCol.length === 0 && (
                        <p className="columna-vacia">Sin casos</p>
                      )}

                      {casosCol.map((caso, index) => (
                        <Draggable key={caso.folio} draggableId={caso.folio} index={index}>
                          {(prov) => (
                            <div
                              className="caso-card"
                              ref={prov.innerRef}
                              {...prov.draggableProps}
                              {...prov.dragHandleProps}
                            >
                              <p><strong>{caso.folio}</strong></p>
                              <p className="caso-folios">
                                {caso.folioObraOriginal} → {caso.folioObraSospechosa}
                              </p>
                              <p className="caso-porcentaje">
                                Similitud: {caso.porcentajeSimilitud}%
                              </p>
                              <p className="caso-tiempo">
                                En este estado: {tiempoEnEstado(caso.fechaCambioEstado)}
                              </p>
                            </div>
                          )}
                        </Draggable>
                      ))}
                      {provided.placeholder}
                    </div>
                  )}
                </Droppable>
              );
            })}
          </div>
        </DragDropContext>
      )}
    </div>
  );
};

export default Casos;