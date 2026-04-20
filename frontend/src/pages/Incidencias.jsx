import { useState, useEffect } from 'react';
import api from '../api';

const TIPOS = [
  { value: 'conducta', label: '😤 Conducta',     color: 'badge-red' },
  { value: 'retardo',  label: '⏰ Retardo',       color: 'badge-yellow' },
  { value: 'tarea',    label: '📚 Tarea',         color: 'badge-blue' },
  { value: 'otro',     label: '📌 Otro',          color: 'badge-gray' },
];
const GRAVEDADES = [
  { value: 'leve',  label: 'Leve',  bg: 'rgba(16,185,129,0.2)',  color: '#34d399' },
  { value: 'media', label: 'Media', bg: 'rgba(245,158,11,0.2)',  color: '#fbbf24' },
  { value: 'grave', label: 'Grave', bg: 'rgba(239,68,68,0.2)',   color: '#f87171' },
];

export default function Incidencias() {
  const [tab, setTab]               = useState('nueva');
  const [alumnos, setAlumnos]       = useState([]);
  const [grupos, setGrupos]         = useState([]);
  const [incidencias, setIncidencias] = useState([]);
  const [loading, setLoading]       = useState(false);

  // Formulario nueva incidencia
  const [form, setForm] = useState({
    alumno_id: '', tipo: 'conducta', gravedad: 'leve',
    motivo: '', descripcion_ia: '', fecha: new Date().toISOString().split('T')[0],
  });
  const [generando, setGenerando]   = useState(false);
  const [saving, setSaving]         = useState(false);
  const [error, setError]           = useState('');
  const [success, setSuccess]       = useState('');
  const [filtroGrupo, setFiltroGrupo] = useState('');
  const [alumnoSel, setAlumnoSel]   = useState(null);

  useEffect(() => {
    api.get('/grupos').then(r => setGrupos(r.data));
    api.get('/alumnos').then(r => setAlumnos(r.data));
  }, []);

  const cargarIncidencias = () => {
    setLoading(true);
    const params = filtroGrupo ? { grupo_id: filtroGrupo } : {};
    api.get('/incidencias', { params }).then(r => { setIncidencias(r.data.data || r.data); setLoading(false); });
  };

  useEffect(() => { if (tab === 'lista') cargarIncidencias(); }, [tab, filtroGrupo]);

  const generarIA = async () => {
    if (!form.alumno_id || !form.motivo.trim()) {
      setError('Selecciona un alumno y escribe el motivo primero.'); return;
    }
    setGenerando(true); setError('');
    try {
      const r = await api.post('/incidencias/generar-texto-ia', {
        alumno_id: form.alumno_id,
        tipo:      form.tipo,
        gravedad:  form.gravedad,
        motivo:    form.motivo,
      });
      setForm(prev => ({ ...prev, descripcion_ia: r.data.texto }));
    } catch { setError('Error al conectar con Gemini. Verifica tu API key.'); }
    finally { setGenerando(false); }
  };

  const guardar = async (e) => {
    e.preventDefault();
    if (!form.descripcion_ia.trim()) { setError('Genera o escribe el texto del mensaje primero.'); return; }
    setSaving(true); setError('');
    try {
      await api.post('/incidencias', form);
      setSuccess('✅ Incidencia registrada correctamente.');
      setForm({ alumno_id: '', tipo: 'conducta', gravedad: 'leve', motivo: '', descripcion_ia: '', fecha: new Date().toISOString().split('T')[0] });
      setAlumnoSel(null);
      setTimeout(() => setSuccess(''), 5000);
    } catch (err) { setError(err.response?.data?.message || 'Error al guardar.'); }
    finally { setSaving(false); }
  };

  const abrirWhatsApp = async (inc) => {
    const tel    = inc.alumno?.telefono_padre?.replace(/[^0-9]/g, '');
    const mensaje= inc.descripcion_ia || inc.motivo;
    if (!tel) { alert('Este alumno no tiene teléfono registrado.'); return; }
    const url = `https://wa.me/${tel}?text=${encodeURIComponent(mensaje)}`;
    window.open(url, '_blank');
    await api.patch(`/incidencias/${inc.id}/marcar-enviado`);
    cargarIncidencias();
  };

  const alumnosFiltrados = filtroGrupo ? alumnos.filter(a => a.grupo_id == filtroGrupo) : alumnos;

  // Cuando cambia el alumno, lo buscamos para tener su teléfono en el form
  const onAlumnoChange = (alumnoId) => {
    setForm(prev => ({ ...prev, alumno_id: alumnoId }));
    setAlumnoSel(alumnos.find(a => a.id == alumnoId) || null);
  };

  return (
    <div>
      {success && <div className="alert alert-success">{success}</div>}
      {error   && <div className="alert alert-error">⚠ {error}</div>}

      {/* Tabs */}
      <div style={{ display:'flex', gap:'8px', marginBottom:'24px' }}>
        <button className={`btn ${tab==='nueva' ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setTab('nueva')}>⚡ Nueva Incidencia</button>
        <button className={`btn ${tab==='lista' ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setTab('lista')}>📋 Historial</button>
      </div>

      {/* ─── TAB: NUEVA INCIDENCIA ─── */}
      {tab === 'nueva' && (
        <form onSubmit={guardar}>
          <div className="grid-2" style={{ alignItems:'start' }}>
            {/* Columna izquierda: datos */}
            <div>
              <div className="card" style={{ marginBottom:'16px' }}>
                <div className="card-title">👤 1. Seleccionar Alumno</div>
                <div className="form-group">
                  <label className="form-label">Filtrar por grupo</label>
                  <select className="form-control" value={filtroGrupo} onChange={e => setFiltroGrupo(e.target.value)}>
                    <option value="">Todos los grupos</option>
                    {grupos.map(g => <option key={g.id} value={g.id}>{g.nombre}</option>)}
                  </select>
                </div>
                <div className="form-group" style={{ marginBottom:0 }}>
                  <label className="form-label">Alumno *</label>
                  <select className="form-control" value={form.alumno_id} onChange={e => onAlumnoChange(e.target.value)} required>
                    <option value="">Seleccionar alumno...</option>
                    {alumnosFiltrados.map(a => <option key={a.id} value={a.id}>{a.nombre} {a.apellido} — {a.grupo?.nombre}</option>)}
                  </select>
                </div>
                {alumnoSel && (
                  <div style={{ marginTop:'12px', padding:'10px 14px', background:'var(--bg-secondary)', borderRadius:'8px', fontSize:'13px' }}>
                    <strong>Tutor:</strong> {alumnoSel.nombre_padre || 'Sin registro'} &nbsp;|&nbsp;
                    <strong>Tel:</strong> {alumnoSel.telefono_padre || '—'}
                  </div>
                )}
              </div>

              <div className="card" style={{ marginBottom:'16px' }}>
                <div className="card-title">📋 2. Tipo y Gravedad</div>
                <div className="form-group">
                  <label className="form-label">Tipo de incidencia</label>
                  <div style={{ display:'flex', gap:'8px', flexWrap:'wrap' }}>
                    {TIPOS.map(t => (
                      <button key={t.value} type="button"
                        className={`btn ${form.tipo === t.value ? 'btn-primary' : 'btn-ghost'} btn-sm`}
                        onClick={() => setForm(prev => ({...prev, tipo: t.value}))}>
                        {t.label}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="form-group" style={{ marginBottom:0 }}>
                  <label className="form-label">Gravedad</label>
                  <div style={{ display:'flex', gap:'8px' }}>
                    {GRAVEDADES.map(g => (
                      <button key={g.value} type="button"
                        onClick={() => setForm(prev => ({...prev, gravedad: g.value}))}
                        style={{ padding:'8px 16px', border:`2px solid ${form.gravedad===g.value ? g.color : 'var(--border)'}`, background: form.gravedad===g.value ? g.bg : 'transparent', color: form.gravedad===g.value ? g.color : 'var(--text-secondary)', borderRadius:'8px', cursor:'pointer', fontWeight:700, fontSize:'13px', transition:'all 0.2s', fontFamily:'inherit' }}>
                        {g.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="card">
                <div className="card-title">✏️ 3. Motivo (descripción del docente)</div>
                <div className="form-group" style={{ marginBottom:0 }}>
                  <textarea className="form-control" value={form.motivo} onChange={e => setForm(prev => ({...prev, motivo: e.target.value}))}
                    placeholder="Describe brevemente qué ocurrió... Ej: El alumno llegó 20 minutos tarde sin justificación." rows={4} required />
                </div>
                <div style={{ marginTop:'8px' }}>
                  <label className="form-label">Fecha</label>
                  <input type="date" className="form-control" value={form.fecha} onChange={e => setForm(prev => ({...prev, fecha: e.target.value}))} required />
                </div>
              </div>
            </div>

            {/* Columna derecha: IA */}
            <div>
              <div className="ia-box" style={{ marginBottom:'16px' }}>
                <div className="card-title" style={{ display:'flex', justifyContent:'space-between' }}>
                  <span>🤖 4. Texto Generado por IA (Gemini)</span>
                </div>
                <p style={{ fontSize:'13px', color:'var(--text-muted)', marginBottom:'16px' }}>
                  El sistema generará un mensaje formal en español para enviar al padre de familia.
                </p>

                <button type="button" className="btn btn-primary" onClick={generarIA} disabled={generando || !form.alumno_id || !form.motivo}
                  style={{ marginBottom:'16px', width:'100%' }}>
                  {generando ? (
                    <span style={{ display:'flex', alignItems:'center', gap:'8px', justifyContent:'center' }}>
                      <div className="ia-dot"></div><div className="ia-dot"></div><div className="ia-dot"></div>
                      Generando con Gemini...
                    </span>
                  ) : '✨ Generar Texto con IA'}
                </button>

                {form.descripcion_ia && (
                  <>
                    <label className="form-label">Texto generado (editable)</label>
                    <textarea className="form-control" value={form.descripcion_ia}
                      onChange={e => setForm(prev => ({...prev, descripcion_ia: e.target.value}))}
                      rows={10} style={{ fontSize:'13px', lineHeight:'1.6' }} />
                  </>
                )}
                {!form.descripcion_ia && !generando && (
                  <div style={{ textAlign:'center', padding:'30px 20px', color:'var(--text-muted)' }}>
                    <div style={{ fontSize:'36px', marginBottom:'8px' }}>✨</div>
                    <p>Completa los datos y presiona "Generar texto con IA"</p>
                  </div>
                )}
              </div>

              {/* WhatsApp preview */}
              {form.descripcion_ia && alumnoSel?.telefono_padre && (
                <div className="card" style={{ background:'rgba(37,211,102,0.08)', border:'1px solid rgba(37,211,102,0.3)' }}>
                  <div className="card-title">📱 Vista Previa WhatsApp</div>
                  <p style={{ fontSize:'13px', color:'var(--text-secondary)', marginBottom:'12px' }}>
                    Se abrirá WhatsApp Web con el mensaje listo para enviar a <strong style={{color:'#25d366'}}>{alumnoSel.telefono_padre}</strong>
                  </p>
                  <a
                    href={`https://wa.me/${alumnoSel.telefono_padre.replace(/[^0-9]/g,'')}?text=${encodeURIComponent(form.descripcion_ia)}`}
                    target="_blank" rel="noreferrer"
                    className="btn btn-whatsapp" style={{ width:'100%', justifyContent:'center' }}>
                    📲 Abrir WhatsApp Web
                  </a>
                </div>
              )}

              <div style={{ marginTop:'16px' }}>
                <button type="submit" className="btn btn-success btn-lg" disabled={saving} style={{ width:'100%', justifyContent:'center' }}>
                  {saving ? '💾 Guardando...' : '💾 Guardar Incidencia'}
                </button>
              </div>
            </div>
          </div>
        </form>
      )}

      {/* ─── TAB: HISTORIAL ─── */}
      {tab === 'lista' && (
        <div>
          <div style={{ display:'flex', gap:'12px', marginBottom:'20px', flexWrap:'wrap' }}>
            <select className="form-control" style={{ width:'200px' }} value={filtroGrupo} onChange={e => setFiltroGrupo(e.target.value)}>
              <option value="">Todos los grupos</option>
              {grupos.map(g => <option key={g.id} value={g.id}>{g.nombre}</option>)}
            </select>
            <button className="btn btn-ghost" onClick={cargarIncidencias}>🔄 Actualizar</button>
          </div>

          {loading ? <div className="loading-center"><div className="spinner"></div></div> : (
            <div className="card">
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr><th>Fecha</th><th>Alumno</th><th>Tipo</th><th>Gravedad</th><th>Motivo</th><th>WhatsApp</th><th>Acción</th></tr>
                  </thead>
                  <tbody>
                    {incidencias.map(inc => (
                      <tr key={inc.id}>
                        <td style={{fontSize:'12px'}}>{inc.fecha ? new Date(inc.fecha+'T12:00').toLocaleDateString('es-MX') : '—'}</td>
                        <td style={{fontWeight:600}}>{inc.alumno?.nombre} {inc.alumno?.apellido}<br/><span style={{fontSize:'11px',color:'var(--text-muted)'}}>{inc.alumno?.grupo?.nombre}</span></td>
                        <td><span className={`badge ${TIPOS.find(t=>t.value===inc.tipo)?.color||'badge-gray'}`}>{inc.tipo}</span></td>
                        <td>
                          {(() => { const g = GRAVEDADES.find(g=>g.value===inc.gravedad); return g ? <span style={{color:g.color,fontWeight:700}}>{g.label}</span> : '—'; })()}
                        </td>
                        <td style={{maxWidth:'200px',fontSize:'12px',color:'var(--text-secondary)'}}>{inc.motivo?.substring(0,80)}...</td>
                        <td>
                          {inc.enviado_whatsapp
                            ? <span className="badge badge-green">✅ Enviado</span>
                            : <span className="badge badge-gray">Pendiente</span>}
                        </td>
                        <td>
                          {inc.alumno?.telefono_padre && (
                            <button className="btn btn-whatsapp btn-sm" onClick={() => abrirWhatsApp(inc)}>
                              📲 WhatsApp
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {incidencias.length === 0 && (
                  <div className="empty-state">
                    <div className="empty-icon">⚡</div>
                    <h3>Sin incidencias</h3>
                    <p>No hay incidencias registradas.</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
