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
        {/* Header */}
        {/* Header */}
        <div style={{
          backgroundColor: '#2563eb',
          padding: '1.5rem 1rem',
          color: 'white',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start'
        }}>
          <div>
            <p style={{ fontSize: '0.75rem', fontWeight: 800, letterSpacing: '0.05em', margin: 0, opacity: 0.9 }}>AROMA SCENT</p>
            <h1 style={{ fontSize: '1.25rem', fontWeight: 700, margin: '0 0 0.25rem 0' }}>Nuevo Registro</h1>
            <p style={{ fontSize: '0.875rem', opacity: 0.9, margin: 0 }}>{user.name} - {dateStr}</p>
          </div>
          <button onClick={onLogout} style={{
            color: 'white',
            background: 'none',
            border: 'none',
            fontSize: '0.875rem',
            cursor: 'pointer',
            padding: '0.25rem'
          }}>Salir</button>
        </div>

        {/* Content */}
        <div className="content-scroll">
          {/* Client Search */}
          <div className="section" style={{ padding: '1rem', paddingBottom: '0.5rem' }}>
            <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, color: '#374151', marginBottom: '0.5rem' }}>Buscar Cliente</label>
            <div style={{ position: 'relative' }}>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => { setSearchTerm(e.target.value); setShowDropdown(true); setSelectedClient(''); }}
                onFocus={() => setShowDropdown(true)}
                placeholder="Escriba para buscar..."
                style={{
                  width: '100%',
                  padding: '0.75rem 1rem',
                  borderRadius: '0.75rem',
                  border: '1px solid #e5e7eb',
                  fontSize: '1rem',
                  outline: 'none',
                  color: '#1f2937'
                }}
              />
              
              {showDropdown && searchTerm && (
                <div style={{
                  position: 'absolute',
                  top: '100%',
                  left: 0,
                  right: 0,
                  backgroundColor: 'white',
                  marginTop: '0.5rem',
                  borderRadius: '0.75rem',
                  boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                  border: '1px solid #e5e7eb',
                  zIndex: 10,
                  maxHeight: '15rem',
                  overflowY: 'auto'
                }}>
                  {filteredClients.length > 0 ? filteredClients.map(c => (
                    <div key={c.id} onClick={() => selectClient(c)} style={{
                      padding: '0.75rem 1rem',
                      borderBottom: '1px solid #f3f4f6',
                      cursor: 'pointer'
                    }}>
                      <p style={{ fontWeight: 600, color: '#1f2937', margin: 0 }}>{c.company}</p>
                      <p style={{ fontSize: '0.75rem', color: '#6b7280', margin: 0 }}>{c.address}</p>
                    </div>
                  )) : <div style={{ padding: '1rem', textAlign: 'center', color: '#6b7280' }}>No encontrado</div>}
                </div>
              )}
            </div>
          </div>

          {selectedClientData && (
            <div className="card card-info section animate-fade-in">
              <p className="chip chip-primary mb-2">Cliente seleccionado</p>
              <h3 className="card-title">{selectedClientData.company}</h3>
              <p className="card-subtitle">{selectedClientData.address}</p>
              <p className="card-meta">{selectedClientData.contact}</p>
              {selectedClientData.email && <p className="card-meta" style={{ color: 'var(--primary)' }}>✉️ {selectedClientData.email}</p>}
            </div>
          )}

          {/* Arrival Time */}
          <div style={{ padding: '0 1rem 1rem 1rem' }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '1rem',
              border: '1px solid #e5e7eb',
              borderRadius: '1rem',
              backgroundColor: 'white'
            }}>
              <div>
                <p style={{ fontSize: '0.875rem', color: '#374151', margin: '0 0 0.25rem 0' }}>Hora de llegada</p>
                <p style={{ fontSize: '1.25rem', fontWeight: 700, color: '#1f2937', margin: 0 }}>
                  {arrivalTime || '--:--'}
                </p>
              </div>
              <button onClick={registerArrival} style={{
                backgroundColor: '#22c55e',
                color: 'white',
                border: 'none',
                padding: '0.5rem 1.5rem',
                borderRadius: '9999px',
                fontWeight: 600,
                cursor: 'pointer',
                fontSize: '0.875rem'
              }}>Registrar</button>
            </div>
          </div>

          {/* Services */}
          <div style={{ padding: '0 1rem 1rem 1rem' }}>
            <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, color: '#374151', marginBottom: '0.75rem' }}>Servicios</label>
            <div style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '0.75rem'
            }}>
              {[
                ['preventivo', 'Preventivo'],
                ['reparacion', 'Reparación'],
                ['instalacion', 'Instalación'],
                ['limpieza', 'Limpieza'],
                ['revision', 'Revisión'],
                ['otro', 'Otro']
              ].map(([k, l]) => (
                <label key={k} style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                  padding: '0.75rem',
                  border: '1px solid #e5e7eb',
                  borderRadius: '0.75rem',
                  backgroundColor: 'white',
                  cursor: 'pointer'
                }}>
                  <input
                    type="checkbox"
                    checked={services[k] || false}
                    onChange={() => setServices(prev => ({ ...prev, [k]: !prev[k] }))}
                    style={{
                      width: '1.25rem',
                      height: '1.25rem',
                      borderRadius: '0.25rem',
                      borderColor: '#d1d5db'
                    }}
                  />
                  <span style={{ fontSize: '0.875rem', color: '#374151' }}>{l}</span>
                </label>
              ))}
            </div>
            {services.otro && (
              <input
                type="text"
                value={otherText}
                onChange={(e) => setOtherText(e.target.value)}
                placeholder="Especificar..."
                style={{
                  width: '100%',
                  marginTop: '0.75rem',
                  padding: '0.75rem',
                  borderRadius: '0.75rem',
                  border: '1px solid #e5e7eb',
                  fontSize: '0.875rem',
                  outline: 'none'
                }}
              />
            )}
          </div>

          {/* Signature */}
          <div style={{ padding: '0 1rem 1rem 1rem' }}>
            <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, color: '#374151', marginBottom: '0.75rem' }}>Firma del cliente</label>
            <div style={{
              border: '1px solid #e5e7eb',
              borderRadius: '1rem',
              overflow: 'hidden',
              backgroundColor: 'white'
            }}>
              <SignatureCanvas onSignature={setHasSignature} width={340} height={80} />
            </div>
          </div>

          {/* Notes */}
          <div style={{ padding: '0 1rem 1.5rem 1rem' }}>
            <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, color: '#374151', marginBottom: '0.75rem' }}>Notas</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Observaciones..."
              style={{
                width: '100%',
                height: '5rem',
                padding: '0.75rem',
                borderRadius: '0.75rem',
                border: '1px solid #e5e7eb',
                fontSize: '0.875rem',
                resize: 'none',
                outline: 'none',
                fontFamily: 'inherit'
              }}
            />
          </div>

          <div style={{ padding: '0 1rem 2rem 1rem' }}>
            <button
              onClick={handleSubmit}
              disabled={submitting}
              style={{
                width: '100%',
                padding: '1rem',
                backgroundColor: '#2563eb',
                color: 'white',
                border: 'none',
                borderRadius: '1rem',
                fontSize: '1rem',
                fontWeight: 600,
                cursor: submitting ? 'wait' : 'pointer',
                opacity: submitting ? 0.8 : 1
              }}
            >
              {submitting ? 'Enviando...' : 'Enviar Registro'}
            </button>
          </div>

          <div style={{ height: '1rem' }}></div>
        </div>
      </div>
    </div>
  );
}
