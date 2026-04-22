import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Grupos from './pages/Grupos';
import Alumnos from './pages/Alumnos';
import Asistencia from './pages/Asistencia';
import EvaluacionSetup from './pages/EvaluacionSetup';
import Calificaciones from './pages/Calificaciones';
import AsistenteIA from './pages/AsistenteIA';
import Planeacion from './pages/Planeacion';
import Incidencias from './pages/Incidencias';
import Equipos from './pages/Equipos';
import Periodos from './pages/Periodos';
import Reportes from './pages/Reportes';

function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/grupos" element={<Grupos />} />
          <Route path="/alumnos" element={<Alumnos />} />
          <Route path="/asistencia" element={<Asistencia />} />
          <Route path="/periodos" element={<Periodos />} />
          <Route path="/evaluacion-setup" element={<EvaluacionSetup />} />
          <Route path="/calificaciones" element={<Calificaciones />} />
          <Route path="/equipos" element={<Equipos />} />
          <Route path="/incidencias" element={<Incidencias />} />
          <Route path="/asistente" element={<AsistenteIA />} />
          <Route path="/planeacion" element={<Planeacion />} />
          <Route path="/reportes" element={<Reportes />} />
        </Routes>
      </Layout>
    </Router>
  );
}

export default App;
