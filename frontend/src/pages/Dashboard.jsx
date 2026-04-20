import { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import api from '../api';

const COLORS = ['#6c63ff', '#10b981', '#f59e0b', '#ef4444', '#3b82f6'];

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/dashboard').then(r => { setData(r.data); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading-center"><div className="spinner"></div><p>Cargando dashboard...</p></div>;
  if (!data)   return <div className="alert alert-error">⚠ No se pudo cargar el dashboard. ¿Está corriendo el backend?</div>;

  const { stats, grupos, alertas, top_incidencias, asistencia_grupos } = data;

  const asistenciaPie = [
    { name: 'Presentes',  value: stats.presentes_hoy },
    { name: 'Faltas',     value: stats.faltas_hoy },
    { name: 'Retardos',   value: stats.retardos_hoy },
  ].filter(i => i.value > 0);

  return (
    <div>
      {/* Stats generales */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon purple">👥</div>
          <div><div className="stat-value">{stats.total_alumnos}</div><div className="stat-label">Total Alumnos</div></div>
        </div>
        <div className="stat-card">
          <div className="stat-icon blue">🏫</div>
          <div><div className="stat-value">{stats.total_grupos}</div><div className="stat-label">Grupos Activos</div></div>
        </div>
        <div className="stat-card">
          <div className="stat-icon green">✅</div>
          <div><div className="stat-value">{stats.presentes_hoy}</div><div className="stat-label">Presentes Hoy</div></div>
        </div>
        <div className="stat-card">
          <div className="stat-icon red">⚠</div>
          <div><div className="stat-value">{stats.faltas_hoy}</div><div className="stat-label">Faltas Hoy</div></div>
        </div>
        <div className="stat-card">
          <div className="stat-icon orange">⚡</div>
          <div><div className="stat-value">{stats.incidencias_mes}</div><div className="stat-label">Incidencias este mes</div></div>
        </div>
      </div>

      {/* Gráficas */}
      <div className="grid-2" style={{ marginBottom: '24px' }}>
        {/* Promedio por grupo */}
        <div className="card">
          <div className="card-title">📊 Promedio por Grupo</div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={grupos} margin={{ top: 5, right: 10, bottom: 5, left: -10 }}>
              <XAxis dataKey="nombre" tick={{ fill: '#94a3b8', fontSize: 11 }} />
              <YAxis domain={[0, 10]} tick={{ fill: '#94a3b8', fontSize: 11 }} />
              <Tooltip
                contentStyle={{ background: '#16213e', border: '1px solid #2d3561', borderRadius: '8px', color: '#e2e8f0' }}
                formatter={(v) => [v, 'Promedio']}
              />
              <Bar dataKey="promedio" radius={[6,6,0,0]}>
                {grupos.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Asistencia hoy */}
        <div className="card">
          <div className="card-title">📅 Asistencia de Hoy</div>
          {asistenciaPie.length > 0 ? (
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie data={asistenciaPie} cx="50%" cy="50%" outerRadius={80} dataKey="value" label={({ name, percent }) => `${name} ${(percent*100).toFixed(0)}%`}>
                  {asistenciaPie.map((_, i) => <Cell key={i} fill={[COLORS[0], COLORS[3], COLORS[2]][i]} />)}
                </Pie>
                <Tooltip contentStyle={{ background: '#16213e', border: '1px solid #2d3561', borderRadius: '8px', color: '#e2e8f0' }} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="empty-state" style={{ padding: '40px' }}>
              <div className="empty-icon">📋</div>
              <p>Sin registros de asistencia hoy</p>
            </div>
          )}
        </div>
      </div>

      <div className="grid-2" style={{ marginBottom: '24px' }}>
        {/* Alertas de riesgo */}
        <div className="card">
          <div className="card-title">🚨 Alertas de Riesgo</div>
          {alertas.length === 0 ? (
            <div className="alert alert-success">✅ Sin alumnos en riesgo actualmente.</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {alertas.map((a, i) => (
                <div key={i} style={{ padding: '12px', background: 'var(--bg-secondary)', borderRadius: '8px', borderLeft: `4px solid ${a.tipo_alerta === 'calificacion' ? 'var(--danger)' : 'var(--warning)'}` }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontWeight: 600 }}>{a.nombre}</span>
                    <span className="badge badge-gray">{a.grupo}</span>
                  </div>
                  <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px', display: 'flex', gap: '12px' }}>
                    <span>Promedio: <strong style={{ color: a.promedio < 6 ? 'var(--danger)' : 'var(--text-primary)' }}>{a.promedio}</strong></span>
                    <span>Asistencia: <strong style={{ color: a.asistencia < 70 ? 'var(--warning)' : 'var(--text-primary)' }}>{a.asistencia}%</strong></span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Top incidencias */}
        <div className="card">
          <div className="card-title">⚡ Top Incidencias (este mes)</div>
          {top_incidencias.length === 0 ? (
            <div className="alert alert-success">✅ Sin incidencias este mes.</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {top_incidencias.map((item, i) => (
                <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span style={{ width: '24px', height: '24px', background: `${COLORS[i]}33`, color: COLORS[i], borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: 700 }}>{i+1}</span>
                    <span>{item.nombre}</span>
                  </div>
                  <span className="badge badge-red">{item.total} inc.</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Tabla de grupos */}
      <div className="card">
        <div className="card-title">🏫 Resumen de Grupos</div>
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Grupo</th>
                <th>Materia</th>
                <th>Nivel</th>
                <th>Alumnos</th>
                <th>Promedio</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              {grupos.map(g => (
                <tr key={g.id}>
                  <td style={{ fontWeight: 600 }}>{g.nombre}</td>
                  <td>{g.materia}</td>
                  <td><span className={`badge ${g.nivel === 'secundaria' ? 'badge-blue' : 'badge-purple'}`}>{g.nivel}</span></td>
                  <td>{g.alumnos}</td>
                  <td>
                    <span style={{ fontWeight: 700, color: g.promedio >= 8 ? 'var(--success)' : g.promedio >= 6 ? 'var(--warning)' : 'var(--danger)' }}>
                      {g.promedio || '—'}
                    </span>
                  </td>
                  <td>
                    {g.promedio >= 8 ? <span className="badge badge-green">Excelente</span>
                    : g.promedio >= 6 ? <span className="badge badge-yellow">Regular</span>
                    : g.promedio > 0  ? <span className="badge badge-red">En riesgo</span>
                    : <span className="badge badge-gray">Sin datos</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
