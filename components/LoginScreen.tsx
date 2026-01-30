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

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSubmit();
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
        </div>


      </div>
    </div>
  );
}
