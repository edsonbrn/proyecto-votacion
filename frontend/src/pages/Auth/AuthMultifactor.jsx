// frontend/src/pages/Auth/AuthMultifactor.jsx
import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import * as faceapi from 'face-api.js';
import './AuthMultifactor.css';

export default function AuthMultifactor() {
  const navigate = useNavigate();
  const location = useLocation();
  const [currentStep, setCurrentStep] = useState(0);
  const [validationStatus, setValidationStatus] = useState({
    facial: null,
    fingerprint: null,
    dni: null,
  });
  const [isValidating, setIsValidating] = useState(false);

  const videoRef = useRef();
  const [modelsLoaded, setModelsLoaded] = useState(false);
  const [codigoBarras, setCodigoBarras] = useState('');
  const [imagenDNI, setImagenDNI] = useState(null);
  const [lectorConectado, setLectorConectado] = useState(false);

  const usuario = location.state?.usuario;

  const steps = [
    { id: 'facial', title: 'Reconocimiento Facial', icon: '👤', description: 'Captura tu rostro para verificar tu identidad' },
    { id: 'fingerprint', title: 'Huella Digital', icon: '🖐️', description: 'Escanea tu huella dactilar' },
    { id: 'dni', title: 'Código DNI', icon: '📄', description: 'Valida tu identidad con el código de barras de tu DNI' },
  ];

  useEffect(() => {
    if (!usuario) {
      navigate('/login');
      return;
    }
    cargarModelosFaciales();
    simularConexionLector();
  }, [usuario, navigate]);

  const cargarModelosFaciales = async () => {
    try {
      const MODEL_URL = 'https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights';
      await Promise.all([
        faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
        faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
        faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL),
      ]);
      setModelsLoaded(true);
    } catch (err) {
      console.error('Error cargando modelos:', err);
    }
  };

  const simularConexionLector = () => {
    setTimeout(() => {
      setLectorConectado(true);
    }, 1000);
  };

  const startVideo = () => {
    navigator.mediaDevices.getUserMedia({ 
      video: { 
        width: { ideal: 1280 },
        height: { ideal: 720 } 
      } 
    })
      .then(stream => {
        if (videoRef.current) videoRef.current.srcObject = stream;
      })
      .catch(err => {
        console.error("Error accediendo a la cámara:", err);
      });
  };

  const stopVideo = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      videoRef.current.srcObject.getTracks().forEach(track => track.stop());
    }
  };

  const handleStepComplete = (stepId, success) => {
    setValidationStatus(prev => ({
      ...prev,
      [stepId]: success,
    }));

    if (success) {
      if (currentStep < steps.length - 1) {
        setTimeout(() => {
          setCurrentStep(currentStep + 1);
          setIsValidating(false);
        }, 1000);
      } else {
        setTimeout(() => {
          navigate('/votacion', { 
            state: { 
              usuario: usuario,
              autenticacionCompleta: true
            }
          });
        }, 1500);
      }
    } else {
      setIsValidating(false);
    }
  };

  const startValidation = () => {
    setIsValidating(true);
    const currentStepData = steps[currentStep];
    
    switch(currentStepData.id) {
      case 'facial':
        startVideo();
        setTimeout(() => validarRostro(), 1000);
        break;
      case 'fingerprint':
        validarHuella();
        break;
      case 'dni':
        validarDNI();
        break;
      default:
        break;
    }
  };

  const validarRostro = async () => {
    if (!videoRef.current) {
      handleStepComplete('facial', false);
      return;
    }

    const detection = await faceapi.detectSingleFace(
      videoRef.current, 
      new faceapi.TinyFaceDetectorOptions()
    ).withFaceLandmarks().withFaceDescriptor();

    if (detection) {
      stopVideo();
      handleStepComplete('facial', true);
    } else {
      handleStepComplete('facial', false);
    }
  };

  const validarHuella = () => {
    setTimeout(() => {
      const success = Math.random() > 0.2;
      handleStepComplete('fingerprint', success);
    }, 2000);
  };

  const validarDNI = () => {
    if (!codigoBarras && !imagenDNI) {
      handleStepComplete('dni', false);
      return;
    }

    setTimeout(() => {
      const success = Math.random() > 0.2;
      handleStepComplete('dni', success);
    }, 1500);
  };

  const handleSubirDNI = (event) => {
    const file = event.target.files[0];
    if (file) {
      setImagenDNI(URL.createObjectURL(file));
    }
  };

  const allCompleted = Object.values(validationStatus).every(status => status === true);

  if (allCompleted) {
    return (
      <div className="multifactor-fullscreen">
        <div className="success-fullscreen">
          <div className="success-content">
            <div className="success-icon-large">✓</div>
            <h1 className="success-title-large">¡Validación Completa!</h1>
            <p className="success-text-large">
              Tu identidad ha sido verificada exitosamente
            </p>
            <button 
              className="continue-button"
              onClick={() => navigate('/votacion', { 
                state: { 
                  usuario: usuario,
                  autenticacionCompleta: true
                }
              })}
            >
              Continuar a Votación
            </button>
          </div>
        </div>
      </div>
    );
  }

  const currentStepData = steps[currentStep];

  return (
    <div className="multifactor-fullscreen">
      <div className="multifactor-layout">
        
        {/* Sidebar con progreso */}
        <div className="sidebar">
          <div className="sidebar-header">
            <h1>Verificación de Identidad</h1>
            <p>Validación Multifactor</p>
          </div>

          <div className="progress-steps">
            {steps.map((step, index) => (
              <div key={step.id} className="progress-step">
                <div className={`
                  step-indicator 
                  ${index < currentStep ? 'step-completed' : ''}
                  ${index === currentStep ? 'step-active' : ''}
                  ${validationStatus[step.id] === false ? 'step-failed' : ''}
                `}>
                  <span className="step-number">
                    {validationStatus[step.id] === true
                      ? '✓'
                      : validationStatus[step.id] === false
                      ? '✗'
                      : index + 1}
                  </span>
                </div>
                <div className="step-info">
                  <h3>{step.title}</h3>
                  <p>{step.description}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="user-info">
            <div className="user-avatar">
              {usuario.nombres.charAt(0)}{usuario.apellidos.charAt(0)}
            </div>
            <div className="user-details">
              <strong>{usuario.nombres} {usuario.apellidos}</strong>
              <span>DNI: {usuario.dni}</span>
            </div>
          </div>
        </div>

        {/* Contenido principal */}
        <div className="main-content">
          <div className="step-content">
            <div className="step-header">
              <div className="step-icon-large">
                <span>{currentStepData.icon}</span>
              </div>
              <h2>{currentStepData.title}</h2>
              <p>{currentStepData.description}</p>
            </div>

            <div className="validation-area">
              {/* Paso 1: Reconocimiento Facial */}
              {currentStep === 0 && (
                <div className="facial-validation">
                  <div className="webcam-fullscreen">
                    <video 
                      ref={videoRef} 
                      autoPlay 
                      muted 
                      className={`webcam-video-full ${isValidating ? 'webcam-active' : 'webcam-inactive'}`}
                    >
                      {!isValidating && (
                        <div className="webcam-placeholder-full">
                          <div className="placeholder-icon">📷</div>
                          <p>La cámara se activará cuando inicies la validación</p>
                          <p className="placeholder-hint">Asegúrate de tener buena iluminación y mirar directamente a la cámara</p>
                        </div>
                      )}
                    </video>
                  </div>
                </div>
              )}

              {/* Paso 2: Huella Digital */}
              {currentStep === 1 && (
                <div className="fingerprint-validation">
                  <div className="fingerprint-scanner-full">
                    <div className={`scanner-animation-full ${isValidating ? 'scanner-active' : ''}`}>
                      {!isValidating && (
                        <div className="scanner-placeholder-full">
                          <div className="placeholder-icon">👆</div>
                          <p>Coloca tu dedo en el lector cuando se active</p>
                        </div>
                      )}
                    </div>
                    {isValidating && (
                      <div className="scanner-instructions">
                        <p>Mantén tu dedo en el lector hasta que se complete la verificación</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Paso 3: Código DNI */}
              {currentStep === 2 && (
                <div className="dni-validation">
                  <div className="dni-options-full">
                    <div className="dni-option-full">
                      <div className="option-card">
                        <h3>📸 Subir imagen del DNI</h3>
                        <p>Toma una foto clara del código de barras de tu DNI</p>
                        <input 
                          type="file" 
                          accept="image/*"
                          onChange={handleSubirDNI}
                          className="file-input-full"
                          disabled={isValidating}
                        />
                        {imagenDNI && (
                          <div className="image-preview-full">
                            <img src={imagenDNI} alt="DNI Preview" />
                            <span>Imagen cargada correctamente</span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="option-divider">
                      <span>O</span>
                    </div>

                    <div className="dni-option-full">
                      <div className="option-card">
                        <h3>⌨️ Ingresar código manualmente</h3>
                        <p>Introduce el código de barras de tu DNI</p>
                        <input 
                          type="text"
                          placeholder="Ej: 12345678901234567890"
                          value={codigoBarras}
                          onChange={(e) => setCodigoBarras(e.target.value)}
                          className="code-input-full"
                          disabled={isValidating}
                        />
                        <p className="input-hint">El código suele tener entre 16 y 20 dígitos</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {validationStatus[currentStepData.id] === false && (
                <div className="error-fullscreen">
                  <span className="error-icon">⚠️</span>
                  <div className="error-content">
                    <h4>Validación fallida</h4>
                    <p>Por favor, inténtalo de nuevo. Asegúrate de seguir las instrucciones.</p>
                  </div>
                </div>
              )}
            </div>

            <div className="action-section">
              <button 
                className="validation-button-full"
                onClick={startValidation}
                disabled={
                  isValidating || 
                  (currentStep === 2 && !codigoBarras && !imagenDNI) ||
                  (currentStep === 0 && !modelsLoaded)
                }
              >
                {isValidating 
                  ? `Validando ${currentStepData.title.toLowerCase()}...` 
                  : validationStatus[currentStepData.id] === false
                    ? 'Reintentar Validación'
                    : `Iniciar Validación ${currentStepData.title}`
                }
              </button>

              <div className="status-summary">
                {steps.map((step) => (
                  <div key={step.id} className="status-item-full">
                    <span className={`status-badge ${
                      validationStatus[step.id] === true ? 'status-success' :
                      validationStatus[step.id] === false ? 'status-error' : 'status-pending'
                    }`}>
                      {validationStatus[step.id] === true ? '✓' :
                       validationStatus[step.id] === false ? '✗' : '○'}
                    </span>
                    <span>{step.title}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}