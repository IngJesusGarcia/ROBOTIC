import { useState, useEffect } from 'react';
import api from '../api';
import ConfirmModal from '../components/ConfirmModal';

const EMPTY_PROY = { grupo_id: '', nombre: '', descripcion: '', fecha_entrega: '' };
const EMPTY_RUB  = { criterio: '', nivel: 'Excelente', descripcion: '', puntos_maximos: 10 };

export default function Proyectos() {
  const [grupos, setGrupos]       = useState([]);
  const [proyectos, setProyectos] = useState([]);
  const [modal, setModal]         = useState(false);
  const [rubModal, setRubModal]   = useState(false);
  const [form, setForm]           = useState(EMPTY_PROY);
  const [rubForm, setRubForm]     = useState(EMPTY_RUB);
  const [editId, setEditId]       = useState(null);
  const [selProy, setSelProy]     = useState(null);
  const [saving, setSaving]       = useState(false);
  const [error, setError]         = useState('');
  const [success, setSuccess]     = useState('');
  const [filtroGrupo, setFiltro]  = useState('');
  const [confirmDelete, setConfirmDelete] = useState({ isOpen: false, id: null });
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => { api.get('/grupos').then(r => setGrupos(r.data)); }, []);
  const cargar = () => {
    const params = filtroGrupo ? { grupo_id: filtroGrupo } : {};
    api.get('/proyectos', { params }).then(r => setProyectos(r.data));
  };
  useEffect(() => { cargar(); }, [filtroGrupo]);

  const guardar = async (e) => {
    e.preventDefault(); setSaving(true); setError('');
    try {
      if (editId) await api.put(`/proyectos/${editId}`, form);
      else        await api.post('/proyectos', form);
      setSuccess('Proyecto guardado.'); setModal(false); cargar();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) { setError(err.response?.data?.message || 'Error.'); }
    finally { setSaving(false); }
  };

  const guardarRubrica = async (e) => {
    e.preventDefault(); setSaving(true); setError('');
    try {
      await api.post(`/proyectos/${selProy.id}/rubricas`, rubForm);
      // Recargar proyecto para ver rúbricas actualizadas
      const r = await api.get(`/proyectos/${selProy.id}`);
      setSelProy(r.data);
      setRubForm(EMPTY_RUB);
      setSuccess('Rúbrica agregada.');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) { setError(err.response?.data?.message || 'Error.'); }
    finally { setSaving(false); }
  };

  const handleDeleteClick = (id) => {
      setConfirmDelete({ isOpen: true, id });
  };

  const confirmEliminarRubrica = async () => {
      setIsDeleting(true);
      try {
          await api.delete(`/rubricas/${confirmDelete.id}`);
          const r = await api.get(`/proyectos/${selProy.id}`);
          setSelProy(r.data);
          setConfirmDelete({ isOpen: false, id: null });
      } catch {
          alert("Error al eliminar");
      } finally {
          setIsDeleting(false);
      }
  };

  const abrirRubricas = async (proy) => {
    const r = await api.get(`/proyectos/${proy.id}`);
    setSelProy(r.data); setRubModal(true); setError('');
  };

  return (
    <div>
      {success && <div className="alert alert-success">✅ {success}</div>}

      <div className="page-toolbar">
        <div>
          <h2 style={{ fontSize: '22px', fontWeight: 700 }}>Proyectos & Rúbricas</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>{proyectos.length} proyectos activos</p>
        </div>
        <div className="page-actions">
          <select className="form-control" style={{ width: '200px' }} value={filtroGrupo} onChange={e => setFiltro(e.target.value)}>
            <option value="">Todos los grupos</option>
            {grupos.map(g => <option key={g.id} value={g.id}>{g.nombre}</option>)}
          </select>
          <button className="btn btn-primary" onClick={() => { setEditId(null); setForm({...EMPTY_PROY, grupo_id: filtroGrupo}); setError(''); setModal(true); }}>+ Nuevo Proyecto</button>
        </div>
      </div>

      <div className="grid-2">
        {proyectos.map(p => (
          <div key={p.id} className="card">
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:'12px' }}>
              <span className="badge badge-purple">{p.grupo?.nombre}</span>
              <div style={{ display:'flex', gap:'6px' }}>
                <button className="btn btn-ghost btn-sm" onClick={() => { setEditId(p.id); setForm({ grupo_id: p.grupo_id, nombre: p.nombre, descripcion: p.descripcion||'', fecha_entrega: p.fecha_entrega||'' }); setModal(true); }}>✏️</button>
                <button className="btn btn-ghost btn-sm" onClick={() => abrirRubricas(p)}>📋 Rúbricas ({p.rubricas?.length || 0})</button>
              </div>
            </div>
            <h3 style={{ fontWeight:700, fontSize:'16px', marginBottom:'6px' }}>{p.nombre}</h3>
            {p.descripcion && <p style={{ color:'var(--text-secondary)', fontSize:'13px', marginBottom:'10px' }}>{p.descripcion}</p>}
            {p.fecha_entrega && <p style={{ fontSize:'12px', color:'var(--text-muted)' }}>📅 Entrega: {new Date(p.fecha_entrega+'T12:00').toLocaleDateString('es-MX')}</p>}
          </div>
        ))}
        {proyectos.length === 0 && (
          <div className="empty-state" style={{ gridColumn:'1/-1' }}>
            <div className="empty-icon">🔧</div>
            <h3>Sin proyectos</h3>
            <p>Crea tu primer proyecto para asignarlo a un grupo.</p>
            <button className="btn btn-primary" onClick={() => setModal(true)}>+ Nuevo Proyecto</button>
          </div>
        )}
      </div>

      {/* Modal proyecto */}
      {modal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setModal(false)}>
          <div className="modal">
            <div className="modal-header">
              <h3 className="modal-title">{editId ? '✏️ Editar Proyecto' : '+ Nuevo Proyecto'}</h3>
              <button className="modal-close" onClick={() => setModal(false)}>✕</button>
            </div>
            {error && <div className="alert alert-error">⚠ {error}</div>}
            <form onSubmit={guardar}>
              <div className="form-group">
                <label className="form-label">Grupo *</label>
                <select className="form-control" value={form.grupo_id} onChange={e => setForm({...form, grupo_id: e.target.value})} required>
                  <option value="">Seleccionar...</option>
                  {grupos.map(g => <option key={g.id} value={g.id}>{g.nombre}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Nombre del Proyecto *</label>
                <input className="form-control" value={form.nombre} onChange={e => setForm({...form, nombre: e.target.value})} required placeholder="Robot seguidor de línea..." />
              </div>
              <div className="form-group">
                <label className="form-label">Descripción</label>
                <textarea className="form-control" value={form.descripcion} onChange={e => setForm({...form, descripcion: e.target.value})} placeholder="Describe el objetivo del proyecto..." />
              </div>
              <div className="form-group">
                <label className="form-label">Fecha de entrega</label>
                <input type="date" className="form-control" value={form.fecha_entrega} onChange={e => setForm({...form, fecha_entrega: e.target.value})} />
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-ghost" onClick={() => setModal(false)}>Cancelar</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Guardando...' : (editId ? 'Actualizar' : 'Crear')}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal rúbricas */}
      {rubModal && selProy && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setRubModal(false)}>
          <div className="modal" style={{ maxWidth:'700px' }}>
            <div className="modal-header">
              <h3 className="modal-title">📋 Rúbricas — {selProy.nombre}</h3>
              <button className="modal-close" onClick={() => setRubModal(false)}>✕</button>
            </div>
            {error && <div className="alert alert-error">⚠ {error}</div>}

            {selProy.rubricas?.length > 0 && (
              <div className="table-wrapper" style={{ marginBottom:'20px' }}>
                <table>
                  <thead><tr><th>Criterio</th><th>Nivel</th><th>Descripción</th><th>Pts. Máx.</th><th></th></tr></thead>
                  <tbody>
                    {selProy.rubricas.map(r => (
                      <tr key={r.id}>
                        <td style={{fontWeight:600}}>{r.criterio}</td>
                        <td><span className="badge badge-blue">{r.nivel}</span></td>
                        <td style={{fontSize:'12px',color:'var(--text-secondary)'}}>{r.descripcion||'—'}</td>
                        <td style={{fontWeight:700,color:'var(--accent-light)'}}>{r.puntos_maximos}</td>
                        <td><button className="btn btn-danger btn-sm" onClick={() => handleDeleteClick(r.id)}>🗑</button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div style={{padding:'12px 16px',background:'var(--bg-secondary)',fontSize:'13px',borderTop:'1px solid var(--border)'}}>
                  Total puntos máximos: <strong style={{color:'var(--accent-light)'}}>{selProy.rubricas.reduce((s,r)=>s+r.puntos_maximos,0)}</strong>
                </div>
              </div>
            )}

            <div style={{borderTop:'1px solid var(--border)',paddingTop:'16px'}}>
              <p style={{fontWeight:700,marginBottom:'12px'}}>+ Agregar Rúbrica</p>
              <form onSubmit={guardarRubrica}>
                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label">Criterio *</label>
                    <input className="form-control" value={rubForm.criterio} onChange={e => setRubForm({...rubForm, criterio: e.target.value})} placeholder="Ej: Diseño, Funcionalidad..." required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Nivel</label>
                    <select className="form-control" value={rubForm.nivel} onChange={e => setRubForm({...rubForm, nivel: e.target.value})}>
                      {['Excelente','Bueno','Regular','Deficiente'].map(n => <option key={n}>{n}</option>)}
                    </select>
                  </div>
                </div>
                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label">Descripción</label>
                    <input className="form-control" value={rubForm.descripcion} onChange={e => setRubForm({...rubForm, descripcion: e.target.value})} placeholder="Descripción del nivel..." />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Puntos Máximos *</label>
                    <input type="number" min="1" className="form-control" value={rubForm.puntos_maximos} onChange={e => setRubForm({...rubForm, puntos_maximos: parseInt(e.target.value)})} required />
                  </div>
                </div>
                <div style={{display:'flex',justifyContent:'flex-end',gap:'8px'}}>
                  <button type="button" className="btn btn-ghost" onClick={() => setRubModal(false)}>Cerrar</button>
                  <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Agregando...' : '+ Agregar Rúbrica'}</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
      <ConfirmModal 
          isOpen={confirmDelete.isOpen}
          onClose={() => setConfirmDelete({ isOpen: false, id: null })}
          onConfirm={confirmEliminarRubrica}
          loading={isDeleting}
          title="¿Eliminar Rúbrica?"
          message="Esta acción no se puede deshacer."
      />
    </div>
  );
}
