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
      <div className="login-content">
        {/* Icon */}
        <div className="login-icon">
          <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        </div>

        {/* Title */}
        <h1 className="login-title">Mantenimiento</h1>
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

        {/* Hint */}
        <p className="login-hint">
          Admin: admin / admin | Empleado: carlos / 1234
        </p>
      </div>
    </div>
  );
}
