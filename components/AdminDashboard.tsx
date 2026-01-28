"use client";

import { useEffect, useState } from 'react';
import { Visit, VisitService, User, UserService, Client, ClientService } from '@/services/db';

/* -------------------------------------------------------------------------- */
/*                                SUB COMPONENTS                              */
/* -------------------------------------------------------------------------- */

function VisitDetail({ visit, onClose }: { visit: Visit, onClose: () => void }) {
  return (
    <div style={{
      position: 'absolute',
      inset: 0,
      backgroundColor: 'rgba(0,0,0,0.5)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '1rem',
      zIndex: 20
    }} onClick={onClose}>
      <div style={{
        backgroundColor: 'white',
        borderRadius: '1rem',
        padding: '1rem',
        width: '100%',
        maxWidth: '20rem'
      }} onClick={e => e.stopPropagation()}>
        <h3 style={{ fontWeight: 700, color: '#1f2937', marginBottom: '0.75rem' }}>Detalle de Visita</h3>
        <div style={{ fontSize: '0.875rem' }}>
          <p><span style={{ color: '#6b7280' }}>Cliente:</span> {visit.client}</p>
          <p><span style={{ color: '#6b7280' }}>Ubicación:</span> {visit.location || 'N/A'}</p>
          <p><span style={{ color: '#6b7280' }}>Empleado:</span> {visit.employee}</p>
          <p><span style={{ color: '#6b7280' }}>Fecha:</span> {visit.date} - {visit.time}</p>
          <p><span style={{ color: '#6b7280' }}>Servicios:</span> {visit.services.join(', ')}</p>
        </div>
        <button onClick={onClose} style={{
          width: '100%',
          marginTop: '1rem',
          padding: '0.5rem',
          backgroundColor: '#1e293b',
          color: 'white',
          borderRadius: '0.75rem',
          fontSize: '0.875rem',
          fontWeight: 500,
          border: 'none',
          cursor: 'pointer'
        }}>Cerrar</button>
      </div>
    </div>
  );
}

