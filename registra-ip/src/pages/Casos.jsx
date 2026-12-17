import React, { useEffect, useState } from 'react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import { useNavigate } from 'react-router-dom';
import { getRol } from '../utils/sesion';
import '../App.css';
import { API_URL } from '../config';

const COLUMNAS = [
  { id: 'Reportado', titulo: 'Reportado' },
  { id: 'En revisión', titulo: 'En revisión' },
  { id: 'Resuelto', titulo: 'Resuelto' }
];

const Casos = () => {
  const navigate = useNavigate();
  const rol = getRol();
  const esCreador = rol === 'Creador';

  const [casos, setCasos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [mensajeError, setMensajeError] = useState('');

  // Cargar casos al montar
  useEffect(() => {
    const cargar = async () => {
      try {
        const resp = await fetch(API_URL + 'casos');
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

    if (!destination) return;
    if (destination.droppableId === source.droppableId) return;

    const nuevoEstado = destination.droppableId;
    setMensajeError('');

    try {
      const resp = await fetch(API_URL + `casos/${draggableId}/estado`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'x-rol': rol
        },
        body: JSON.stringify({ nuevoEstado })
      });

      const data = await resp.json();

      if (resp.status === 403) {
        // 👇 Mensaje exacto para el entregable
        setMensajeError(data.error || 'Error 403. Como creador solo puedes ver los casos de plagio. No puedes modificarlos.');
        return; // no actualizamos estado local -> la tarjeta rebota
      }

      if (!resp.ok) {
        throw new Error(data.error || 'Transición inválida');
      }

      // Éxito: actualizar estado local
      setCasos(prev =>
        prev.map(c => (c.folio === draggableId ? data.caso : c))
      );
    } catch (err) {
      setMensajeError(err.message);
    }
  };

  if (cargando) return <p className="casos-msg">Cargando casos...</p>;
  if (error) return <p className="casos-msg casos-error">⚠️ {error}</p>;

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

      {/* Aviso de solo lectura para Creador (informativo, no bloquea el drag) */}
      {esCreador && (
        <p className="casos-solo-lectura">
          🔒 Modo solo lectura: como creador puedes ver los casos, pero no modificarlos.
        </p>
      )}

      {/* Mensaje de error 403 / transición inválida */}
      {mensajeError && (
        <div className="casos-error-403" role="alert">
            <p>⚠️ {mensajeError}</p>
            <button
            className="btn-volver-dashboard"
            onClick={() => navigate('/dashboard')}
            >
            ← Volver al Dashboard
            </button>
        </div>
        )}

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
                        <Draggable
                          key={caso.folio}
                          draggableId={caso.folio}
                          index={index}
                          // 👇 NO isDragDisabled: el Creador también puede arrastrar
                          // para que el backend devuelva 403 y se muestre el mensaje
                        >
                          {(prov) => (
                            <div
                              className="caso-card"
                              ref={prov.innerRef}
                              {...prov.draggableProps}
                              {...prov.dragHandleProps}
                            >
                              <p><strong>{caso.folio}</strong></p>
                              <p className="caso-folios">
                                  <strong>{caso.tituloObraOriginal || caso.folioObraOriginal}</strong>
                                  {' → '}
                                  <strong>{caso.tituloObraSospechosa || caso.folioObraSospechosa}</strong>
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