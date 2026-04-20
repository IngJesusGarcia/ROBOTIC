import { useState, useEffect } from 'react';
import api from '../api';

const EMPTY = { nombre: '', apellido: '', grupo_id: '', nombre_padre: '', telefono_padre: '' };

export default function Alumnos() {
  const [alumnos, setAlumnos]     = useState([]);
  const [grupos, setGrupos]       = useState([]);
  const [loading, setLoading]     = useState(true);
  const [modal, setModal]         = useState(false);
  const [modalCsv, setModalCsv]   = useState(false);
  const [csvGrupo, setCsvGrupo]   = useState('');
  const [csvPreview, setCsvPreview] = useState([]);
  const [form, setForm]           = useState(EMPTY);
  const [editId, setEditId]       = useState(null);
  const [saving, setSaving]       = useState(false);
  const [error, setError]         = useState('');
  const [success, setSuccess]     = useState('');
  const [buscar, setBuscar]       = useState('');
  const [filtroGrupo, setFiltroGrupo] = useState('');

  const cargar = () => {
    const params = {};
    if (filtroGrupo) params.grupo_id = filtroGrupo;
    if (buscar)      params.buscar   = buscar;
    api.get('/alumnos', { params }).then(r => { setAlumnos(r.data); setLoading(false); });
  };

  useEffect(() => {
    api.get('/grupos').then(r => setGrupos(r.data));
  }, []);

  useEffect(() => { cargar(); }, [buscar, filtroGrupo]);

  const abrirModal = (a = null) => {
    setEditId(a?.id || null);
    setForm(a ? { nombre: a.nombre, apellido: a.apellido, grupo_id: a.grupo_id, nombre_padre: a.nombre_padre || '', telefono_padre: a.telefono_padre || '' } : EMPTY);
    setError(''); setModal(true);
  };

  const guardar = async (e) => {
    e.preventDefault(); setSaving(true); setError('');
    try {
      if (editId) await api.put(`/alumnos/${editId}`, form);
      else        await api.post('/alumnos', form);
      setSuccess(editId ? 'Alumno actualizado.' : 'Alumno registrado.'); setModal(false); cargar();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Error al guardar.');
    } finally { setSaving(false); }
  };

  const eliminar = async (id) => {
    if (!confirm('¿Desactivar este alumno? Solo se desactiva, no se borra.')) return;
    await api.delete(`/alumnos/${id}`);
    setSuccess('Alumno desactivado.'); cargar();
    setTimeout(() => setSuccess(''), 3000);
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) {
      setCsvPreview([]);
      return;
    }
    const reader = new FileReader();
    reader.onload = (event) => {
      const buffer = event.target.result;
      let text = new TextDecoder("utf-8").decode(buffer);
      
      // Si falla UTF-8 (carácter de reemplazo), usamos Windows-1252 que abarca Excel clásico
      if (text.includes('')) {
        text = new TextDecoder("windows-1252").decode(buffer);
      }

      // Corrección mágica para archivos exportados "CSV (MS-DOS)" (CP850) o Mac
      text = text.replace(/Ö/g, 'Í')       // Í
                 .replace(/µ/g, 'Á')       // Á
                 .replace(/\x90/g, 'É')    // É
                 .replace(/à/g, 'Ó')       // Ó
                 .replace(/é/g, 'Ú')       // Ú
                 .replace(/¥/g, 'Ñ')       // Ñ
                 .replace(/¤/g, 'ñ')       // ñ
                 .replace(/¡/g, 'í')       // í
                 .replace(/¢/g, 'ó')       // ó
                 .replace(/£/g, 'ú')       // ú
                 .replace(/\x82/g, 'é')    // é
                 .replace(/\xA0/g, 'á');    // á (NBSP en 1252)

      const lines = text.split(/\r?\n/).filter(l => l.trim().length > 0);
      const parsed = [];
      lines.forEach(line => {
        line = line.replace(/"/g, '').trim();
        let parts = line.split(/[,;\t]/);
        if (parts.length >= 3 && parts.some(p => p.trim() !== '')) {
           const ap = parts[0].trim();
           const am = parts[1].trim();
           const nom = parts.slice(2).join(' ').trim();
           parsed.push({ apellido: (ap + ' ' + am).trim(), nombre: nom });
        } else {
           let words = line.replace(/[,;\t]/g, ' ').split(/\s+/).filter(w => w.trim() !== '');
           if (words.length >= 3) {
             parsed.push({ apellido: words[0] + ' ' + words[1], nombre: words.slice(2).join(' ') });
           } else if (words.length === 2) {
             parsed.push({ apellido: words[0], nombre: words[1] });
           } else if (words.length === 1) {
             parsed.push({ apellido: '---', nombre: words[0] });
           }
        }
      });
      setCsvPreview(parsed);
    };
    reader.readAsArrayBuffer(file);
  };

  const enviarCsv = async () => {
    if(!csvGrupo) { setError("Seleccione un grupo"); return; }
    setSaving(true); setError('');
    try {
      await api.post('/alumnos/bulk', { grupo_id: csvGrupo, alumnos: csvPreview });
      setSuccess(`${csvPreview.length} alumnos importados.`);
      setModalCsv(false);
      setCsvPreview([]);
      setCsvGrupo('');
      cargar();
      setTimeout(() => setSuccess(''), 3000);
    } catch(err) {
      setError(err.response?.data?.message || 'Error al importar CSV.');
    } finally { setSaving(false); }
  };

  return (
    <div>
      {success && <div className="alert alert-success">✅ {success}</div>}

      <div className="page-toolbar">
        <div>
          <h2 style={{ fontSize: '22px', fontWeight: 700 }}>Alumnos</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>{alumnos.length} alumnos activos</p>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button className="btn btn-success" onClick={() => { setError(''); setModalCsv(true); setCsvPreview([]); }}>📄 Cargar CSV</button>
          <button className="btn btn-primary" onClick={() => abrirModal()}>+ Nuevo Alumno</button>
        </div>
      </div>

      {/* Filtros */}
      <div style={{ display: 'flex', gap: '12px', marginBottom: '20px', flexWrap: 'wrap' }}>
        <div className="search-bar" style={{ flex: 1, minWidth: '200px' }}>
          <span>🔍</span>
          <input placeholder="Buscar por nombre..." value={buscar} onChange={e => setBuscar(e.target.value)} />
        </div>
        <select className="form-control" style={{ width: '200px' }} value={filtroGrupo} onChange={e => setFiltroGrupo(e.target.value)}>
          <option value="">Todos los grupos</option>
          {grupos.map(g => <option key={g.id} value={g.id}>{g.nombre}</option>)}
        </select>
      </div>

      {loading ? <div className="loading-center"><div className="spinner"></div></div> : (
        <div className="card">
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Alumno</th>
                  <th>Grupo</th>
                  <th>Tutor / Padre</th>
                  <th>Teléfono</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {alumnos.map(a => (
                  <tr key={a.id}>
                    <td>
                      <div style={{ fontWeight: 600 }}>{a.nombre} {a.apellido}</div>
                    </td>
                    <td><span className="badge badge-purple">{a.grupo?.nombre || '—'}</span></td>
                    <td style={{ color: 'var(--text-secondary)' }}>{a.nombre_padre || '—'}</td>
                    <td>
                      {a.telefono_padre ? (
                        <a href={`https://wa.me/${a.telefono_padre.replace(/[^0-9]/g,'')}`} target="_blank" rel="noreferrer"
                           style={{ color: '#25d366', textDecoration: 'none', fontFamily: 'monospace', fontSize: '13px' }}>
                          📱 {a.telefono_padre}
                        </a>
                      ) : '—'}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '6px' }}>
                        <button className="btn btn-ghost btn-sm" onClick={() => abrirModal(a)}>✏️ Editar</button>
                        <button className="btn btn-danger btn-sm" onClick={() => eliminar(a.id)}>🗑</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {alumnos.length === 0 && (
              <div className="empty-state">
                <div className="empty-icon">👥</div>
                <h3>Sin alumnos</h3>
                <p>Agrega tu primer alumno o ajusta los filtros.</p>
                <button className="btn btn-primary" onClick={() => abrirModal()}>+ Nuevo Alumno</button>
              </div>
            )}
          </div>
        </div>
      )}

      {modal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setModal(false)}>
          <div className="modal">
            <div className="modal-header">
              <h3 className="modal-title">{editId ? '✏️ Editar Alumno' : '+ Nuevo Alumno'}</h3>
              <button className="modal-close" onClick={() => setModal(false)}>✕</button>
            </div>
            {error && <div className="alert alert-error">⚠ {error}</div>}
            <form onSubmit={guardar}>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Nombre(s) *</label>
                  <input className="form-control" value={form.nombre} onChange={e => setForm({...form, nombre: e.target.value})} required placeholder="Carlos" />
                </div>
                <div className="form-group">
                  <label className="form-label">Apellidos *</label>
                  <input className="form-control" value={form.apellido} onChange={e => setForm({...form, apellido: e.target.value})} required placeholder="Ramírez López" />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Grupo *</label>
                <select className="form-control" value={form.grupo_id} onChange={e => setForm({...form, grupo_id: e.target.value})} required>
                  <option value="">Seleccionar grupo...</option>
                  {grupos.map(g => <option key={g.id} value={g.id}>{g.nombre} — {g.materia}</option>)}
                </select>
              </div>
              <div style={{ borderTop: '1px solid var(--border)', paddingTop: '16px', marginTop: '8px', marginBottom: '16px' }}>
                <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '12px' }}>INFORMACIÓN DE CONTACTO (PADRE/TUTOR)</p>
              </div>
              <div className="form-group">
                <label className="form-label">Nombre del Padre/Tutor</label>
                <input className="form-control" value={form.nombre_padre} onChange={e => setForm({...form, nombre_padre: e.target.value})} placeholder="Roberto Ramírez" />
              </div>
              <div className="form-group">
                <label className="form-label">Teléfono (formato internacional)</label>
                <input className="form-control" value={form.telefono_padre} onChange={e => setForm({...form, telefono_padre: e.target.value})} placeholder="+5215512345678" />
                <p style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>Incluye código de país. Ej: +52 para México</p>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-ghost" onClick={() => setModal(false)}>Cancelar</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Guardando...' : (editId ? 'Actualizar' : 'Registrar')}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {modalCsv && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setModalCsv(false)}>
          <div className="modal">
            <div className="modal-header">
              <h3 className="modal-title">📄 Cargar Alumnos (CSV)</h3>
              <button className="modal-close" onClick={() => setModalCsv(false)}>✕</button>
            </div>
            {error && <div className="alert alert-error">⚠ {error}</div>}
            
            <div className="form-group">
              <label className="form-label">Grupo destino *</label>
              <select className="form-control" value={csvGrupo} onChange={e => setCsvGrupo(e.target.value)} required>
                <option value="">Seleccionar grupo...</option>
                {grupos.map(g => <option key={g.id} value={g.id}>{g.nombre} — {g.materia}</option>)}
              </select>
            </div>
            
            <div className="form-group">
              <label className="form-label">Archivo CSV / TXT *</label>
              <input type="file" accept=".csv, .txt" className="form-control" onChange={handleFileUpload} />
              <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '8px', lineHeight: '1.4' }}>
                El archivo debe contener a los alumnos en <b>una sola fila (columna)</b> o separados por comas/puntos y comas.<br/>
                El orden esperado es: <b>Apellido Paterno, Apellido Materno y Nombre(s)</b>.
              </p>
            </div>
            
            {csvPreview.length > 0 && (
              <div style={{ marginTop: '16px', maxHeight: '250px', overflowY: 'auto', border: '1px solid var(--border)', borderRadius: '6px' }}>
                 <table className="table" style={{ width: '100%', fontSize: '13px', margin: 0 }}>
                   <thead><tr><th>Apellidos</th><th>Nombre(s)</th></tr></thead>
                   <tbody>
                     {csvPreview.map((a, i) => <tr key={i}><td>{a.apellido}</td><td>{a.nombre}</td></tr>)}
                   </tbody>
                 </table>
              </div>
            )}
            
            <div className="modal-footer">
              <button type="button" className="btn btn-ghost" onClick={() => { setCsvPreview([]); setCsvGrupo(''); setModalCsv(false); }}>Cancelar</button>
              <button type="button" className="btn btn-primary" onClick={enviarCsv} disabled={saving || csvPreview.length === 0 || !csvGrupo}>
                {saving ? 'Importando...' : `Importar ${csvPreview.length} alumnos`}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
