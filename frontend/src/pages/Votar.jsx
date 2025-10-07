import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Votar.css';

export default function Votar() {
  const { eleccionId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [candidatos, setCandidatos] = useState([]);
  const [eleccion, setEleccion] = useState(null);
  const [candidatoSeleccionado, setCandidatoSeleccionado] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState('');
  const [votoExitoso, setVotoExitoso] = useState(false);
  const [codigoVerificacion, setCodigoVerificacion] = useState('');
  const [mostrarConfirmacion, setMostrarConfirmacion] = useState(false);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    cargarCandidatos();
    verificarEstadoVoto();
  }, [eleccionId, user, navigate]);

  const cargarCandidatos = async () => {
    try {
      const response = await fetch(`http://127.0.0.1:3001/api/elecciones/${eleccionId}/candidatos/`);
      if (!response.ok) throw new Error('Error al cargar candidatos');
      const data = await response.json();
      setCandidatos(data.candidatos);
      
      const eleccionesResponse = await fetch('http://127.0.0.1:3001/api/elecciones/');
      const eleccionesData = await eleccionesResponse.json();
      const eleccionActual = eleccionesData.elecciones.find(e => e.id === parseInt(eleccionId));
      setEleccion(eleccionActual);
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  };

  const verificarEstadoVoto = async () => {
    try {
      const response = await fetch(`http://127.0.0.1:3001/api/verificar-voto/${user.id}/${eleccionId}/`);
      const data = await response.json();
      if (data.ha_votado) {
        setError('Ya has votado en esta elección');
      }
      if (!data.habilitado_para_votar) {
        setError('No estás habilitado para votar');
      }
      if (!data.eleccion_activa) {
        setError('Esta elección no está activa');
      }
    } catch (err) {
      console.error('Error verificando estado:', err);
    }
  };

  const handleVotar = async () => {
    if (!candidatoSeleccionado) {
      setError('Por favor selecciona un candidato');
      return;
    }

    setEnviando(true);
    setError('');

    try {
      const response = await fetch('http://127.0.0.1:3001/api/votar/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          usuario_id: user.id,
          candidato_id: candidatoSeleccionado,
          eleccion_id: parseInt(eleccionId)
        }),
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error);
      }

      setVotoExitoso(true);
      setCodigoVerificacion(data.codigo_verificacion);
    } catch (err) {
      setError(err.message);
    } finally {
      setEnviando(false);
      setMostrarConfirmacion(false);
    }
  };

  const confirmarVoto = () => {
    setMostrarConfirmacion(true);
  };

  const cancelarConfirmacion = () => {
    setMostrarConfirmacion(false);
  };

  const getCandidatoSeleccionado = () => {
    return candidatos.find(c => c.id === candidatoSeleccionado);
  };

  if (cargando) {
    return (
      <div className="votar-container">
        <div className="loading-screen">
          <div className="loading-spinner"></div>
          <h2>Cargando candidatos...</h2>
          <p>Preparando la interfaz de votación</p>
        </div>
      </div>
    );
  }

  if (error && !votoExitoso) {
    return (
      <div className="votar-container">
        <div className="error-screen">
          <div className="error-icon">⚠️</div>
          <h2>No es posible votar</h2>
          <p>{error}</p>
          <button onClick={() => navigate('/votacion')} className="volver-btn">
            Volver a Elecciones
          </button>
        </div>
      </div>
    );
  }

  if (votoExitoso) {
    const candidato = getCandidatoSeleccionado();
    return (
      <div className="votar-container">
        <div className="success-screen">
          <div className="success-animation">
            <div className="checkmark">✓</div>
          </div>
          <h1>¡Voto Registrado Exitosamente!</h1>
          <p className="success-subtitle">Tu participación ha sido registrada en el sistema</p>
          
          <div className="comprobante-card">
            <div className="comprobante-header">
              <h2>Comprobante de Voto</h2>
              <div className="comprobante-badge">Válido</div>
            </div>
            
            <div className="comprobante-body">
              <div className="comprobante-item">
                <span className="comprobante-label">Código de Verificación:</span>
                <span className="comprobante-value code">{codigoVerificacion}</span>
              </div>
              
              <div className="comprobante-item">
                <span className="comprobante-label">Elección:</span>
                <span className="comprobante-value">{eleccion?.nombre}</span>
              </div>
              
              <div className="comprobante-item">
                <span className="comprobante-label">Candidato:</span>
                <span className="comprobante-value candidate">{candidato?.nombres} {candidato?.apellidos}</span>
              </div>
              
              <div className="comprobante-item">
                <span className="comprobante-label">Partido:</span>
                <span className="comprobante-value">{candidato?.partido}</span>
              </div>
              
              <div className="comprobante-item">
                <span className="comprobante-label">Fecha y Hora:</span>
                <span className="comprobante-value">{new Date().toLocaleString('es-ES')}</span>
              </div>
            </div>
            
            <div className="comprobante-footer">
              <p>Guarda este comprobante para futuras referencias</p>
            </div>
          </div>

          <div className="action-buttons">
            <button 
              onClick={() => navigate('/votacion')} 
              className="btn-primary"
            >
              Volver a Elecciones
            </button>
            <button 
              onClick={() => window.print()} 
              className="btn-secondary"
            >
              Imprimir Comprobante
            </button>
          </div>
        </div>
      </div>
    );
  }

  const candidato = getCandidatoSeleccionado();

  return (
    <div className="votar-container">
      {/* Header */}
      <div className="votar-header">
        <button onClick={() => navigate('/votacion')} className="back-button">
          <span className="back-arrow">←</span>
          Volver a Elecciones
        </button>
        
        <div className="header-content">
          <div className="header-icon">🗳️</div>
          <div className="header-text">
            <h1>Proceso de Votación</h1>
            <p>Selecciona cuidadosamente tu candidato</p>
          </div>
        </div>
      </div>

      {/* Información de la Elección */}
      <div className="eleccion-info-card">
        <div className="eleccion-header">
          <h2>{eleccion?.nombre}</h2>
          <div className="eleccion-status active">En Progreso</div>
        </div>
        <p className="eleccion-descripcion">{eleccion?.descripcion}</p>
        <div className="eleccion-meta">
          <div className="meta-item">
            <span className="meta-icon">👤</span>
            <span>Votante: {user.nombres} {user.apellidos}</span>
          </div>
          <div className="meta-item">
            <span className="meta-icon">🆔</span>
            <span>DNI: {user.dni}</span>
          </div>
        </div>
      </div>

      {/* Lista de Candidatos */}
      <div className="candidatos-section">
        <div className="section-header">
          <h2>Selecciona tu Candidato</h2>
          <p>Haz clic en la tarjeta del candidato de tu preferencia</p>
        </div>

        <div className="candidatos-grid">
          {candidatos.map(candidato => (
            <div 
              key={candidato.id}
              className={`candidato-card ${candidatoSeleccionado === candidato.id ? 'seleccionado' : ''}`}
              onClick={() => setCandidatoSeleccionado(candidato.id)}
            >
              <div className="candidato-avatar">
                {candidato.nombres.charAt(0)}{candidato.apellidos.charAt(0)}
              </div>
              
              <div className="candidato-content">
                <div className="candidato-header">
                  <h3>{candidato.nombres} {candidato.apellidos}</h3>
                  <div className="selection-indicator">
                    <div className={`radio ${candidatoSeleccionado === candidato.id ? 'activo' : ''}`} />
                  </div>
                </div>
                
                <div className="candidato-partido">
                  <span className="partido-badge">{candidato.partido}</span>
                </div>
                
                <div className="candidato-propuesta">
                  <p>{candidato.propuesta}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Panel de Confirmación */}
      {candidatoSeleccionado && (
        <div className="selection-panel">
          <div className="selection-content">
            <div className="selected-candidate">
              <div className="candidate-avatar-small">
                {candidato.nombres.charAt(0)}{candidato.apellidos.charAt(0)}
              </div>
              <div className="candidate-details">
                <h4>Has seleccionado:</h4>
                <h3>{candidato.nombres} {candidato.apellidos}</h3>
                <p>{candidato.partido}</p>
              </div>
            </div>
            
            <button 
              onClick={confirmarVoto}
              disabled={enviando}
              className="confirm-button"
            >
              {enviando ? 'Procesando...' : 'Confirmar Voto'}
            </button>
          </div>
        </div>
      )}

      {/* Modal de Confirmación */}
      {mostrarConfirmacion && (
        <div className="modal-overlay">
          <div className="confirmation-modal">
            <div className="modal-header">
              <h3>Confirmar Voto</h3>
              <button onClick={cancelarConfirmacion} className="close-button">×</button>
            </div>
            
            <div className="modal-body">
              <div className="confirmation-warning">
                <div className="warning-icon">⚠️</div>
                <p>Esta acción no se puede deshacer</p>
              </div>
              
              <div className="candidate-confirmation">
                <div className="confirmation-avatar">
                  {candidato.nombres.charAt(0)}{candidato.apellidos.charAt(0)}
                </div>
                <div className="confirmation-details">
                  <h4>Vas a votar por:</h4>
                  <h3>{candidato.nombres} {candidato.apellidos}</h3>
                  <p>{candidato.partido}</p>
                </div>
              </div>
              
              <p className="confirmation-text">
                ¿Estás seguro de que deseas confirmar tu voto por este candidato?
              </p>
            </div>
            
            <div className="modal-actions">
              <button 
                onClick={cancelarConfirmacion}
                className="btn-cancel"
              >
                Cancelar
              </button>
              <button 
                onClick={handleVotar}
                disabled={enviando}
                className="btn-confirm"
              >
                {enviando ? 'Registrando voto...' : 'Sí, Confirmar Voto'}
              </button>
            </div>
          </div>
        </div>
      )}

      {error && (
        <div className="error-banner">
          <span className="error-icon">⚠️</span>
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}