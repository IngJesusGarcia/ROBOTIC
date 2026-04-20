import { useState, useEffect } from 'react';
import api from '../api';

const EMPTY = { nombre: '', materia: '', nivel: 'secundaria', grado: '', ciclo_escolar: '2024-2025' };

export default function Grupos() {
  const [grupos, setGrupos]         = useState([]);
  const [loading, setLoading]       = useState(true);
  const [modal, setModal]           = useState(false);
  const [form, setForm]             = useState(EMPTY);
  const [editId, setEditId]         = useState(null);
  const [saving, setSaving]         = useState(false);
  const [error, setError]           = useState('');
  const [success, setSuccess]       = useState('');

  const cargar = () => api.get('/grupos').then(r => { setGrupos(r.data); setLoading(false); });
  useEffect(() => { cargar(); }, []);

  const abrirModal = (g = null) => {
    setEditId(g?.id || null);
    setForm(g ? { nombre: g.nombre, materia: g.materia, nivel: g.nivel, grado: g.grado || '', ciclo_escolar: g.ciclo_escolar } : EMPTY);
    setError(''); setModal(true);
  };

  const guardar = async (e) => {
    e.preventDefault(); setSaving(true); setError('');
    try {
      if (editId) await api.put(`/grupos/${editId}`, form);
      else        await api.post('/grupos', form);
      setSuccess(editId ? 'Grupo actualizado.' : 'Grupo creado.'); setModal(false); cargar();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Error al guardar.');
    } finally { setSaving(false); }
  };

  const eliminar = async (id) => {
    if (!confirm('¿Desactivar este grupo?')) return;
    await api.delete(`/grupos/${id}`);
    setSuccess('Grupo desactivado.'); cargar();
    setTimeout(() => setSuccess(''), 3000);
  };

  const MATERIAS = ['Robótica', 'Informática y TIC', 'Programación', 'Otro'];

  return (
    <div>
      {success && <div className="alert alert-success">✅ {success}</div>}
      <div className="page-toolbar">
        <div>
          <h2 style={{ fontSize: '22px', fontWeight: 700 }}>Grupos</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>{grupos.length} grupos activos</p>
        </div>
        <button className="btn btn-primary" onClick={() => abrirModal()}>+ Nuevo Grupo</button>
      </div>

      {loading ? <div className="loading-center"><div className="spinner"></div></div> : (
        <div className="grid-3">
          {grupos.map(g => (
            <div key={g.id} className="card" style={{ position: 'relative' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                <span className={`badge ${g.nivel === 'secundaria' ? 'badge-blue' : 'badge-purple'}`}>{g.nivel}</span>
                <div style={{ display: 'flex', gap: '6px' }}>
                  <button className="btn btn-ghost btn-sm" onClick={() => abrirModal(g)}>✏️</button>
                  <button className="btn btn-danger btn-sm" onClick={() => eliminar(g.id)}>🗑</button>
                </div>
              </div>
              <h3 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '6px' }}>{g.nombre}</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '13px', marginBottom: '12px' }}>{g.materia}</p>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Ciclo: {g.ciclo_escolar}</span>
                <span className="badge badge-green">{g.alumnos_count} alumnos</span>
              </div>
            </div>
          ))}
          {grupos.length === 0 && (
            <div className="empty-state" style={{ gridColumn: '1 / -1' }}>
              <div className="empty-icon">🏫</div>
              <h3>Sin grupos</h3>
              <p>Crea tu primer grupo para comenzar.</p>
              <button className="btn btn-primary" onClick={() => abrirModal()}>+ Crear Grupo</button>
            </div>
          )}
        </div>
      )}

      {modal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setModal(false)}>
          <div className="modal">
            <div className="modal-header">
              <h3 className="modal-title">{editId ? '✏️ Editar Grupo' : '+ Nuevo Grupo'}</h3>
              <button className="modal-close" onClick={() => setModal(false)}>✕</button>
            </div>
            {error && <div className="alert alert-error">⚠ {error}</div>}
            <form onSubmit={guardar}>
              <div className="form-group">
                <label className="form-label">Nombre del Grupo *</label>
                <input className="form-control" value={form.nombre} onChange={e => setForm({...form, nombre: e.target.value})} placeholder="Ej: 1° A Robótica" required />
              </div>
              <div className="form-group">
                <label className="form-label">Materia *</label>
                <select className="form-control" value={form.materia} onChange={e => setForm({...form, materia: e.target.value})} required>
                  <option value="">Seleccionar...</option>
                  {MATERIAS.map(m => <option key={m} value={m}>{m}</option>)}
                </select>
              </div>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Nivel *</label>
                  <select className="form-control" value={form.nivel} onChange={e => setForm({...form, nivel: e.target.value})}>
                    <option value="secundaria">Secundaria</option>
                    <option value="preparatoria">Preparatoria</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Grado</label>
                  <input className="form-control" value={form.grado} onChange={e => setForm({...form, grado: e.target.value})} placeholder="1°, 2°, 3°..." />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Ciclo Escolar *</label>
                <input className="form-control" value={form.ciclo_escolar} onChange={e => setForm({...form, ciclo_escolar: e.target.value})} placeholder="2024-2025" required />
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-ghost" onClick={() => setModal(false)}>Cancelar</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Guardando...' : (editId ? 'Actualizar' : 'Crear Grupo')}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
