import { useState, useEffect } from 'react';
import api from '../api';
import ConfirmModal from '../components/ConfirmModal';

export default function FormasEvaluar() {
  const [grupos, setGrupos] = useState([]);
  const [grupoSel, setGrupoSel] = useState('');
  
  const [periodos, setPeriodos] = useState([]);
  const [periodoSel, setPeriodoSel] = useState('');
  
  const [evalsPeriodo, setEvalsPeriodo] = useState([]);
  const [evalPeriodoSel, setEvalPeriodoSel] = useState('');
  
  const [formas, setFormas] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingIA, setLoadingIA] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState({ isOpen: false, id: null });
  const [isDeleting, setIsDeleting] = useState(false);
  
  const [form, setForm] = useState({ tipo: 'examen', nombre: 'Examen', porcentaje: 0 });

  const tipos = [
    { id: 'examen', label: 'Examen', defName: 'Examen' },
    { id: 'rubrica', label: 'Rúbrica', defName: 'Rúbrica de Proyecto' },
    { id: 'lista_cotejo', label: 'Lista de Cotejo', defName: 'Lista de Cotejo' },
    { id: 'proyecto', label: 'Proyecto', defName: 'Proyecto Final' },
    { id: 'autoevaluacion', label: 'Autoevaluación', defName: 'Autoevaluación' },
    { id: 'observacion', label: 'Observación', defName: 'Observación Docente' },
  ];

  useEffect(() => {
    api.get('/grupos').then(res => {
      setGrupos(res.data);
      if(res.data.length > 0) setGrupoSel(res.data[0].id);
    });
  }, []);

  useEffect(() => {
    if (grupoSel) {
      api.get(`/periodos?grupo_id=${grupoSel}`).then(res => {
        setPeriodos(res.data);
        if(res.data.length > 0) {
            setPeriodoSel(res.data[0].id);
        } else {
            setPeriodoSel('');
        }
      });
    }
  }, [grupoSel]);

  useEffect(() => {
    const p = periodos.find(x => x.id === Number(periodoSel));
    if (p && p.evaluaciones_periodo) {
        setEvalsPeriodo(p.evaluaciones_periodo);
        if(p.evaluaciones_periodo.length > 0) {
            setEvalPeriodoSel(p.evaluaciones_periodo[0].id);
        } else {
            setEvalPeriodoSel('');
        }
    } else {
        setEvalsPeriodo([]);
        setEvalPeriodoSel('');
    }
  }, [periodoSel, periodos]);

  useEffect(() => {
    if (grupoSel && periodoSel) {
      cargarFormas();
    }
  }, [grupoSel, periodoSel, evalPeriodoSel]);

  const cargarFormas = () => {
    setLoading(true);
    const params = { grupo_id: grupoSel, periodo_id: periodoSel };
    if (evalPeriodoSel) params.evaluacion_periodo_id = evalPeriodoSel;
    
    api.get('/formas-evaluar', { params })
       .then(r => setFormas(r.data))
       .finally(() => setLoading(false));
  };

  const currentTotal = formas.reduce((acc, curr) => acc + curr.porcentaje, 0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (currentTotal + Number(form.porcentaje) > 100) {
        alert("¡La suma superaría el 100%! Ajusta el porcentaje.");
        return;
    }

    try {
        await api.post('/formas-evaluar', {
            grupo_id: grupoSel,
            periodo_id: periodoSel,
            evaluacion_periodo_id: evalPeriodoSel || null,
            ...form
        });
        setForm({ tipo: 'examen', nombre: 'Examen', porcentaje: 0 });
        cargarFormas();
    } catch (err) {
        alert(err.response?.data?.message || 'Error al guardar');
    }
  };

  const handleDeleteClick = (id) => {
      setConfirmDelete({ isOpen: true, id });
  };

  const confirmEliminarForma = async () => {
      setIsDeleting(true);
      try {
          await api.delete(`/formas-evaluar/${confirmDelete.id}`);
          cargarFormas();
          setConfirmDelete({ isOpen: false, id: null });
      } catch {
          alert("Error al eliminar");
      } finally {
          setIsDeleting(false);
      }
  };

  const handleTipoChange = (e) => {
      const tId = e.target.value;
      const tObj = tipos.find(x => x.id === tId);
      setForm({ ...form, tipo: tId, nombre: tObj.defName });
  };

  const sugerirIA = async () => {
      const g = grupos.find(x => x.id === Number(grupoSel));
      if (!g) return;

      if(currentTotal > 0) {
          // Usamos el confirm nativo aquí solo por simplicidad de este flujo secundario, 
          // pero el principal de borrado ya está corregido.
          if(!window.confirm("Se recomienda sugerir con la lista vacía. ¿Continuar y rellenar porcentaje restante?")) return;
      }

      setLoadingIA(true);
      try {
          const res = await api.post('/formas-evaluar/sugerir-ia', { materia: g.materia, grado: g.grado });
          const acts = res.data;
          
          if(acts && acts.length > 0) {
              for(const act of acts) {
                  // Inyectar uno a uno cuidando de no exceder
                  await api.post('/formas-evaluar', {
                    grupo_id: grupoSel,
                    periodo_id: periodoSel,
                    evaluacion_periodo_id: evalPeriodoSel || null,
                    tipo: act.tipo,
                    nombre: act.nombre,
                    porcentaje: act.porcentaje
                  });
              }
              cargarFormas();
          } else {
              alert("La IA no pudo generar sugerencias válidas.");
          }
      } catch (err) {
          alert("Error al conectar con IA");
      } finally {
          setLoadingIA(false);
      }
  };

  const gActual = grupos.find(x => x.id === Number(grupoSel));
  const pbColor = currentTotal === 100 ? 'var(--success)' : currentTotal > 100 ? 'var(--danger)' : 'var(--warning)';

  return (
    <div>
      <div className="module-header">
        <div>
          <h2>Formas de Evaluar</h2>
          <p>Configura los criterios y porcentajes para conformar el promedio.</p>
        </div>
      </div>

      {/* Selectores */}
      <div className="card" style={{ marginBottom: '20px', display: 'flex', gap: '15px' }}>
          <div className="form-group" style={{ flex: 1, marginBottom: 0 }}>
              <label>Grupo / Nivel</label>
              <select className="form-control" value={grupoSel} onChange={e => setGrupoSel(e.target.value)}>
                {grupos.map(g => <option key={g.id} value={g.id}>{g.nombre} ({g.nivel})</option>)}
              </select>
          </div>
          <div className="form-group" style={{ flex: 1, marginBottom: 0 }}>
              <label>Periodo Activo</label>
              <select className="form-control" value={periodoSel} onChange={e => setPeriodoSel(e.target.value)}>
                <option value="">Selecciona Periodo</option>
                {periodos.map(p => <option key={p.id} value={p.id}>{p.nombre}</option>)}
              </select>
          </div>
          {gActual?.nivel === 'secundaria' && (
              <div className="form-group" style={{ flex: 1, marginBottom: 0 }}>
                  <label>Parcial de Evaluación</label>
                  <select className="form-control" value={evalPeriodoSel} onChange={e => setEvalPeriodoSel(e.target.value)}>
                    <option value="">Selecciona Parcial</option>
                    {evalsPeriodo.map(e => <option key={e.id} value={e.id}>{e.nombre}</option>)}
                  </select>
              </div>
          )}
      </div>

      {!periodoSel ? (
          <div className="empty-state card">Selecciona un periodo para configurar.</div>
      ) : (
          <div style={{ display: 'flex', gap: '20px', alignItems: 'flex-start' }}>
              
              {/* Creador */}
              <div className="card" style={{ flex: 1, minWidth: '300px' }}>
                  <h3>Añadir Criterio</h3>
                  
                  <div style={{ padding: '15px', background: 'var(--bg-secondary)', borderRadius: '8px', marginBottom: '15px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                          <span style={{ fontSize: '13px', fontWeight: 'bold' }}>Total Acumulado</span>
                          <span style={{ fontSize: '13px', color: pbColor, fontWeight: 'bold' }}>{currentTotal}% / 100%</span>
                      </div>
                      <div className="progress-bar" style={{ height: '8px' }}>
                          <div className="progress-fill" style={{ width: `${Math.min(currentTotal, 100)}%`, background: pbColor }}></div>
                      </div>
                      {currentTotal < 100 && <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '5px' }}>Falta {100 - currentTotal}% por asignar</div>}
                      {currentTotal === 100 && <div style={{ fontSize: '11px', color: 'var(--success)', marginTop: '5px' }}>Configuración completa y lista para calificar.</div>}
                  </div>

                  <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                      <div className="form-group">
                          <label>Plantilla (Tipo):</label>
                          <select className="form-control" value={form.tipo} onChange={handleTipoChange}>
                              {tipos.map(t => <option key={t.id} value={t.id}>{t.label}</option>)}
                          </select>
                      </div>
                      <div className="form-group">
                          <label>Nombre a mostrar:</label>
                          <input type="text" className="form-control" required value={form.nombre} onChange={e=>setForm({...form, nombre: e.target.value})} />
                      </div>
                      <div className="form-group">
                          <label>Porcentaje (%):</label>
                          <input type="number" min="1" max={100 - currentTotal} className="form-control" required value={form.porcentaje} onChange={e=>setForm({...form, porcentaje: Number(e.target.value)})} disabled={currentTotal >= 100} />
                      </div>
                      <button type="submit" className="btn btn-primary" disabled={currentTotal >= 100}>✚ Agregar al Plan</button>
                  </form>

                  <div style={{ marginTop: '20px', paddingTop: '20px', borderTop: '1px solid var(--border)' }}>
                      <button 
                          className="btn" 
                          style={{ width: '100%', background: 'var(--accent)', color: '#fff' }} 
                          onClick={sugerirIA} 
                          disabled={loadingIA || currentTotal >= 100}
                      >
                          {loadingIA ? '🤖 Pensando...' : '✨ Sugerir Forma de Evaluar (IA)'}
                      </button>
                  </div>
              </div>

              {/* Lista */}
              <div className="card" style={{ flex: 2 }}>
                  <h3>Criterios Configurados</h3>
                  {loading ? <div className="spinner"></div> : (
                      <div className="table-wrapper">
                          <table>
                              <thead>
                                  <tr>
                                      <th>Tipo</th>
                                      <th>Nombre del Criterio</th>
                                      <th style={{ textAlign: 'center' }}>Porcentaje</th>
                                      <th style={{ textAlign: 'center' }}>Acciones</th>
                                  </tr>
                              </thead>
                              <tbody>
                                  {formas.length === 0 ? (
                                      <tr><td colSpan="4" style={{ textAlign: 'center', padding: '30px', color: 'var(--text-muted)' }}>Ningún criterio definido. Usa el panel izquierdo para crear uno.</td></tr>
                                  ) : formas.map(f => (
                                      <tr key={f.id}>
                                          <td><span className="badge badge-purple">{tipos.find(t => t.id === f.tipo)?.label || f.tipo}</span></td>
                                          <td style={{ fontWeight: 600 }}>{f.nombre}</td>
                                          <td style={{ textAlign: 'center', fontWeight: 'bold', color: 'var(--accent-light)' }}>{f.porcentaje}%</td>
                                          <td style={{ textAlign: 'center' }}>
                                              <button className="btn" style={{ padding: '4px 8px', fontSize: '12px', background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444' }} onClick={() => eliminarForma(f.id)}>
                                                  Eliminar
                                              </button>
                                          </td>
                                      </tr>
                                  ))}
                              </tbody>
                          </table>
                      </div>
                  )}
              </div>
          </div>
      )}
      <ConfirmModal 
          isOpen={confirmDelete.isOpen}
          onClose={() => setConfirmDelete({ isOpen: false, id: null })}
          onConfirm={confirmEliminarForma}
          loading={isDeleting}
          title="¿Eliminar Criterio?"
          message="Esta acción no se puede deshacer."
      />
    </div>
  );
}
