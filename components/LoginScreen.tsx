"use client";

import { useState } from 'react';
import { UserService } from '@/services/db';

interface LoginScreenProps {
  onLogin: (user: any) => void;
}

export default function LoginScreen({ onLogin }: LoginScreenProps) {
  const [username, setUsername] = useState('');
  const [pass, setPass] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  // Recovery State
  const [showRecovery, setShowRecovery] = useState(false);
  const [recoveryUsername, setRecoveryUsername] = useState('');
  const [recoveryMessage, setRecoveryMessage] = useState('');
  const [recoveryError, setRecoveryError] = useState('');
  const [recovering, setRecovering] = useState(false);

  const handleSubmit = async () => {
    if (!username || !pass) {
      setError("Por favor complete todos los campos");
      return;
    }

    setLoading(true);
    setError('');

    try {
      const user = await UserService.login(username, pass);

      if (user) {
        onLogin(user);
      } else {
        setError("Credenciales incorrectas");
        setTimeout(() => setError(''), 2000);
      }
    } catch (e) {
      console.error(e);
      setError("Error al iniciar sesión");
    } finally {
      setLoading(false);
    }
  };

  const handleRecoverySubmit = async () => {
    if (!recoveryUsername) {
      setRecoveryError("Ingrese un usuario");
      return;
    }

    setRecovering(true);
    setRecoveryError('');
    setRecoveryMessage('');

    try {
      // Find user
      const user = await UserService.getUserByUsername(recoveryUsername);

      if (!user) {
        setRecoveryError("Usuario no encontrado");
        return;
      }

      if (user.role !== 'admin') {
        setRecoveryError("Solo los administradores pueden recuperar contraseña por este medio");
        return;
      }

      if (!user.email) {
        setRecoveryError("Este usuario no tiene un correo configurado. Contacte soporte.");
        return;
      }

      // Send Email
      await fetch('/api/send-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to: user.email,
          subject: '🔐 Recuperación de Contraseña - AGL Mantenimiento',
          html: `
            <div style="font-family: sans-serif; padding: 20px;">
              <h2>Recuperación de Contraseña</h2>
              <p>Hola <strong>${user.name}</strong>,</p>
              <p>Has solicitado recuperar tu contraseña para la plataforma de AGL Mantenimiento.</p>
              <p>Tu contraseña actual es: <strong>${user.password}</strong></p>
              <hr/>
              <p style="font-size: 12px; color: #666;">Si no solicitaste esto, cambia tu contraseña inmediatamente.</p>
            </div>
          `
        })
      });

      setRecoveryMessage(`Contraseña enviada a ${user.email}`);
      setTimeout(() => {
        setShowRecovery(false);
        setRecoveryMessage('');
        setRecoveryUsername('');
      }, 3000);

    } catch (e) {
      console.error(e);
      setRecoveryError("Error al enviar correo");
    } finally {
      setRecovering(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      if (showRecovery) {
        handleRecoverySubmit();
      } else {
        handleSubmit();
      }
    }
  };

  return (
    <div className="login-screen">
      <div 
        className="login-content" 
        style={{ 
          transition: 'transform 0.3s ease-out',
          marginTop: 'env(safe-area-inset-top)',
          marginBottom: 'env(safe-area-inset-bottom)'
        }}
      >
        {/* Icon */}
        {/* Logo */}
        {/* Logo */}
        <div className="login-logo-container">
          <img 
            src="/logo.png" 
            alt="Logo" 
            className="login-logo-img"
          />
        </div>

        {/* Title */}

        <p className="login-subtitle">Inicia sesión para continuar</p>

        {/* Form */}
        <div className="login-form">
          {!showRecovery ? (
            <>
              <input
                type="text"
                placeholder="Usuario"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                onKeyDown={handleKeyDown}
                className="login-input"
              />
              <input
                type="password"
                placeholder="Contraseña"
                value={pass}
                onChange={(e) => setPass(e.target.value)}
                onKeyDown={handleKeyDown}
                className="login-input"
              />

              {error && <p className="login-error">{error}</p>}

              <button
                onClick={handleSubmit}
                disabled={loading}
                className="login-button"
              >
                {loading ? 'Procesando...' : 'Ingresar'}
              </button>

              <button 
                onClick={() => setShowRecovery(true)}
                className="btn-link"
                style={{ marginTop: '1rem', fontSize: '0.8rem', textAlign: 'center', width: '100%' }}
              >
                ¿Olvidó su contraseña?
              </button>
            </>
          ) : (
            <div className="animate-fade-in">
              <p className="login-hint" style={{ marginTop: 0, marginBottom: '1rem' }}>
                Ingrese su usuario administrador para recibir la contraseña por correo.
              </p>
              
              <input
                type="text"
                placeholder="Usuario administrador"
                value={recoveryUsername}
                onChange={(e) => setRecoveryUsername(e.target.value)}
                className="login-input"
              />

              {recoveryError && <p className="login-error">{recoveryError}</p>}
              {recoveryMessage && <p className="login-hint" style={{ color: 'var(--success)', fontWeight: 600 }}>{recoveryMessage}</p>}

              <button
                onClick={handleRecoverySubmit}
                disabled={recovering}
                className="login-button"
              >
                {recovering ? 'Enviando...' : 'Recuperar Contraseña'}
              </button>

              <button
                onClick={() => { setShowRecovery(false); setRecoveryError(''); setRecoveryMessage(''); }}
                className="btn-link"
                style={{ marginTop: '1rem', fontSize: '0.8rem', textAlign: 'center', width: '100%' }}
              >
                Volver al inicio
              </button>
            </div>
          )}
        </div>


      </div>
    </div>
  );
}
