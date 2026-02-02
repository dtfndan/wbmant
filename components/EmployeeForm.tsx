"use client";

import { useState, useEffect } from 'react';
import { Client, ClientService, VisitService } from '@/services/db';
import SignatureCanvas from './SignatureCanvas';

interface EmployeeFormProps {
  user: any;
  onLogout: () => void;
  onSuccess: (clientName: string) => void;
}

export default function EmployeeForm({ user, onLogout, onSuccess }: EmployeeFormProps) {
  const [clients, setClients] = useState<Client[]>([]);
  const [selectedClient, setSelectedClient] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const [arrivalTime, setArrivalTime] = useState('');
  const [services, setServices] = useState<Record<string, boolean>>({});
  const [otherText, setOtherText] = useState('');
  const [notes, setNotes] = useState('');
  const [hasSignature, setHasSignature] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const now = new Date();
  const dateStr = now.toLocaleDateString('es-ES');

  useEffect(() => {
    const unsub = ClientService.subscribe((data) => {
      setClients(data);
    });
    return () => unsub();
  }, []);

  const selectedClientData = clients.find(c => c.id === selectedClient);
  const filteredClients = clients.filter(c => c.company.toLowerCase().includes(searchTerm.toLowerCase()));

  const selectClient = (client: Client) => {
    if (!client.id) return;
    setSelectedClient(client.id);
    setSearchTerm(client.company);
    setShowDropdown(false);
  };

  const registerArrival = () => setArrivalTime(new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true }));

  const handleSubmit = async () => {
    if (!selectedClient || !arrivalTime || !hasSignature) {
      alert("Faltan campos requeridos (Cliente, Hora Llegada, Firma)");
      return;
    }

      setSubmitting(true);
      const servicesArr = Object.entries(services)
      .filter(([_, v]) => v)
      .map(([k]) => k === 'otro' ? otherText : k.charAt(0).toUpperCase() + k.slice(1));

    try {
      await VisitService.add({
        employee: user.name,
        client: selectedClientData?.company || 'Unknown',
        location: selectedClientData?.address || '',
        date: dateStr,
        time: arrivalTime,
        services: servicesArr,
        notes,
        signed: true
      });

      // Send Email Notification
      if (selectedClientData?.email) {
        try {
          await fetch('/api/send-email', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              to: selectedClientData.email,
              subject: `🔧 Reporte de Servicio Completado - ${selectedClientData.company}`,
              html: `
                <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e5e7eb; border-radius: 12px; overflow: hidden;">
                  <div style="background-color: #2563eb; padding: 20px; text-align: center;">
                    <h2 style="color: white; margin: 0;">Reporte de Servicio</h2>
                    <p style="color: #bfdbfe; margin: 5px 0 0;">AROMA SCENT</p>
                  </div>
                  <div style="padding: 24px; background-color: #ffffff;">
                    <p>Hola <strong>${selectedClientData.company}</strong>,</p>
                    <p>Le informamos que se ha completado exitosamente una visita de mantenimiento en sus instalaciones.</p>
                    
                    <div style="background-color: #f9fafb; padding: 16px; border-radius: 8px; margin: 20px 0;">
                      <p style="margin: 8px 0;"><strong>📅 Fecha:</strong> ${dateStr}</p>
                      <p style="margin: 8px 0;"><strong>⏰ Hora:</strong> ${arrivalTime}</p>
                      <p style="margin: 8px 0;"><strong>👤 Técnico:</strong> ${user.name}</p>
                      <p style="margin: 8px 0;"><strong>📍 Ubicación:</strong> ${selectedClientData.address}</p>
                    </div>

                    <p><strong>Servicios Realizados:</strong></p>
                    <ul style="background-color: #eff6ff; padding: 15px 15px 15px 35px; border-radius: 8px; color: #1e40af;">
                      ${servicesArr.map(s => `<li>${s}</li>`).join('')}
                    </ul>

                    ${notes ? `<p><strong>Observaciones:</strong><br/>${notes}</p>` : ''}
                    
                    <p style="color: #6b7280; font-size: 14px; margin-top: 30px; text-align: center;">Este es un mensaje automático, por favor no responder.</p>
                  </div>
                </div>
              `
            })
          });
        } catch (emailError) {
          console.error("Error enviando correo:", emailError);
          // Non-blocking error
        }
      }

      onSuccess(selectedClientData?.company || '');
    } catch (e) {
      console.error(e);
      alert("Error al enviar registro");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-wrapper">
      <div className="app-container full-height">
        <div className="header-employee">
          <div>
            <p className="opacity-90 text-xs font-bold tracking-wider mb-0">AROMA SCENT</p>
            <h1>Nuevo Registro</h1>
            <p>{user.name} - {dateStr}</p>
          </div>
          <button onClick={onLogout} className="btn-logout">Salir</button>
        </div>

        <div className="content-scroll">
          <div className="p-4 space-y-4">
            {/* Client Search */}
            <div className="section">
              <label className="input-label">Buscar Cliente</label>
              <div style={{ position: 'relative' }}>
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => { setSearchTerm(e.target.value); setShowDropdown(true); setSelectedClient(''); }}
                  onFocus={() => setShowDropdown(true)}
                  placeholder="Escriba para buscar..."
                  className="input-field"
                />
                
                {showDropdown && searchTerm && (
                  <div className="dropdown">
                    {filteredClients.length > 0 ? filteredClients.map(c => (
                      <div key={c.id} onClick={() => selectClient(c)} className="dropdown-item">
                        <p className="dropdown-item-title">{c.company}</p>
                        <p className="dropdown-item-subtitle">{c.address}</p>
                      </div>
                    )) : <div className="dropdown-empty">No encontrado</div>}
                  </div>
                )}
              </div>
            </div>

            {selectedClientData && (
              <div className="card card-info animate-fade-in">
                <p className="chip chip-primary mb-2">Cliente seleccionado</p>
                <h3 className="card-title">{selectedClientData.company}</h3>
                <p className="card-subtitle">{selectedClientData.address}</p>
                <p className="card-meta">{selectedClientData.contact}</p>
                {selectedClientData.email && <p className="card-meta" style={{ color: 'var(--primary)' }}>✉️ {selectedClientData.email}</p>}
              </div>
            )}

            {/* Arrival Time */}
            <div className="time-display">
              <div>
                <p className="time-label">Hora de llegada</p>
                <p className="time-value">
                  {arrivalTime || '--:--'}
                </p>
              </div>
              <button onClick={registerArrival} className="btn-success">Registrar</button>
            </div>

            {/* Services */}
            <div>
              <label className="input-label">Servicios</label>
              <div className="services-grid">
                {[
                  ['preventivo', 'Preventivo'],
                  ['reparacion', 'Reparación'],
                  ['instalacion', 'Instalación'],
                  ['limpieza', 'Limpieza'],
                  ['revision', 'Revisión'],
                  ['otro', 'Otro']
                ].map(([k, l]) => (
                  <label key={k} className={`service-checkbox ${services[k] ? 'checked' : ''}`}>
                    <input
                      type="checkbox"
                      checked={services[k] || false}
                      onChange={() => setServices(prev => ({ ...prev, [k]: !prev[k] }))}
                    />
                    <span>{l}</span>
                  </label>
                ))}
              </div>
              {services.otro && (
                <input
                  type="text"
                  value={otherText}
                  onChange={(e) => setOtherText(e.target.value)}
                  placeholder="Especificar..."
                  className="input-field mt-2"
                />
              )}
            </div>

            {/* Signature */}
            <div style={{ width: '90%', margin: '0 auto' }}>
              <label className="input-label">Firma del cliente</label>
              <SignatureCanvas onSignature={setHasSignature} width={600} height={160} />
            </div>

            {/* Notes */}
            <div>
              <label className="input-label">Notas</label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Observaciones..."
                className="input-field"
              />
            </div>

            <div className="pb-20">
              <button
                onClick={handleSubmit}
                disabled={submitting}
                className="btn-primary"
              >
                {submitting ? 'Enviando...' : 'Enviar Registro'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
