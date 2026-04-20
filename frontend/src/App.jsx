import { BrowserRouter, Routes, Route, NavLink, useLocation } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import Grupos from './pages/Grupos';
import Alumnos from './pages/Alumnos';
import Asistencia from './pages/Asistencia';
import Periodos from './pages/Periodos';
import FormasEvaluar from './pages/FormasEvaluar';
import Calificaciones from './pages/Calificaciones';
import Proyectos from './pages/Proyectos';
import Incidencias from './pages/Incidencias';
import Reportes from './pages/Reportes';
import AsistenteNEM from './pages/AsistenteNEM';
import Planeaciones from './pages/Planeaciones';
import './index.css';
const navItems = [
  { to: '/',              icon: '📊', label: 'Dashboard',      section: 'Principal' },
  { to: '/grupos',        icon: '🏫', label: 'Grupos',         section: 'Académico' },
  { to: '/alumnos',       icon: '👥', label: 'Alumnos',        section: 'Académico' },
  { to: '/periodos',      icon: '📐', label: 'Periodos',       section: 'Académico' },
  { to: '/formas-evaluar',icon: '⚖️', label: 'Forma Evaluar',  section: 'Académico' },
  { to: '/asistencia',    icon: '✅', label: 'Asistencia',     section: 'Académico' },
  { to: '/planeaciones',  icon: '📝', label: 'Planeaciones',   section: 'Académico' },
  { to: '/calificaciones',icon: '🎯', label: 'Calificaciones', section: 'Calificaciones' },
  { to: '/proyectos',     icon: '🔧', label: 'Proyectos',      section: 'Calificaciones' },
  { to: '/asistente',     icon: '🧠', label: 'Asistente NEM',  section: 'Inteligencia Artificial' },
  { to: '/incidencias',   icon: '⚡', label: 'Incidencias',    section: 'Comunicación' },
  { to: '/reportes',      icon: '📄', label: 'Reportes PDF',   section: 'Comunicación' },
];

function Sidebar() {
  const sections = [...new Set(navItems.map(i => i.section))];
  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <h1>🤖 Sistema<br/>Escolar</h1>
        <p>Robótica &amp; TIC</p>
      </div>
      <nav className="sidebar-nav">
        {sections.map(section => (
          <div key={section}>
            <p className="nav-section-title">{section}</p>
            {navItems.filter(i => i.section === section).map(item => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
              >
                <span className="nav-icon">{item.icon}</span>
                {item.label}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>
      <div style={{ padding: '16px', borderTop: '1px solid var(--border)' }}>
        <p style={{ fontSize: '11px', color: 'var(--text-muted)', textAlign: 'center' }}>
          Ciclo 2024-2025<br/>
          <span style={{ color: 'var(--accent-light)' }}>● En línea</span>
        </p>
      </div>
    </aside>
  );
}

function Topbar() {
  const location = useLocation();
  const current  = navItems.find(i => i.to === location.pathname) || navItems[0];
  const now      = new Date().toLocaleDateString('es-MX', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  return (
    <header className="topbar">
      <div>
        <div className="topbar-title">{current.icon} {current.label}</div>
        <div className="topbar-sub">{now.charAt(0).toUpperCase() + now.slice(1)}</div>
      </div>
      <span className="topbar-badge">Docente Admin</span>
    </header>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <div className="app-layout">
        <Sidebar />
        <div className="main-content">
          <Topbar />
          <main className="page-content fade-in">
            <Routes>
              <Route path="/"               element={<Dashboard />} />
              <Route path="/grupos"         element={<Grupos />} />
              <Route path="/alumnos"        element={<Alumnos />} />
              <Route path="/periodos"       element={<Periodos />} />
              <Route path="/formas-evaluar" element={<FormasEvaluar />} />
              <Route path="/asistencia"     element={<Asistencia />} />
              <Route path="/planeaciones"   element={<Planeaciones />} />
              <Route path="/calificaciones" element={<Calificaciones />} />
              <Route path="/proyectos"      element={<Proyectos />} />
              <Route path="/asistente"      element={<AsistenteNEM />} />
              <Route path="/incidencias"    element={<Incidencias />} />
              <Route path="/reportes"       element={<Reportes />} />
            </Routes>
          </main>
        </div>
      </div>
    </BrowserRouter>
  );
}
