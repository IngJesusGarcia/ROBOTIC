import { useState, useEffect, useMemo } from 'react';
import api from '../api';

export default function Calificaciones() {
  const [grupos, setGrupos]         = useState([]);
  const [grupoSel, setGrupoSel]     = useState('');
  const [tabla, setTabla]           = useState([]);
  const [periodos, setPeriodos]     = useState([]);
  const [periodoActivo, setPeriodoActivo] = useState(null);
  const [parcialActivoId, setParcialActivoId] = useState(''); // Para filtro rápido
  
  const [formasEvaluar, setFormasEvaluar] = useState([]);

  const [loading, setLoading]       = useState(false);
  const [saving, setSaving]         = useState(false);
  const [success, setSuccess]       = useState('');
  const [error, setError]           = useState('');
  const [cambios, setCambios]       = useState({});
  
  const [modalIA, setModalIA] = useState(null);
  const [generandoIA, setGenerandoIA] = useState(false);

  useEffect(() => { 
    api.get('/grupos').then(r => {
      setGrupos(r.data);
      if (r.data.length > 0) setGrupoSel(r.data[0].id);
    });
  }, []);

  const cargar = async () => {
    if (!grupoSel) return;
    setLoading(true);
    try {
      const r = await api.get('/calificaciones/grupo', { params: { grupo_id: grupoSel } });
      setTabla(r.data.alumnos);
      setPeriodos(r.data.periodos);
      const activo = r.data.periodos.find(p => p.activo) || r.data.periodos[0];
      setPeriodoActivo(activo);
      
      if(activo && activo.evaluaciones_periodo?.length > 0) {
         setParcialActivoId(activo.evaluaciones_periodo[0].id);
      } else {
         setParcialActivoId('');
      }

      setCambios({});
    } catch {
      setError('Error al cargar datos del grupo.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { cargar(); }, [grupoSel]);

  useEffect(() => {
     if(grupoSel && periodoActivo) {
        api.get('/formas-evaluar', { 
            params: { 
                grupo_id: grupoSel, 
                periodo_id: periodoActivo.id,
                evaluacion_periodo_id: parcialActivoId || null
            } 
        }).then(r => setFormasEvaluar(r.data));
     }
  }, [grupoSel, periodoActivo, parcialActivoId]);


  const grupoObj = grupos.find(g => g.id === Number(grupoSel));
  const esSecundaria = grupoObj?.nivel === 'secundaria';

  const handleTabChange = (id) => {
      if(Object.keys(cambios).length > 0) {
          if(!window.confirm("Tienes cambios sin guardar. Si cambias de pestaña los perderás. ¿Deseas continuar?")) return;
      }
      setCambios({});
      setParcialActivoId(id);
  };

  // setCal por formaEvaluar
  const setCal = (alumnoId, formaId, valor) => {
    let numVal = parseFloat(valor);
    if(isNaN(numVal)) numVal = '';
    if(numVal > 10) numVal = 10;
    if(numVal < 0) numVal = 0;

    const key = `${alumnoId}_${formaId}`;
    setCambios(prev => ({ 
      ...prev, 
      [key]: { 
        alumno_id: alumnoId, 
        forma_evaluar_id: formaId, 
        evaluacion_periodo_id: parcialActivoId || null,
        valor: numVal 
      } 
    }));
  };

  const getValor = (alum, formaId) => {
    const key = `${alum.id}_${formaId}`;
    if (cambios[key] !== undefined) return cambios[key].valor;
    
    // Buscar real en BD (requiere que el backend la traiga en alum.calificaciones)
    const cal = alum.calificaciones.find(c => 
        c.forma_evaluar_id === formaId && 
        c.periodo_id === periodoActivo?.id && 
        c.evaluacion_periodo_id === (parcialActivoId || null)
    );
    return cal?.valor ?? '';
  };

  const getExplicacion = (alum) => {
    const cal = alum.calificaciones.find(c => c.periodo_id === periodoActivo?.id);
    return cal?.explicacion || '';
  }

  // Pre-cálculo asíncrono frontend - Resumen
  const getSubtotalAlumno = (alum) => {
      let total = 0;
      formasEvaluar.forEach(f => {
         const valStr = getValor(alum, f.id);
         const v = parseFloat(valStr) || 0;
         total += (v * (f.porcentaje / 100));
      });
      return total.toFixed(2);
  };

  const guardarTodo = async () => {
    if (Object.keys(cambios).length === 0 || !periodoActivo) return;
    setSaving(true); setError('');
    const calificaciones = Object.values(cambios);
    
    try {
      await api.post('/calificaciones/bulk', { 
        periodo_id: periodoActivo.id, 
        calificaciones 
      });
      setSuccess(`✅ Calificaciones guardadas correctamente.`);
      setTimeout(() => setSuccess(''), 4000);
      cargar();
    } catch (err) {
      setError(err.response?.data?.message || 'Error al guardar.');
    } finally { setSaving(false); }
  };

  const generarExplicacion = async (alumnoId) => {
    setGenerandoIA(true);
    setModalIA(null);
    try {
      const res = await api.post('/calificaciones/explicacion-ia', {
        alumno_id: alumnoId,
        periodo_id: periodoActivo.id
      });
      setModalIA({ alumnoId, explicacion: res.data.explicacion });
      cargar();
    } catch (err) {
      alert(err.response?.data?.error || 'Error generando explicación IA');
    } finally {
      setGenerandoIA(false);
    }
  };

  const enviarWhatsApp = (persona, num, mensaje) => {
    const phone = num.replace(/\D/g, '');
    const text = encodeURIComponent(mensaje);
    window.open(`https://wa.me/${phone}?text=${text}`, '_blank');
  };

  return (
    <div>
      {success && <div className="alert alert-success">{success}</div>}
      {error && <div className="alert alert-error">⚠ {error}</div>}

      <div className="page-toolbar">
        <div>
          <h2 style={{ fontSize: '22px', fontWeight: 700 }}>Captura de Calificaciones</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>
            {grupoObj ? `Grupo: ${grupoObj.nombre} (${grupoObj.nivel})` : 'Cargando...'}
          </p>
        </div>
        {Object.keys(cambios).length > 0 && (
          <button className="btn btn-primary" onClick={guardarTodo} disabled={saving} style={{ padding: '12px 24px', fontSize: '15px' }}>
            {saving ? '💾 Guardando...' : `💾 Guardar Cambios (${Object.keys(cambios).length} pend.)`}
          </button>
        )}
      </div>

      <div className="card" style={{ marginBottom: '20px', display: 'flex', gap: '20px' }}>
        <div className="form-group" style={{ marginBottom: 0, flex: 1 }}>
          <label className="form-label">Grupo Seleccionado:</label>
          <select className="form-control" value={grupoSel} onChange={e => { setCambios({}); setGrupoSel(e.target.value); }}>
            {grupos.map(g => <option key={g.id} value={g.id}>{g.nombre} ({g.nivel})</option>)}
          </select>
        </div>
        {periodos.length > 0 && (
          <div className="form-group" style={{ marginBottom: 0, flex: 1 }}>
            <label className="form-label">Periodo Activo:</label>
            <select className="form-control" value={periodoActivo?.id || ''} onChange={e => {
                setCambios({});
                const p = periodos.find(x => x.id === Number(e.target.value));
                setPeriodoActivo(p);
                if(p && p.evaluaciones_periodo?.length > 0) setParcialActivoId(p.evaluaciones_periodo[0].id);
                else setParcialActivoId('');
            }}>
              {periodos.map(p => <option key={p.id} value={p.id}>{p.nombre} {p.activo ? '(Activo)' : ''}</option>)}
            </select>
          </div>
        )}
      </div>

      {/* Tabs Rapidos (Solo Secundaria) */}
      {esSecundaria && periodoActivo?.evaluaciones_periodo?.length > 0 && (
          <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
              {periodoActivo.evaluaciones_periodo.map(ev => (
                  <button 
                      key={ev.id} 
                      className={`btn ${parcialActivoId === ev.id ? 'btn-primary' : ''}`}
                      style={{ 
                          background: parcialActivoId === ev.id ? 'var(--accent)' : 'var(--bg-secondary)', 
                          color: parcialActivoId === ev.id ? '#fff' : 'var(--text-primary)',
                          border: '1px solid var(--border)' 
                      }}
                      onClick={() => handleTabChange(ev.id)}
                  >
                      {ev.nombre}
                  </button>
              ))}
          </div>
      )}

      {loading ? <div className="loading-center"><div className="spinner"></div></div> : (
        <>
          {formasEvaluar.length === 0 ? (
           <div className="alert alert-warning">
             No has definido <b>Formas de Evaluar</b> para esta uniad. 
             Ve al módulo <b>Forma Evaluar</b>, añade los criterios y porcentajes, y regresa aquí para capturar.
           </div>
          ) : (
            <div className="card">
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th style={{ minWidth: '180px' }}>Alumno</th>
                      {/* Generar Columnas Dinámicas de Formas de Evaluar */}
                      {formasEvaluar.map(f => (
                         <th key={f.id} style={{textAlign: 'center', minWidth: '120px'}}>
                            {f.nombre} <br/> <span style={{fontSize: '11px', color: 'var(--text-muted)'}}>({f.porcentaje}%)</span>
                         </th>
                      ))}
                      
                      <th style={{textAlign: 'center', background: 'var(--bg-secondary)'}}>Subtotal {(esSecundaria ? 'Parcial' : 'Bimestre')}</th>
                      <th style={{textAlign: 'center', background: 'var(--bg-secondary)'}}>Promedio Final Global</th>
                      <th>Explicación IA</th>
                    </tr>
                  </thead>
                  <tbody>
                    {tabla.map(alum => {
                      const exp = getExplicacion(alum);
                      const subtotal = parseFloat(getSubtotalAlumno(alum));
                      const finalColor = parseFloat(alum.promedio) >= 8 ? 'var(--success)' : parseFloat(alum.promedio) >= 6 ? 'var(--warning)' : 'var(--danger)';

                      return (
                        <tr key={alum.id}>
                          <td style={{ fontWeight: 600 }}>{alum.nombre}</td>
                          
                          {/* Inputs p/ Forma Evaluar */}
                          {formasEvaluar.map(f => (
                              <td key={f.id} style={{textAlign: 'center'}}>
                                <input
                                  type="number" min="0" max="10" step="0.1"
                                  value={getValor(alum, f.id)}
                                  onChange={e => setCal(alum.id, f.id, e.target.value)}
                                  className="form-control"
                                  style={{ width: '80px', display: 'inline-block', textAlign: 'center', background: 'var(--bg-body)' }}
                                />
                              </td>
                          ))}

                          <td style={{textAlign: 'center', background: 'var(--bg-secondary)', fontWeight: 'bold'}}>
                            {subtotal}
                          </td>
                          <td style={{textAlign: 'center', background: 'var(--bg-secondary)'}}>
                            <span style={{ fontWeight: 800, fontSize: '18px', color: finalColor }}>
                              {alum.promedio || '—'}
                            </span>
                          </td>
                          
                          <td>
                            {Object.keys(cambios).find(k => k.startsWith(`${alum.id}_`)) ? (
                              <span style={{fontSize: '12px', color: 'var(--warning)'}}>Guarda antes de usar IA</span>
                            ) : (
                              <div style={{ display: 'flex', gap: '10px' }}>
                                <button 
                                  className="btn" 
                                  onClick={() => generarExplicacion(alum.id)}
                                  disabled={generandoIA}
                                  style={{ background: 'var(--bg-body)', border: '1px solid var(--border)', fontSize: '12px' }}>
                                  ✨ IA Text
                                </button>
                                {exp && (
                                  <button 
                                    className="btn btn-primary" 
                                    onClick={() => enviarWhatsApp(alum.nombre, alum.telefono_padre || '', exp)}
                                    style={{ fontSize: '12px', padding: '6px 10px' }}>
                                    📱 Enviar WA
                                  </button>
                                )}
                              </div>
                            )}
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}

      {modalIA && (
        <div className="modal-overlay">
          <div className="modal card" style={{ maxWidth: '600px', width: '90%' }}>
            <h3>Explicación Generada por IA</h3>
            <div style={{ padding: '15px', background: 'var(--bg-secondary)', borderRadius: '8px', marginBottom: '15px', fontSize: '14px', lineHeight: '1.6', whiteSpace: 'pre-wrap' }}>
              {modalIA.explicacion}
            </div>
            <button className="btn btn-primary" onClick={() => setModalIA(null)}>Cerrar</button>
          </div>
        </div>
      )}
    </div>
  );
}
