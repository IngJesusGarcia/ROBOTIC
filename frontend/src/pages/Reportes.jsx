import { useState, useEffect } from 'react';
import api from '../api';

export default function Reportes() {
  const [grupos, setGrupos]   = useState([]);
  const [alumnos, setAlumnos] = useState([]);
  const [grupo, setGrupo]     = useState('');
  const [alumno, setAlumno]   = useState('');
  const [loading, setLoading] = useState('');

  useEffect(() => {
    api.get('/grupos').then(r => setGrupos(r.data));
    api.get('/alumnos').then(r => setAlumnos(r.data));
  }, []);

  const descargar = (tipo) => {
    setLoading(tipo);
    let url = '';
    if (tipo === 'boleta'     && alumno)  url = `/reportes/boleta/${alumno}`;
    if (tipo === 'grupo'      && grupo)   url = `/reportes/grupo/${grupo}`;
    if (tipo === 'incidencias')           url = grupo ? `/reportes/incidencias?grupo_id=${grupo}` : '/reportes/incidencias';

    if (!url) { setLoading(''); alert('Selecciona los parámetros requeridos.'); return; }

    const link = document.createElement('a');
    link.href = `${import.meta.env.VITE_API_URL}${url}`;
    link.target = '_blank';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => setLoading(''), 2000);
  };

  const alumnosFiltrados = grupo ? alumnos.filter(a => a.grupo_id == grupo) : alumnos;

  const reportes = [
    {
      id: 'boleta',
      icon: '📋',
      titulo: 'Boleta de Calificaciones',
      descripcion: 'Genera la boleta individual de un alumno con todas sus calificaciones, promedio y porcentaje de asistencia.',
      color: 'var(--accent)',
      requiere: 'alumno',
      badge: 'Por alumno',
    },
    {
      id: 'grupo',
      icon: '📊',
      titulo: 'Reporte de Grupo',
      descripcion: 'Reporte completo del grupo con todos los alumnos, calificaciones por criterio, promedios y asistencia.',
      color: 'var(--success)',
      requiere: 'grupo',
      badge: 'Por grupo',
    },
    {
      id: 'incidencias',
      icon: '⚡',
      titulo: 'Reporte de Incidencias',
      descripcion: 'Listado de todas las incidencias registradas. Filtra por grupo para un reporte específico.',
      color: 'var(--warning)',
      requiere: null,
      badge: 'General / Grupo',
    },
  ];

  return (
    <div>
      <div className="page-toolbar">
        <div>
          <h2 style={{ fontSize: '22px', fontWeight: 700 }}>Reportes PDF</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>Genera y descarga reportes en formato PDF</p>
        </div>
      </div>

      {/* Selectores */}
      <div className="card" style={{ marginBottom: '24px' }}>
        <div className="card-title">🔧 Configuración</div>
        <div className="grid-2">
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Grupo</label>
            <select className="form-control" value={grupo} onChange={e => { setGrupo(e.target.value); setAlumno(''); }}>
              <option value="">Todos los grupos</option>
              {grupos.map(g => <option key={g.id} value={g.id}>{g.nombre}</option>)}
            </select>
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Alumno (para boleta)</label>
            <select className="form-control" value={alumno} onChange={e => setAlumno(e.target.value)}>
              <option value="">Seleccionar alumno...</option>
              {alumnosFiltrados.map(a => <option key={a.id} value={a.id}>{a.nombre} {a.apellido}</option>)}
            </select>
          </div>
        </div>
      </div>

      {/* Cards de reportes */}
      <div className="grid-3">
        {reportes.map(r => (
          <div key={r.id} className="card" style={{ display:'flex', flexDirection:'column' }}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:'16px' }}>
              <div style={{ width:'52px', height:'52px', background:`${r.color}22`, borderRadius:'12px', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'26px' }}>
                {r.icon}
              </div>
              <span className="badge badge-gray">{r.badge}</span>
            </div>
            <h3 style={{ fontWeight:700, fontSize:'16px', marginBottom:'8px' }}>{r.titulo}</h3>
            <p style={{ fontSize:'13px', color:'var(--text-secondary)', flex:1, marginBottom:'20px', lineHeight:'1.5' }}>{r.descripcion}</p>
            <button
              className="btn btn-primary"
              onClick={() => descargar(r.id)}
              disabled={loading === r.id || (r.requiere === 'alumno' && !alumno) || (r.requiere === 'grupo' && !grupo)}
              style={{ justifyContent:'center', background: r.color }}>
              {loading === r.id ? '⏳ Generando...' : '📥 Descargar PDF'}
            </button>
            {r.requiere === 'alumno' && !alumno && (
              <p style={{ fontSize:'11px', color:'var(--text-muted)', marginTop:'8px', textAlign:'center' }}>Selecciona un alumno arriba</p>
            )}
            {r.requiere === 'grupo' && !grupo && (
              <p style={{ fontSize:'11px', color:'var(--text-muted)', marginTop:'8px', textAlign:'center' }}>Selecciona un grupo arriba</p>
            )}
          </div>
        ))}
      </div>

      {/* Info */}
      <div className="card" style={{ marginTop:'24px', background:'rgba(108,99,255,0.05)', border:'1px solid rgba(108,99,255,0.2)' }}>
        <div className="card-title">ℹ️ Sobre los Reportes</div>
        <div className="grid-2">
          <div>
            <p style={{ fontSize:'13px', color:'var(--text-secondary)', lineHeight:'1.7' }}>
              Los PDFs se generan en tiempo real con todos los datos registrados en el sistema.
              Para la <strong>boleta</strong>, asegúrate de haber registrado calificaciones y asistencia del alumno.
              Para el <strong>reporte de grupo</strong>, todos los criterios de evaluación deben estar configurados.
            </p>
          </div>
          <div>
            <p style={{ fontSize:'13px', color:'var(--text-secondary)', lineHeight:'1.7' }}>
              Los reportes incluyen colores de alerta: <span style={{color:'var(--success)'}}>verde (aprobado ≥8)</span>, <span style={{color:'var(--warning)'}}>amarillo (regular ≥6)</span> y <span style={{color:'var(--danger)'}}>rojo (en riesgo &lt;6)</span>.
              El reporte de incidencias incluye el estado de envío por WhatsApp.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
