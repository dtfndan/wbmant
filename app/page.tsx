"use client";

import { useState, useEffect } from 'react';
import LoginScreen from '@/components/LoginScreen';
import EmployeeForm from '@/components/EmployeeForm';
import AdminDashboard from '@/components/AdminDashboard';
import SuccessScreen from '@/components/SuccessScreen';
import '@/app/maintenance.css';

const SESSION_KEY = 'agl_session';

export default function Home() {
  const [screen, setScreen] = useState<'login' | 'employee' | 'admin' | 'success'>('login');
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [lastClient, setLastClient] = useState('');
  const [loading, setLoading] = useState(true);

  // Restore session on mount
  useEffect(() => {
    const savedSession = sessionStorage.getItem(SESSION_KEY);
    if (savedSession) {
      try {
        const { user, screen: savedScreen } = JSON.parse(savedSession);
        setCurrentUser(user);
        setScreen(savedScreen === 'success' ? 'employee' : savedScreen);
      } catch (e) {
        console.error('Error restoring session:', e);
      }
    }
    setLoading(false);
  }, []);

  const handleLogin = (user: any) => {
    setCurrentUser(user);
    const newScreen = user.role === 'admin' ? 'admin' : 'employee';
    setScreen(newScreen);
    // Save session
    sessionStorage.setItem(SESSION_KEY, JSON.stringify({ user, screen: newScreen }));
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setScreen('login');
    // Clear session
    sessionStorage.removeItem(SESSION_KEY);
  };

  const handleSuccess = (clientName: string) => {
    setLastClient(clientName);
    setScreen('success');
  };

  // Show nothing while loading session
  if (loading) {
    return (
      <main>
        <div className="login-screen">
          <div className="login-content">
            <p style={{ color: '#6b7280' }}>Cargando...</p>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main>
      {screen === 'login' && (
        <div className="animate-page">
          <LoginScreen onLogin={handleLogin} />
        </div>
      )}

      {screen === 'employee' && currentUser && (
        <div className="animate-page">
          <EmployeeForm
            user={currentUser}
            onLogout={handleLogout}
            onSuccess={handleSuccess}
          />
        </div>
      )}

      {screen === 'admin' && (
        <div className="animate-page">
          <AdminDashboard onLogout={handleLogout} />
        </div>
      )}

      {screen === 'success' && (
        <div className="animate-page">
          <SuccessScreen
            clientName={lastClient}
            onNewRecord={() => setScreen('employee')}
            onLogout={handleLogout}
          />
        </div>
      )}
    </main>
  );
}
