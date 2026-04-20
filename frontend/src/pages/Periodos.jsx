import { useState, useEffect } from 'react';
import api from '../api';

export default function Periodos() {
  const [grupos, setGrupos] = useState([]);
  const [grupoSel, setGrupoSel] = useState('');
  const [periodos, setPeriodos] = useState([]);
  const [loading, setLoading] = useState(false);

  // Formulario nuevo periodo
  const [nombre, setNombre] = useState('');
  
  useEffect(() => {
    api.get('/grupos').then(res => {
      setGrupos(res.data);
      if (res.data.length > 0) {
        setGrupoSel(res.data[0].id);
      }
    });
  }, []);

  useEffect(() => {
    if (grupoSel) {
      cargarPeriodos();
    }
  }, [grupoSel]);

  const cargarPeriodos = () => {
    setLoading(true);
    api.get(`/periodos?grupo_id=${grupoSel}`)
       .then(res => setPeriodos(res.data))
       .finally(() => setLoading(false));
  };

  const crearPeriodo = async (e) => {
    e.preventDefault();
    const grupo = grupos.find(g => g.id === Number(grupoSel));
    if (!grupo) return;

    const tipo = grupo.nivel === 'secundaria' ? 'trimestre' : 'bimestre';

    try {
      await api.post('/periodos', {
        grupo_id: grupo.id,
        nombre: nombre,
        tipo: tipo,
        activo: true
      });
      setNombre('');
      cargarPeriodos();
    } catch (err) {
      alert('Error al crear periodo');
    }
  };

  const eliminarPeriodo = async (id) => {
    if(window.confirm('¿Eliminar este periodo y TODAS sus calificaciones?')) {
      try {
        await api.delete(`/periodos/${id}`);
        cargarPeriodos();
      } catch (err) {
        alert(err.response?.data?.message || 'Error al eliminar');
      }
    }
  }

  const grupoActual = grupos.find(g => g.id === Number(grupoSel));

  return (
    <div>
      <div className="module-header">
        <div>
          <h2>Configuración de Periodos</h2>
          <p>Administra los bimestres o trimestres por grupo</p>
        </div>
      </div>

      <div className="filters-card">
        <label>Selecciona un Grupo:</label>
        <select value={grupoSel} onChange={e => setGrupoSel(e.target.value)}>
          {grupos.map(g => (
            <option key={g.id} value={g.id}>{g.nombre} ({g.nivel})</option>
          ))}
        </select>
      </div>

      {grupoActual && (
        <div className="card" style={{ marginTop: '20px', background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: '12px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '15px' }}>
            <div>
              <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '1.2em' }}>📐</span> Añadir Nuevo Periodo Académico
              </h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '13px', marginTop: '5px' }}>
                Nivel en curso: <strong style={{ color: 'var(--text-primary)' }}>{grupoActual.nivel}</strong>. Se creará estructuralmente como <strong style={{ color: 'var(--accent)' }}>{grupoActual.nivel === 'secundaria' ? 'Trimestre (2 parciales)' : 'Bimestre (1 calificación final)'}</strong>.
              </p>
            </div>
            <span className={`badge ${grupoActual.nivel === 'secundaria' ? 'badge-blue' : 'badge-purple'}`} style={{ padding: '6px 12px', fontSize: '12px' }}>
              {grupoActual.nivel.toUpperCase()}
            </span>
          </div>

          <form onSubmit={crearPeriodo} style={{ display: 'grid', gridTemplateColumns: 'minmax(200px, 1fr) auto', gap: '15px', alignItems: 'center' }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <input 
                type="text" 
                className="form-control"
                placeholder="Nombre descriptivo (Ej. Trimestre 1)" 
                required 
                value={nombre}
                onChange={e => setNombre(e.target.value)}
                style={{ padding: '12px 15px', fontSize: '15px' }}
              />
            </div>
            <button type="submit" className="btn btn-primary" style={{ padding: '12px 24px', height: '100%' }}>
              ➕ Crear Periodo
            </button>
          </form>
        </div>
      )}

      {loading ? (
        <div className="loading-center" style={{ marginTop: '40px' }}>
          <div className="spinner"></div><p>Cargando periodos...</p>
        </div>
      ) : (
        <div style={{ marginTop: '30px', display: 'flex', flexDirection: 'column', gap: '15px' }}>
          {periodos.length === 0 ? (
            <div className="empty-state" style={{ padding: '50px 20px' }}>
              <div style={{ fontSize: '40px', marginBottom: '15px' }}>📂</div>
              <p style={{ fontSize: '16px', fontWeight: 'bold' }}>Sin periodos activos</p>
              <p style={{ color: 'var(--text-muted)', fontSize: '13px' }}>Usa el formulario superior para crear el primer periodo de este grupo.</p>
            </div>
          ) : periodos.map(p => (
            <div key={p.id} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', transition: 'all 0.2s', borderLeft: p.activo ? '4px solid var(--success)' : '4px solid var(--border)' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <h3 style={{ margin: 0, fontSize: '18px', color: 'var(--text-primary)' }}>{p.nombre}</h3>
                  <span className={`badge ${p.activo ? 'badge-green' : 'badge-gray'}`}>
                    {p.activo ? 'En Curso' : 'Cerrado'}
                  </span>
                  <span className="badge badge-yellow">{p.tipo.toUpperCase()}</span>
                </div>
                
                {p.evaluaciones_periodo && p.evaluaciones_periodo.length > 0 ? (
                  <div style={{ fontSize: '12.5px', color: 'var(--text-muted)', display: 'flex', gap: '5px', alignItems: 'center' }}>
                    <strong>Parciales asignados:</strong> {p.evaluaciones_periodo.map(e => (
                      <span key={e.id} style={{ background: 'var(--bg-primary)', padding: '2px 8px', borderRadius: '4px', border: '1px solid var(--border)' }}>
                        {e.nombre}
                      </span>
                    ))}
                  </div>
                ) : (
                   <div style={{ fontSize: '12.5px', color: 'var(--accent-light)' }}>
                     Calificación final única
                   </div>
                )}
              </div>
              <button 
                onClick={() => eliminarPeriodo(p.id)}
                className="btn" 
                style={{ background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', border: '1px solid rgba(239, 68, 68, 0.2)' }}
                onMouseOver={(e) => { e.currentTarget.style.background = 'rgba(239, 68, 68, 0.2)' }}
                onMouseOut={(e) => { e.currentTarget.style.background = 'rgba(239, 68, 68, 0.1)' }}
              >
                🗑️ Eliminar
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
