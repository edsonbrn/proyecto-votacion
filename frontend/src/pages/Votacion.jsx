import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import './Votacion.css';

export default function Votacion() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [elecciones, setElecciones] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [stats, setStats] = useState({
    totalElecciones: 0,
    activas: 0,
    finalizadas: 0
  });

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    cargarElecciones();
  }, [user, navigate]);

  const cargarElecciones = async () => {
    try {
      const response = await fetch('http://127.0.0.1:3001/api/elecciones/');
      if (!response.ok) throw new Error('Error al cargar elecciones');
      const data = await response.json();
      setElecciones(data.elecciones);
      
      // Calcular estadísticas
      const ahora = new Date();
      const activas = data.elecciones.filter(e => new Date(e.fecha_fin) > ahora).length;
      setStats({
        totalElecciones: data.elecciones.length,
        activas: activas,
        finalizadas: data.elecciones.length - activas
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  };

  const seleccionarEleccion = (eleccionId) => {
    navigate(`/votar/${eleccionId}`);
  };

  const formatFecha = (fecha) => {
    return new Date(fecha).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getEstadoEleccion = (fechaFin) => {
    const ahora = new Date();
    const fin = new Date(fechaFin);
    return fin > ahora ? 'Activa' : 'Finalizada';
  };

  const getDiasRestantes = (fechaFin) => {
    const ahora = new Date();
    const fin = new Date(fechaFin);
    const diffTime = fin - ahora;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays > 0 ? diffDays : 0;
  };

  if (cargando) {
    return (
      <div className="votacion-container">
        <div className="loading-screen">
          <div className="loading-spinner"></div>
          <h2>Cargando elecciones...</h2>
          <p>Estamos preparando todo para tu votación</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="votacion-container">
        <div className="error-screen">
          <div className="error-icon">⚠️</div>
          <h2>Error al cargar elecciones</h2>
          <p>{error}</p>
          <button onClick={cargarElecciones} className="retry-btn">
            Reintentar
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="votacion-container">
      {/* Header con gradiente */}
      <div className="votacion-header">
        <div className="header-content">
          <div className="header-text">
            <h1>Sistema de Votación Electrónica</h1>
            <p>Participa de manera segura y transparente en los procesos electorales</p>
          </div>
          <div className="header-graphic">
            <div className="graphic-icon">🗳️</div>
          </div>
        </div>
      </div>

      {/* Información del usuario */}
      <div className="user-profile-card">
        <div className="profile-header">
          <div className="avatar">
            {user.nombres.charAt(0)}{user.apellidos.charAt(0)}
          </div>
          <div className="profile-info">
            <h2>Bienvenido, {user.nombres} {user.apellidos}</h2>
            <div className="profile-details">
              <span className="detail-item">
                <strong>Email:</strong> {user.email}
              </span>
              <span className="detail-item">
                <strong>DNI:</strong> {user.dni}
              </span>
              <span className={`status-badge ${user.habilitado_para_votar ? 'status-active' : 'status-inactive'}`}>
                {user.habilitado_para_votar ? '✅ Habilitado para votar' : '❌ No habilitado'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Estadísticas */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon total">📊</div>
          <div className="stat-content">
            <h3>{stats.totalElecciones}</h3>
            <p>Total Elecciones</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon active">🟢</div>
          <div className="stat-content">
            <h3>{stats.activas}</h3>
            <p>Activas</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon finished">🔴</div>
          <div className="stat-content">
            <h3>{stats.finalizadas}</h3>
            <p>Finalizadas</p>
          </div>
        </div>
      </div>

      {/* Lista de elecciones */}
      <div className="elecciones-section">
        <div className="section-header">
          <h2>Elecciones Disponibles</h2>
          <p>Selecciona una elección para comenzar a votar</p>
        </div>

        {elecciones.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📭</div>
            <h3>No hay elecciones activas</h3>
            <p>Actualmente no hay procesos electorales disponibles. Vuelve más tarde.</p>
          </div>
        ) : (
          <div className="elecciones-grid">
            {elecciones.map(eleccion => {
              const estado = getEstadoEleccion(eleccion.fecha_fin);
              const diasRestantes = getDiasRestantes(eleccion.fecha_fin);
              
              return (
                <div key={eleccion.id} className="eleccion-card">
                  <div className="card-header">
                    <div className="eleccion-icon">🎯</div>
                    <div className="eleccion-status">
                      <span className={`status-tag ${estado === 'Activa' ? 'status-active' : 'status-finished'}`}>
                        {estado}
                      </span>
                      {estado === 'Activa' && (
                        <span className="days-remaining">
                          {diasRestantes} día{diasRestantes !== 1 ? 's' : ''} restante{diasRestantes !== 1 ? 's' : ''}
                        </span>
                      )}
                    </div>
                  </div>
                  
                  <div className="card-body">
                    <h3>{eleccion.nombre}</h3>
                    <p className="eleccion-desc">{eleccion.descripcion}</p>
                    
                    <div className="eleccion-meta">
                      <div className="meta-item">
                        <span className="meta-icon">📅</span>
                        <span className="meta-text">
                          Cierra: {formatFecha(eleccion.fecha_fin)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="card-footer">
                    <button 
                      onClick={() => seleccionarEleccion(eleccion.id)}
                      disabled={!user.habilitado_para_votar || estado !== 'Activa'}
                      className={`votar-btn ${estado === 'Activa' ? 'btn-primary' : 'btn-disabled'}`}
                    >
                      {!user.habilitado_para_votar ? 'No habilitado' :
                       estado !== 'Activa' ? 'Elección finalizada' :
                       'Ingresar a Votar'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Footer informativo */}
      <div className="info-footer">
        <div className="footer-content">
          <div className="footer-item">
            <div className="footer-icon">🔒</div>
            <div className="footer-text">
              <h4>Votación Segura</h4>
              <p>Tu voto está protegido con tecnología de encriptación avanzada</p>
            </div>
          </div>
          <div className="footer-item">
            <div className="footer-icon">👁️</div>
            <div className="footer-text">
              <h4>Transparencia Total</h4>
              <p>Proceso auditado y verificable en todo momento</p>
            </div>
          </div>
          <div className="footer-item">
            <div className="footer-icon">⚡</div>
            <div className="footer-text">
              <h4>Rápido y Simple</h4>
              <p>Vota en minutos desde cualquier dispositivo</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}