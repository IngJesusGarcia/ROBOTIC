import { useState, useEffect } from 'react';
import api from '../api';

export default function Asistencia() {
  const [grupos, setGrupos]     = useState([]);
  const [grupo, setGrupo]       = useState('');
  const [fecha, setFecha]       = useState(new Date().toISOString().split('T')[0]);
  const [lista, setLista]       = useState([]);
  const [loading, setLoading]   = useState(false);
  const [saving, setSaving]     = useState(false);
  const [success, setSuccess]   = useState('');
  const [error, setError]       = useState('');

  useEffect(() => { api.get('/grupos').then(r => setGrupos(r.data)); }, []);

  const cargarLista = async () => {
    if (!grupo || !fecha) return;
    setLoading(true); setError('');
    try {
      const r = await api.get('/asistencias', { params: { grupo_id: grupo, fecha } });
      setLista(r.data.lista.map(a => ({ ...a, estado: a.estado === 'sin_registro' ? 'presente' : a.estado })));
    } catch {
      setError('No se pudo cargar la lista.');
    } finally { setLoading(false); }
  };

  const marcarTodos = (estado) => setLista(lista.map(a => ({ ...a, estado })));

  const cambiarEstado = (alumnoId, estado) =>
    setLista(lista.map(a => a.alumno_id === alumnoId ? { ...a, estado } : a));

  const guardar = async () => {
    if (lista.length === 0) return;
    setSaving(true); setError('');
    try {
      await api.post('/asistencias/bulk', {
        fecha,
        asistencias: lista.map(a => ({ alumno_id: a.alumno_id, estado: a.estado })),
      });
      setSuccess(`✅ Asistencia guardada — ${lista.length} alumnos.`);
      setTimeout(() => setSuccess(''), 4000);
    } catch {
      setError('Error al guardar asistencia.');
    } finally { setSaving(false); }
  };

  const stats = {
    presentes: lista.filter(a => a.estado === 'presente').length,
    faltas:    lista.filter(a => a.estado === 'falta').length,
    retardos:  lista.filter(a => a.estado === 'retardo').length,
  };

  return (
    <div>
      {success && <div className="alert alert-success">{success}</div>}
      {error   && <div className="alert alert-error">⚠ {error}</div>}

      <div className="page-toolbar">
        <div>
          <h2 style={{ fontSize: '22px', fontWeight: 700 }}>Registro de Asistencia</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>Registro rápido por grupo</p>
        </div>
        {lista.length > 0 && (
          <button className="btn btn-primary" onClick={guardar} disabled={saving}>
            {saving ? '💾 Guardando...' : `💾 Guardar Asistencia (${lista.length})`}
          </button>
        )}
      </div>

      {/* Selector */}
      <div className="card" style={{ marginBottom: '20px' }}>
        <div className="grid-2">
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Grupo</label>
            <select className="form-control" value={grupo} onChange={e => setGrupo(e.target.value)}>
              <option value="">Seleccionar grupo...</option>
              {grupos.map(g => <option key={g.id} value={g.id}>{g.nombre}</option>)}
            </select>
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Fecha</label>
            <input type="date" className="form-control" value={fecha} onChange={e => setFecha(e.target.value)} />
          </div>
        </div>
        <div style={{ marginTop: '16px', display: 'flex', gap: '10px' }}>
          <button className="btn btn-primary" onClick={cargarLista} disabled={!grupo || !fecha || loading}>
            {loading ? '⏳ Cargando...' : '📋 Cargar Lista'}
          </button>
        </div>
      </div>

      {/* Lista de alumnos */}
      {lista.length > 0 && (
        <>
          {/* Stats rápidas */}
          <div className="stats-grid" style={{ gridTemplateColumns: '1fr 1fr 1fr', marginBottom: '16px' }}>
            <div className="stat-card">
              <div className="stat-icon green">✅</div>
              <div><div className="stat-value" style={{ color: 'var(--success)' }}>{stats.presentes}</div><div className="stat-label">Presentes</div></div>
            </div>
            <div className="stat-card">
              <div className="stat-icon red">❌</div>
              <div><div className="stat-value" style={{ color: 'var(--danger)' }}>{stats.faltas}</div><div className="stat-label">Faltas</div></div>
            </div>
            <div className="stat-card">
              <div className="stat-icon orange">⏰</div>
              <div><div className="stat-value" style={{ color: 'var(--warning)' }}>{stats.retardos}</div><div className="stat-label">Retardos</div></div>
            </div>
          </div>

          {/* Botones "Marcar todos" */}
          <div style={{ display: 'flex', gap: '8px', marginBottom: '16px', alignItems: 'center' }}>
            <span style={{ color: 'var(--text-muted)', fontSize: '13px' }}>Marcar todos:</span>
            <button className="asistencia-btn presente active" onClick={() => marcarTodos('presente')}>✅ Todos presentes</button>
            <button className="asistencia-btn falta active" onClick={() => marcarTodos('falta')}>❌ Todos ausentes</button>
          </div>

          {/* Tabla de asistencia */}
          <div className="card">
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Alumno</th>
                    <th>Estado de Asistencia</th>
                  </tr>
                </thead>
                <tbody>
                  {lista.map((a, i) => (
                    <tr key={a.alumno_id}>
                      <td style={{ color: 'var(--text-muted)', width: '40px' }}>{i + 1}</td>
                      <td style={{ fontWeight: 600 }}>{a.nombre}</td>
                      <td>
                        <div style={{ display: 'flex', gap: '8px' }}>
                          {['presente', 'falta', 'retardo'].map(estado => (
                            <button
                              key={estado}
                              className={`asistencia-btn ${estado}${a.estado === estado ? ' active' : ''}`}
                              onClick={() => cambiarEstado(a.alumno_id, estado)}
                            >
                              {estado === 'presente' ? '✅' : estado === 'falta' ? '❌' : '⏰'} {estado.charAt(0).toUpperCase() + estado.slice(1)}
                            </button>
                          ))}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div style={{ marginTop: '16px', display: 'flex', justifyContent: 'flex-end' }}>
            <button className="btn btn-primary btn-lg" onClick={guardar} disabled={saving}>
              {saving ? '💾 Guardando...' : `💾 Guardar Asistencia de ${lista.length} Alumnos`}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
