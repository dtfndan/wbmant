"use client";

interface SuccessScreenProps {
  clientName: string;
  onNewRecord: () => void;
  onLogout: () => void;
}

export default function SuccessScreen({ clientName, onNewRecord, onLogout }: SuccessScreenProps) {
  return (
    <div className="page-wrapper">
      <div className="app-container" style={{ minHeight: '500px' }}>
        <div className="success-screen animate-fade-in">
          <div className="success-icon">
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
            </svg>
          </div>

          <h2 className="success-title">Registro Exitoso</h2>
          <p className="success-message">Notificación enviada a {clientName}</p>

          <div style={{ width: '100%', maxWidth: '280px' }}>
            <button onClick={onNewRecord} className="btn-primary mb-3">
              Nuevo Registro
            </button>
            <button onClick={onLogout} className="btn-secondary" style={{ width: '100%' }}>
              Cerrar Sesión
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
