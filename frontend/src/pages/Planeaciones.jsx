import { useState, useEffect } from 'react';
import api from '../api';

export default function Planeaciones() {
  const [grupos, setGrupos] = useState([]);
  const [grupoSel, setGrupoSel] = useState('');
  const [planeaciones, setPlaneaciones] = useState([]);
  
  const [materia, setMateria] = useState('');
  const [grado, setGrado] = useState('');
  const [tema, setTema] = useState('');
  
  const [loadingGenerar, setLoadingGenerar] = useState(false);
  const [planeacionActiva, setPlaneacionActiva] = useState(null);

  useEffect(() => {
    api.get('/grupos').then(res => {
      setGrupos(res.data);
      if (res.data.length > 0) {
        setGrupoSel(res.data[0].id);
        const g = res.data[0];
        setMateria(g.materia);
        setGrado(g.grado);
      }
    });
  }, []);

  useEffect(() => {
    if (grupoSel) cargarPlaneaciones();
  }, [grupoSel]);

  const cargarPlaneaciones = () => {
    api.get(`/planeaciones?grupo_id=${grupoSel}`).then(r => setPlaneaciones(r.data));
  };

  const handleGrupoChange = (id) => {
    setGrupoSel(id);
    const g = grupos.find(x => x.id === Number(id));
    if (g) {
      setMateria(g.materia);
      setGrado(g.grado);
    }
    setPlaneacionActiva(null);
  };

  const generarConIA = async (e) => {
    e.preventDefault();
    if (!tema) return alert("Ingresa un tema");
    setLoadingGenerar(true);

    try {
      const res = await api.post('/planeaciones/generar-ia', { materia, grado, tema });
      setPlaneacionActiva({
        grupo_id: Number(grupoSel),
        materia,
        grado,
        tema,
        inicio: res.data.inicio || '',
        desarrollo: res.data.desarrollo || '',
        cierre: res.data.cierre || '',
        estatus: 'borrador',
        id: null // nueva
      });
    } catch (err) {
      alert("Error al generar planeación con IA");
    } finally {
      setLoadingGenerar(false);
    }
  };

  const verPlaneacion = (p) => {
    setPlaneacionActiva(p);
    setMateria(p.materia);
    setGrado(p.grado);
    setTema(p.tema);
  };

  const guardarPlaneacion = async (estatus = planeacionActiva.estatus) => {
    const payload = { ...planeacionActiva, estatus };
    try {
        if (payload.id) {
            await api.put(`/planeaciones/${payload.id}`, payload);
        } else {
            await api.post('/planeaciones', payload);
        }
        alert('Guardado exitosamente');
        setPlaneacionActiva(null);
        setTema('');
        cargarPlaneaciones();
    } catch {
        alert("Error al guardar");
    }
  };

  return (
    <div>
      <div className="module-header">
        <div>
          <h2>Planeaciones NEM (IA)</h2>
          <p>Genera actividades basadas en la Nueva Escuela Mexicana</p>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '20px', alignItems: 'flex-start' }}>
        
        {/* Panel izquierdo: Lista y Formulario base */}
        <div style={{ flex: 1, minWidth: '300px' }}>
          <div className="card" style={{ marginBottom: '20px' }}>
            <div className="form-group">
              <label className="form-label">Grupo Contextual:</label>
              <select className="form-control" value={grupoSel} onChange={e => handleGrupoChange(e.target.value)}>
                {grupos.map(g => <option key={g.id} value={g.id}>{g.nombre} - {g.materia}</option>)}
              </select>
            </div>
            
            <form onSubmit={generarConIA} style={{ marginTop: '20px' }}>
                <div className="form-group">
                    <label className="form-label">Tema de la Sesión / Proyecto:</label>
                    <input type="text" className="form-control" value={tema} onChange={e => setTema(e.target.value)} placeholder="Ej. Principios de Robótica Educativa" required />
                </div>
                <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }} disabled={loadingGenerar}>
                    {loadingGenerar ? 'Pensando y Generando...' : '✨ Generar Planeación con IA'}
                </button>
            </form>
          </div>

          <div className="card">
            <h3>Historial de Planeaciones</h3>
            <div style={{display: 'flex', flexDirection: 'column', gap: '10px', marginTop:'15px'}}>
              {planeaciones.length === 0 ? <p className="empty-state">No hay planeaciones.</p> : planeaciones.map(p => (
                <div key={p.id} onClick={() => verPlaneacion(p)} style={{ 
                  padding: '12px', border: '1px solid var(--border)', borderRadius: '8px', 
                  cursor: 'pointer', background: planeacionActiva?.id === p.id ? 'var(--bg-secondary)' : 'transparent' 
                }}>
                  <div style={{ display:'flex', justifyContent:'space-between' }}>
                    <strong style={{ color: 'var(--accent)' }}>{p.tema}</strong>
                    <span className={`badge ${p.estatus === 'final' ? 'badge-success' : 'badge-warning'}`}>{p.estatus}</span>
                  </div>
                  <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop:'5px' }}>{new Date(p.created_at).toLocaleDateString()}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Panel derecho: Contenido editable */}
        {planeacionActiva && (
          <div style={{ flex: 2 }} className="card">
            <h3 style={{ borderBottom: '1px solid var(--border)', paddingBottom: '10px', marginBottom: '20px' }}>
              {planeacionActiva.id ? 'Editar Planeación' : 'Nueva Planeación Generada'}
            </h3>
            
            <div className="form-group">
                <label className="form-label">Fase de Inicio (Motivación / Saberes previos)</label>
                <textarea 
                    className="form-control" rows="5" 
                    value={planeacionActiva.inicio} 
                    onChange={e => setPlaneacionActiva({...planeacionActiva, inicio: e.target.value})}
                ></textarea>
            </div>
            
            <div className="form-group">
                <label className="form-label">Fase de Desarrollo (Estrategias / Actividades)</label>
                <textarea 
                    className="form-control" rows="8" 
                    value={planeacionActiva.desarrollo} 
                    onChange={e => setPlaneacionActiva({...planeacionActiva, desarrollo: e.target.value})}
                ></textarea>
            </div>

            <div className="form-group">
                <label className="form-label">Fase de Cierre (Evaluación / Reflexión formativa)</label>
                <textarea 
                    className="form-control" rows="5" 
                    value={planeacionActiva.cierre} 
                    onChange={e => setPlaneacionActiva({...planeacionActiva, cierre: e.target.value})}
                ></textarea>
            </div>

            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '20px', paddingTop: '20px', borderTop: '1px solid var(--border)' }}>
                <button className="btn" style={{background: 'var(--bg-secondary)', border: '1px solid var(--border)'}} onClick={() => setPlaneacionActiva(null)}>Cancelar</button>
                <button className="btn btn-primary" onClick={() => guardarPlaneacion('borrador')} style={{background: '#eab308', color: '#000'}}>💾 Guardar Borrador</button>
                <button className="btn btn-primary" onClick={() => guardarPlaneacion('final')}>✅ Finalizar Transcripción</button>
            </div>
          </div>
        )}

        {!planeacionActiva && (
            <div style={{ flex: 2, display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px dashed var(--border)', borderRadius: '12px' }}>
                <div className="empty-state">Selecciona o genera una planeación para ver los detalles.</div>
            </div>
        )}

      </div>
    </div>
  );
}