function ConfirmModal({ title, message, onConfirm, onCancel }: { title: string, message: string, onConfirm: () => void, onCancel: () => void }) {
  return (
    <div style={{
      position: 'absolute',
      inset: 0,
      backgroundColor: 'rgba(0,0,0,0.5)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '1rem',
      zIndex: 30
    }}>
      <div style={{
        backgroundColor: 'white',
        borderRadius: '1rem',
        padding: '1rem',
        width: '100%',
        maxWidth: '20rem',
        textAlign: 'center'
      }}>
        <div style={{
          width: '3rem',
          height: '3rem',
          backgroundColor: '#fef2f2',
          borderRadius: '9999px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          margin: '0 auto 0.75rem',
          fontSize: '1.5rem'
        }}>⚠️</div>
        <h3 style={{ fontWeight: 700, color: '#1f2937', marginBottom: '0.5rem' }}>{title}</h3>
        <p style={{ fontSize: '0.875rem', color: '#6b7280', marginBottom: '1rem' }}>{message}</p>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button onClick={onCancel} style={{
            flex: 1,
            padding: '0.5rem',
            backgroundColor: '#e5e7eb',
            color: '#1f2937',
            borderRadius: '0.75rem',
            fontSize: '0.875rem',
            fontWeight: 500,
            border: 'none',
            cursor: 'pointer'
          }}>Cancelar</button>
          <button onClick={onConfirm} style={{
            flex: 1,
            padding: '0.5rem',
            backgroundColor: '#ef4444',
            color: 'white',
            borderRadius: '0.75rem',
            fontSize: '0.875rem',
            fontWeight: 500,
            border: 'none',
            cursor: 'pointer'
          }}>Eliminar</button>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                                MAIN DASHBOARD                              */
/* -------------------------------------------------------------------------- */

interface AdminDashboardProps {
  onLogout: () => void;
}

export default function AdminDashboard({ onLogout }: AdminDashboardProps) {
  const [tab, setTab] = useState<'activity' | 'employees' | 'clients'>('activity');
  const [visits, setVisits] = useState<Visit[]>([]);
  const [employeesData, setEmployeesData] = useState<User[]>([]);
  const [clientsData, setClientsData] = useState<Client[]>([]);
  const [selectedVisit, setSelectedVisit] = useState<Visit | null>(null);
  const [showConfirm, setShowConfirm] = useState<any>(null);

  // Filter state for activities
  const [filterSelected, setFilterSelected] = useState(false);
  const [filterType, setFilterType] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  // Modal state
  const [modalMode, setModalMode] = useState<'none' | 'add_employee' | 'add_client' | 'edit_client'>('none');
  const [formData, setFormData] = useState<any>({});

  const now = new Date();
  const dateStr = now.toLocaleDateString('es-ES');
  const todayStr = now.toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit', year: 'numeric' });
  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = yesterday.toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit', year: 'numeric' });

  useEffect(() => {
    const unsubVisits = VisitService.subscribe(setVisits);
    const unsubClients = ClientService.subscribe(setClientsData);
    UserService.getAll().then(setEmployeesData);

    return () => {
      unsubVisits();
      unsubClients();
    };
  }, []);

  // Filter logic
  const parseDate = (str: string) => {
    const [d, m, y] = str.split('/');
    return new Date(parseInt(y), parseInt(m) - 1, parseInt(d));
  };

  const getFilteredVisits = () => {
    if (filterType === 'today') return visits.filter(v => v.date === todayStr);
    if (filterType === 'yesterday') return visits.filter(v => v.date === yesterdayStr);
    if (filterType === 'custom' && startDate && endDate) {
      const start = new Date(startDate);
      const end = new Date(endDate);
      return visits.filter(v => {
        const d = parseDate(v.date);
        return d >= start && d <= end;
      });
    }
    return visits;
  };

  const filteredVisits = getFilteredVisits();

  const selectFilter = (type: string) => {
    setFilterType(type);
    if (type !== 'custom') setFilterSelected(true);
  };

  const applyCustomDate = () => {
    if (startDate && endDate) setFilterSelected(true);
  };

  const resetFilter = () => {
    setFilterSelected(false);
    setFilterType('');
    setStartDate('');
    setEndDate('');
  };

  // Handlers
  const handleAddEmployee = async () => {
    if (formData.name && formData.username && formData.password) {
      await UserService.add({ ...formData, role: 'employee' });
      const users = await UserService.getAll();
      setEmployeesData(users);
      setModalMode('none');
      setFormData({});
    }
  };

  const handleDeleteEmployee = async (id: string) => {
    await UserService.delete(id);
    const users = await UserService.getAll();
    setEmployeesData(users);
    setShowConfirm(null);
  };

  const handleClientSubmit = async () => {
    if (formData.company && formData.address) {
      if (modalMode === 'add_client') {
        await ClientService.add(formData);
      } else {
        await ClientService.update(formData.id, formData);
      }
      setModalMode('none');
      setFormData({});
    }
  };

  const handleDeleteClient = async (id: string) => {
    await ClientService.delete(id);
    setShowConfirm(null);
  };

  return (
    <div style={{
      minHeight: '100vh',
      backgroundColor: '#f9fafb',
      display: 'flex',
      flexDirection: 'column',
      position: 'relative'
    }}>
      {/* Header - bg-slate-800 */}
      <div style={{
        backgroundColor: '#1e293b',
        paddingTop: '2rem',
        paddingBottom: '1rem',
        paddingLeft: '1.25rem',
        paddingRight: '1.25rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
      }}>
        <div>
          <h1 style={{ color: 'white', fontWeight: 700, fontSize: '1.125rem', margin: '0 0 0.125rem 0' }}>Panel Admin</h1>
          <p style={{ color: '#94a3b8', fontSize: '0.875rem', margin: 0 }}>{dateStr}</p>
        </div>
        <button onClick={onLogout} style={{
          color: '#cbd5e1',
          fontSize: '0.875rem',
          background: 'none',
          border: 'none',
          cursor: 'pointer',
          padding: '0.5rem'
        }}>Salir</button>
      </div>

      {/* Tabs - flex border-b border-gray-200 */}
      <div style={{
        display: 'flex',
        borderBottom: '1px solid #e5e7eb',
        backgroundColor: 'white'
      }}>
        <button
          onClick={() => setTab('activity')}
          style={{
            flex: 1,
            padding: '0.5rem',
            fontSize: '0.75rem',
            fontWeight: 500,
            color: tab === 'activity' ? '#2563eb' : '#6b7280',
            borderBottom: tab === 'activity' ? '2px solid #2563eb' : '2px solid transparent',
            background: 'none',
            border: 'none',
            borderBottomStyle: 'solid',
            cursor: 'pointer'
          }}
        >Actividades</button>
        <button
          onClick={() => setTab('employees')}
          style={{
            flex: 1,
            padding: '0.5rem',
            fontSize: '0.75rem',
            fontWeight: 500,
            color: tab === 'employees' ? '#2563eb' : '#6b7280',
            borderBottom: tab === 'employees' ? '2px solid #2563eb' : '2px solid transparent',
            background: 'none',
            border: 'none',
            borderBottomStyle: 'solid',
            cursor: 'pointer'
          }}
        >Empleados</button>
        <button
          onClick={() => setTab('clients')}
          style={{
            flex: 1,
            padding: '0.5rem',
            fontSize: '0.75rem',
            fontWeight: 500,
            color: tab === 'clients' ? '#2563eb' : '#6b7280',
            borderBottom: tab === 'clients' ? '2px solid #2563eb' : '2px solid transparent',
            background: 'none',
            border: 'none',
            borderBottomStyle: 'solid',
            cursor: 'pointer'
          }}
        >Clientes</button>
      </div>

      {/* Content Area - flex-1 overflow-y-auto px-3 py-3 */}
      <div style={{
        flex: 1,
        overflowY: 'auto',
        padding: '0.75rem',
        backgroundColor: 'white'
      }}>
        {/* ACTIVITIES TAB */}
        {tab === 'activity' && (
          <>
            {!filterSelected ? (
              // Filter Selection
              <div style={{ padding: '0.5rem' }}>
                <p style={{ fontSize: '1rem', fontWeight: 600, color: '#1f2937', marginBottom: '1.25rem' }}>Selecciona fecha</p>

                <button onClick={() => selectFilter('today')} style={{
                  width: '100%',
                  marginBottom: '1rem',
                  padding: '1.25rem',
                  backgroundColor: 'white',
                  border: '1px solid #e5e7eb',
                  borderRadius: '1rem',
                  textAlign: 'left',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  cursor: 'pointer',
                  boxShadow: '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',
                  transition: 'all 0.2s'
                }}>
                  <div>
                    <p style={{ fontWeight: 600, fontSize: '1.125rem', color: '#1f2937', margin: '0 0 0.25rem 0' }}>Hoy</p>
                    <p style={{ fontSize: '0.875rem', color: '#6b7280', margin: 0 }}>{todayStr}</p>
                  </div>
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="5" y1="12" x2="19" y2="12"></line>
                    <polyline points="12 5 19 12 12 19"></polyline>
                  </svg>
                </button>

                <button onClick={() => selectFilter('yesterday')} style={{
                  width: '100%',
                  marginBottom: '1.5rem',
                  padding: '1.25rem',
                  backgroundColor: 'white',
                  border: '1px solid #e5e7eb',
                  borderRadius: '1rem',
                  textAlign: 'left',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  cursor: 'pointer',
                  boxShadow: '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',
                  transition: 'all 0.2s'
                }}>
                  <div>
                    <p style={{ fontWeight: 600, fontSize: '1.125rem', color: '#1f2937', margin: '0 0 0.25rem 0' }}>Ayer</p>
                    <p style={{ fontSize: '0.875rem', color: '#6b7280', margin: 0 }}>{yesterdayStr}</p>
                  </div>
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="5" y1="12" x2="19" y2="12"></line>
                    <polyline points="12 5 19 12 12 19"></polyline>
                  </svg>
                </button>

                <div style={{
                  width: '100%',
                  padding: '1.25rem',
                  backgroundColor: 'white',
                  border: '1px solid #e5e7eb',
                  borderRadius: '1rem',
                  boxShadow: '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)'
                }}>
                  <p style={{ fontWeight: 600, fontSize: '1.125rem', color: '#1f2937', marginBottom: '1.25rem' }}>Rango de fechas</p>
                  <div style={{ marginBottom: '1rem' }}>
                    <label style={{ fontSize: '0.875rem', color: '#4b5563', marginBottom: '0.375rem', display: 'block' }}>Desde</label>
                    <div style={{ position: 'relative' }}>
                      <input
                        type="date"
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                        style={{
                          width: '100%',
                          padding: '0.75rem',
                          border: '1px solid #d1d5db',
                          borderRadius: '0.5rem',
                          fontSize: '1rem',
                          color: '#1f2937',
                          outline: 'none'
                        }}
                      />
                    </div>
                  </div>
                  <div style={{ marginBottom: '1.5rem' }}>
                    <label style={{ fontSize: '0.875rem', color: '#4b5563', marginBottom: '0.375rem', display: 'block' }}>Hasta</label>
                    <div style={{ position: 'relative' }}>
                      <input
                        type="date"
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                        style={{
                          width: '100%',
                          padding: '0.75rem',
                          border: '1px solid #d1d5db',
                          borderRadius: '0.5rem',
                          fontSize: '1rem',
                          color: '#1f2937',
                          outline: 'none'
                        }}
                      />
                    </div>
                  </div>
                  <button
                    onClick={applyCustomDate}
                    disabled={!startDate || !endDate}
                    style={{
                      width: '100%',
                      padding: '0.875rem',
                      backgroundColor: !startDate || !endDate ? '#93c5fd' : '#2563eb',
                      color: 'white',
                      borderRadius: '0.5rem',
                      fontSize: '1rem',
                      fontWeight: 600,
                      border: 'none',
                      cursor: !startDate || !endDate ? 'not-allowed' : 'pointer',
                      transition: 'background-color 0.2s',
                       boxShadow: '0 4px 6px -1px rgb(37 99 235 / 0.2)'
                    }}
                  >Buscar</button>
                </div>
              </div>
            ) : (
              // Results View
              <>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: '0.75rem'
                }}>
                  <button onClick={resetFilter} style={{
                    color: '#2563eb',
                    fontSize: '0.75rem',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer'
                  }}>← Filtros</button>
                  <span style={{
                    backgroundColor: '#dbeafe',
                    color: '#2563eb',
                    fontSize: '0.75rem',
                    padding: '0.25rem 0.5rem',
                    borderRadius: '9999px'
                  }}>{filteredVisits.length} resultados</span>
                </div>

                {filteredVisits.length === 0 ? (
                  <div style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '3rem 0'
                  }}>
                    <p style={{ color: '#6b7280', fontSize: '0.875rem' }}>No hay visitas</p>
                  </div>
                ) : (
                  <div>
                    {filteredVisits.map(v => (
                      <div
                        key={v.id}
                        onClick={() => setSelectedVisit(v)}
                        style={{
                          backgroundColor: 'white',
                          padding: '0.75rem',
                          borderRadius: '0.75rem',
                          border: '1px solid #e5e7eb',
                          marginBottom: '0.5rem',
                          cursor: 'pointer'
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                          <div>
                            <p style={{ fontWeight: 600, fontSize: '0.875rem', color: '#1f2937', margin: 0 }}>{v.client}</p>
                            <p style={{ fontSize: '0.75rem', color: '#6b7280', margin: 0 }}>{v.employee}</p>
                          </div>
                          <div style={{ textAlign: 'right' }}>
                            <p style={{ fontSize: '0.75rem', color: '#4b5563', margin: 0 }}>{v.date}</p>
                            <p style={{ fontSize: '0.75rem', color: '#9ca3af', margin: 0 }}>{v.time}</p>
                          </div>
                        </div>
                        <div style={{ display: 'flex', gap: '0.25rem', marginTop: '0.5rem', flexWrap: 'wrap' }}>
                          {v.services.map((s, i) => (
                            <span key={i} style={{
                              backgroundColor: '#f3f4f6',
                              color: '#4b5563',
                              fontSize: '0.75rem',
                              padding: '0.125rem 0.5rem',
                              borderRadius: '0.25rem'
                            }}>{s}</span>
                          ))}
                          {v.signed && (
                            <span style={{
                              backgroundColor: '#dcfce7',
                              color: '#16a34a',
                              fontSize: '0.75rem',
                              padding: '0.125rem 0.5rem',
                              borderRadius: '0.25rem'
                            }}>Firmado</span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}
          </>
        )}

        {/* EMPLOYEES TAB */}
        {tab === 'employees' && (
          <>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
              <p style={{ fontSize: '0.875rem', fontWeight: 600, color: '#1f2937', margin: 0 }}>Empleados</p>
              <button onClick={() => { setFormData({}); setModalMode('add_employee'); }} style={{
                backgroundColor: '#2563eb',
                color: 'white',
                fontSize: '0.75rem',
                padding: '0.375rem 0.75rem',
                borderRadius: '9999px',
                fontWeight: 500,
                border: 'none',
                cursor: 'pointer'
              }}>+ Agregar</button>
            </div>

            <div>
              {employeesData.map(e => (
                <div key={e.id} style={{
                  backgroundColor: 'white',
                  padding: '0.75rem',
                  borderRadius: '0.75rem',
                  border: '1px solid #e5e7eb',
                  marginBottom: '0.5rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between'
                }}>
                  <div>
                    <p style={{ fontWeight: 600, fontSize: '0.875rem', color: '#1f2937', margin: 0 }}>{e.name}</p>
                    <p style={{ fontSize: '0.75rem', color: '#6b7280', margin: 0 }}>@{e.username}</p>
                  </div>
                  {e.role !== 'admin' && (
                    <button onClick={() => setShowConfirm({ type: 'employee', data: e })} style={{
                      color: '#ef4444',
                      fontSize: '0.75rem',
                      fontWeight: 500,
                      padding: '0.25rem 0.75rem',
                      backgroundColor: '#fef2f2',
                      borderRadius: '9999px',
                      border: 'none',
                      cursor: 'pointer'
                    }}>Eliminar</button>
                  )}
                </div>
              ))}
            </div>
          </>
        )}

        {/* CLIENTS TAB */}
        {tab === 'clients' && (
          <>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
              <p style={{ fontSize: '0.875rem', fontWeight: 600, color: '#1f2937', margin: 0 }}>Mis Clientes</p>
              <button onClick={() => { setFormData({}); setModalMode('add_client'); }} style={{
                backgroundColor: '#2563eb',
                color: 'white',
                fontSize: '0.75rem',
                padding: '0.375rem 0.75rem',
                borderRadius: '9999px',
                fontWeight: 500,
                border: 'none',
                cursor: 'pointer'
              }}>+ Agregar</button>
            </div>

            <div>
              {clientsData.map(c => (
                <div key={c.id} style={{
                  backgroundColor: 'white',
                  padding: '0.75rem',
                  borderRadius: '0.75rem',
                  border: '1px solid #e5e7eb',
                  marginBottom: '0.5rem'
                }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                    <div style={{ flex: 1 }}>
                      <p style={{ fontWeight: 600, fontSize: '0.875rem', color: '#1f2937', margin: 0 }}>{c.company}</p>
                      <p style={{ fontSize: '0.75rem', color: '#6b7280', marginTop: '0.25rem' }}>{c.address}</p>
                      <p style={{ fontSize: '0.75rem', color: '#6b7280' }}>{c.contact}</p>
                      {c.email && <p style={{ fontSize: '0.75rem', color: '#2563eb' }}>✉️ {c.email}</p>}
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                      <button onClick={() => { setFormData(c); setModalMode('edit_client'); }} style={{
                        color: '#2563eb',
                        fontSize: '0.75rem',
                        fontWeight: 500,
                        padding: '0.25rem 0.75rem',
                        backgroundColor: '#eff6ff',
                        borderRadius: '9999px',
                        border: 'none',
                        cursor: 'pointer'
                      }}>Editar</button>
                      <button onClick={() => setShowConfirm({ type: 'client', data: c })} style={{
                        color: '#ef4444',
                        fontSize: '0.75rem',
                        fontWeight: 500,
                        padding: '0.25rem 0.75rem',
                        backgroundColor: '#fef2f2',
                        borderRadius: '9999px',
                        border: 'none',
                        cursor: 'pointer'
                      }}>Eliminar</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* MODALS */}
      {selectedVisit && <VisitDetail visit={selectedVisit} onClose={() => setSelectedVisit(null)} />}

      {showConfirm && (
        <ConfirmModal
          title={`¿Eliminar ${showConfirm.type === 'employee' ? 'empleado' : 'cliente'}?`}
          message={`¿Seguro que deseas eliminar a ${showConfirm.data.name || showConfirm.data.company}?`}
          onConfirm={() => showConfirm.type === 'employee' ? handleDeleteEmployee(showConfirm.data.id) : handleDeleteClient(showConfirm.data.id)}
          onCancel={() => setShowConfirm(null)}
        />
      )}

      {/* Form Modal */}
      {modalMode !== 'none' && (
        <div style={{
          position: 'absolute',
          inset: 0,
          backgroundColor: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '1rem',
          zIndex: 20
        }}>
          <div style={{
            backgroundColor: 'white',
            borderRadius: '1rem',
            padding: '1rem',
            width: '100%',
            maxWidth: '20rem'
          }}>
            <h3 style={{ fontWeight: 700, color: '#1f2937', marginBottom: '0.75rem' }}>
              {modalMode === 'add_employee' ? 'Nuevo Empleado' : (modalMode === 'add_client' ? 'Nuevo Cliente' : 'Editar Cliente')}
            </h3>

            <div>
              {modalMode === 'add_employee' ? (
                <>
                  <input
                    placeholder="Nombre completo"
                    value={formData.name || ''}
                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '0.5rem 0.75rem',
                      border: '1px solid #e5e7eb',
                      borderRadius: '0.5rem',
                      fontSize: '0.875rem',
                      marginBottom: '0.5rem'
                    }}
                  />
                  <input
                    placeholder="Usuario"
                    value={formData.username || ''}
                    onChange={e => setFormData({ ...formData, username: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '0.5rem 0.75rem',
                      border: '1px solid #e5e7eb',
                      borderRadius: '0.5rem',
                      fontSize: '0.875rem',
                      marginBottom: '0.5rem'
                    }}
                  />
                  <input
                    type="password"
                    placeholder="Contraseña"
                    value={formData.password || ''}
                    onChange={e => setFormData({ ...formData, password: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '0.5rem 0.75rem',
                      border: '1px solid #e5e7eb',
                      borderRadius: '0.5rem',
                      fontSize: '0.875rem',
                      marginBottom: '1rem'
                    }}
                  />
                </>
              ) : (
                <>
                  <input
                    placeholder="Nombre de empresa"
                    value={formData.company || ''}
                    onChange={e => setFormData({ ...formData, company: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '0.5rem 0.75rem',
                      border: '1px solid #e5e7eb',
                      borderRadius: '0.5rem',
                      fontSize: '0.875rem',
                      marginBottom: '0.5rem'
                    }}
                  />
                  <input
                    placeholder="Dirección"
                    value={formData.address || ''}
                    onChange={e => setFormData({ ...formData, address: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '0.5rem 0.75rem',
                      border: '1px solid #e5e7eb',
                      borderRadius: '0.5rem',
                      fontSize: '0.875rem',
                      marginBottom: '0.5rem'
                    }}
                  />
                  <input
                    placeholder="Nombre de contacto"
                    value={formData.contact || ''}
                    onChange={e => setFormData({ ...formData, contact: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '0.5rem 0.75rem',
                      border: '1px solid #e5e7eb',
                      borderRadius: '0.5rem',
                      fontSize: '0.875rem',
                      marginBottom: '0.5rem'
                    }}
                  />
                  <input
                    placeholder="Correo electrónico (opcional)"
                    value={formData.email || ''}
                    onChange={e => setFormData({ ...formData, email: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '0.5rem 0.75rem',
                      border: '1px solid #e5e7eb',
                      borderRadius: '0.5rem',
                      fontSize: '0.875rem',
                      marginBottom: '1rem'
                    }}
                  />
                </>
              )}
            </div>

            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button onClick={() => setModalMode('none')} style={{
                flex: 1,
                padding: '0.5rem',
                backgroundColor: '#e5e7eb',
                color: '#1f2937',
                borderRadius: '0.75rem',
                fontSize: '0.875rem',
                fontWeight: 500,
                border: 'none',
                cursor: 'pointer'
              }}>Cancelar</button>
              <button
                onClick={modalMode === 'add_employee' ? handleAddEmployee : handleClientSubmit}
                style={{
                  flex: 1,
                  padding: '0.5rem',
                  backgroundColor: '#2563eb',
                  color: 'white',
                  borderRadius: '0.75rem',
                  fontSize: '0.875rem',
                  fontWeight: 500,
                  border: 'none',
                  cursor: 'pointer'
                }}
              >{modalMode === 'edit_client' ? 'Guardar' : 'Guardar'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
