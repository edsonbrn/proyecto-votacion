// frontend/src/pages/Auth/Login.jsx

import React, { useState, useRef, useEffect } from 'react';
import * as faceapi from 'face-api.js';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import './Login.css';
import imagenIlustrativa from '../../assets/imagen.svg';

export default function AuthPage() {
  const [isLoginView, setIsLoginView] = useState(true);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    nombres: '', apellidos: '', dni: '', codigoVerificador: '',
    grupoVotacion: '', fechaNacimiento: '', sexo: '', estadoCivil: '',
    email: '', password: '',
  });

  const [loginDni, setLoginDni] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [faceDescriptor, setFaceDescriptor] = useState(null);
  const [showLoginCamera, setShowLoginCamera] = useState(false);
  const videoRef = useRef();
  const [modelsLoaded, setModelsLoaded] = useState(false);

  // Load models from a remote URL
  useEffect(() => {
    const MODEL_URL = 'https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights';
    const loadModels = async () => {
      try {
        await Promise.all([
          faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
          faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
          faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL),
        ]);
        setModelsLoaded(true);
        console.log("Models loaded successfully from URL!");
      } catch (err) {
        setError("No se pudieron cargar los modelos de reconocimiento facial.");
      }
    };
    loadModels();
  }, []);

  const startVideo = () => {
    navigator.mediaDevices.getUserMedia({ video: true })
      .then(stream => { if (videoRef.current) videoRef.current.srcObject = stream; })
      .catch(err => setError("No se pudo acceder a la cámara web. Revisa los permisos."));
  };

  const stopVideo = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      videoRef.current.srcObject.getTracks().forEach(track => track.stop());
    }
  };

  const handleCaptureFaceForRegister = async () => {
    setError('');
    if (videoRef.current) {
      const detection = await faceapi.detectSingleFace(videoRef.current, new faceapi.TinyFaceDetectorOptions()).withFaceLandmarks().withFaceDescriptor();
      if (detection) {
        setFaceDescriptor(detection.descriptor);
        alert("Rostro capturado exitosamente.");
        stopVideo();
      } else {
        setError("No se detectó ningún rostro. Inténtalo de nuevo.");
      }
    }
  };
  
  const handleFacialLoginClick = () => {
    setError('');
    setShowLoginCamera(true);
    startVideo();
  };

  const handleVerifyFaceForLogin = async () => {
    setError('');
    setIsLoading(true);
    if (!videoRef.current) {
        setError("No se pudo iniciar la cámara.");
        setIsLoading(false);
        return;
    }

    const detection = await faceapi.detectSingleFace(videoRef.current, new faceapi.TinyFaceDetectorOptions()).withFaceLandmarks().withFaceDescriptor();
    stopVideo();
    setShowLoginCamera(false);

    if (detection) {
        try {
            const response = await fetch('http://127.0.0.1:3001/api/login/face/', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ faceDescriptor: Array.from(detection.descriptor) }),
            });
            const data = await response.json();
              if (!response.ok) throw new Error(data.error);

              login(data.user);

              if (data.user.is_superuser) {  // o alguna lógica que definas
                navigate('/dashboard');
              } else {
                navigate('/votar');
              }

        } catch (err) {
            setError(err.message || 'Error en el login facial.');
        }
    } else {
      setError("No se detectó ningún rostro para verificar.");
    }
    setIsLoading(false);
  };
  
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const toggleView = () => {
    setIsLoginView(!isLoginView);
    setError('');
    setStep(1);
    stopVideo();
  };

  const handleNextStep = () => {
    setError('');
    if (step === 1) {
      if (!formData.nombres || !formData.apellidos || !formData.dni || !formData.codigoVerificador) {
        setError('Todos los campos de este paso son obligatorios.'); return;
      }
      setStep(2);
    } else if (step === 2) {
      if (!formData.grupoVotacion || !formData.fechaNacimiento || !formData.sexo || !formData.estadoCivil || !formData.email || !formData.password) {
        setError('Todos los campos de este paso son obligatorios.'); return;
      }
      setStep(3);
      startVideo();
    }
  };

  const handlePreviousStep = (currentStep) => {
    setError('');
    if (currentStep === 3) stopVideo();
    setStep(currentStep - 1);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (isLoginView) {
      setIsLoading(true);
      try {
        const response = await fetch('http://127.0.0.1:3001/api/login/', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: loginDni, password: loginPassword }),
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error);

        login(data.user);

        // REDIRIGIR AL MULTIFACTOR EN LUGAR DE DIRECTAMENTE A VOTACIÓN
        navigate('/multifactor', { 
          state: { usuario: data.user } 
        });
      
      } catch (err) {
        setError(err.message || 'Credenciales incorrectas.');
      } finally {
        setIsLoading(false);
      }
    } else {
      if (!faceDescriptor) {
        setError("Debes capturar tu rostro para finalizar el registro."); return;
      }
      setIsLoading(true);
      try {
        const response = await fetch('http://127.0.0.1:3001/api/register/', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            formData: formData,
            faceDescriptor: Array.from(faceDescriptor)
          }),
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Something went wrong.');
        alert('¡Registro exitoso! Ya puedes iniciar sesión.');
        setIsLoginView(true);
        setStep(1);
      } catch (err) {
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-image-section">
          <img src={imagenIlustrativa} alt="Ilustración de autenticación" />
        </div>
        <form onSubmit={handleSubmit} className="auth-form">
          {isLoginView ? (
            <>
              <h2>Iniciar Sesión</h2>
              {error && <p className="error-message">{error}</p>}
              {showLoginCamera ? (
                <>
                  <p className="form-instructions">Mira a la cámara y presiona Verificar.</p>
                  <div className="webcam-container">
                    <video ref={videoRef} autoPlay muted width="300" height="225"></video>
                  </div>
                  <button type="button" onClick={handleVerifyFaceForLogin} className="submit-btn" disabled={isLoading || !modelsLoaded}>
                    {isLoading ? 'Verificando...' : (modelsLoaded ? 'Verificar Rostro' : 'Cargando...')}
                  </button>
                  <button type="button" onClick={() => { stopVideo(); setShowLoginCamera(false); }} className="secondary-btn">
                    Cancelar
                  </button>
                </>
              ) : (
                <>
                  <div className="input-group">
                    <label htmlFor="loginEmail">Email</label>
                    <input 
                      type="email" 
                      id="loginEmail" 
                      value={loginDni} 
                      onChange={(e) => setLoginDni(e.target.value)} 
                      required 
                    />
                  </div>
                  <div className="input-group">
                    <label htmlFor="loginPassword">Contraseña</label>
                    <input type="password" id="loginPassword" value={loginPassword} onChange={(e) => setLoginPassword(e.target.value)} required />
                  </div>
                  <button type="submit" className="submit-btn">Ingresar</button>
                  <button type="button" onClick={handleFacialLoginClick} className="secondary-btn" disabled={!modelsLoaded}>
                    {modelsLoaded ? 'Iniciar Sesión con Rostro' : 'Cargando IA...'}
                  </button>
                </>
              )}
            </>
          ) : (
            <>
              <h2>Crear Cuenta {`(${step}/3)`}</h2>
              {error && <p className="error-message">{error}</p>}
              {step === 1 && (
                <>
                  <div className="input-group"><label>Nombres</label><input type="text" name="nombres" value={formData.nombres} onChange={handleChange} required/></div>
                  <div className="input-group"><label>Apellidos</label><input type="text" name="apellidos" value={formData.apellidos} onChange={handleChange} required/></div>
                  <div className="input-group"><label>DNI</label><input type="text" name="dni" value={formData.dni} onChange={handleChange} required/></div>
                  <div className="input-group"><label>Código Verificador DNI</label><input type="text" name="codigoVerificador" value={formData.codigoVerificador} onChange={handleChange} required/></div>
                  <button type="button" onClick={handleNextStep} className="submit-btn">Siguiente</button>
                </>
              )}
              {step === 2 && (
                <>
                  <div className="input-group"><label>Grupo de Votación</label><input type="text" name="grupoVotacion" value={formData.grupoVotacion} onChange={handleChange} required/></div>
                  <div className="input-group"><label>Fecha de Nacimiento</label><input type="date" name="fechaNacimiento" value={formData.fechaNacimiento} onChange={handleChange} required/></div>
                  <div className="input-group"><label>Sexo</label><select name="sexo" value={formData.sexo} onChange={handleChange} required><option value="" disabled>Selecciona...</option><option value="Masculino">Masculino</option><option value="Femenino">Femenino</option><option value="Otros">Otros</option></select></div>
                  <div className="input-group"><label>Estado Civil</label><select name="estadoCivil" value={formData.estadoCivil} onChange={handleChange} required><option value="" disabled>Selecciona...</option><option value="Soltero">Soltero(a)</option><option value="Casado">Casado(a)</option><option value="Viudo">Viudo(a)</option><option value="Divorciado">Divorciado(a)</option></select></div>
                  <div className="input-group"><label>Correo Electrónico</label><input type="email" name="email" value={formData.email} onChange={handleChange} required/></div>
                  <div className="input-group"><label>Contraseña</label><input type="password" name="password" value={formData.password} onChange={handleChange} required/></div>
                  <div className="form-buttons">
                    <button type="button" onClick={() => handlePreviousStep(2)} className="secondary-btn">Atrás</button>
                    <button type="button" onClick={handleNextStep} className="submit-btn">Siguiente</button>
                  </div>
                </>
              )}
              {step === 3 && (
                <>
                  <p className="form-instructions">Centre su cara y presione "Capturar".</p>
                  <div className="webcam-container">
                    <video ref={videoRef} autoPlay muted width="300" height="225"></video>
                  </div>
                  {faceDescriptor ? (
                    <p className="success-message">¡Rostro capturado!</p>
                  ) : (
                    <button type="button" onClick={handleCaptureFaceForRegister} className="secondary-btn full-width" disabled={!modelsLoaded}>
                      {modelsLoaded ? 'Capturar Rostro' : 'Cargando modelos...'}
                    </button>
                  )}
                  <div className="form-buttons">
                    <button type="button" onClick={() => handlePreviousStep(3)} className="secondary-btn">Atrás</button>
                    <button type="submit" className="submit-btn" disabled={!faceDescriptor || isLoading}>
                      {isLoading ? 'Registrando...' : 'Finalizar Registro'}
                    </button>
                  </div>
                </>
              )}
            </>
          )}
          <p className="toggle-view">
            {isLoginView ? '¿No tienes una cuenta?' : '¿Ya tienes una cuenta?'}
            <button type="button" onClick={toggleView} className="toggle-btn">
              {isLoginView ? 'Regístrate' : 'Inicia Sesión'}
            </button>
          </p>
        </form>
      </div>
    </div>
  );
}