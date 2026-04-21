import { useState, useRef, useEffect } from 'react';
import api from '../api';

export default function AsistenteNEM() {
  const [historial, setHistorial] = useState(() => {
    const guardado = localStorage.getItem('asistente_nem_historial');
    return guardado ? JSON.parse(guardado) : [];
  });
  const [mensaje, setMensaje] = useState('');
  const [cargando, setCargando] = useState(false);
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [historial, cargando]);

  useEffect(() => {
    localStorage.setItem('asistente_nem_historial', JSON.stringify(historial));
  }, [historial]);

  const enviarMensaje = async (e) => {
    e.preventDefault();
    if (!mensaje.trim() || cargando) return;

    const texto = mensaje;
    setMensaje('');
    
    // Añadimos mensaje del usuario al UI inmediatamente
    const nuevosMsg = [...historial, { role: 'user', text: texto }];
    setHistorial(nuevosMsg);
    setCargando(true);

    try {
      const res = await api.post('/asistente-nem', {
        mensaje: texto,
        historial: historial.slice(-10) // Mandar los últimos 10 para contexto
      });

      setHistorial(prev => [...prev, { role: 'model', text: res.data.respuesta }]);
    } catch (err) {
      setHistorial(prev => [...prev, { role: 'model', text: '✖ Error al conectar con el asistente. Intenta de nuevo.' }]);
    } finally {
      setCargando(false);
    }
  };

  const limpiarChat = () => {
    if(window.confirm('¿Borrar historial del chat actual?')) {
        setHistorial([]);
        localStorage.removeItem('asistente_nem_historial');
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 120px)' }}>
      <div className="module-header" style={{ marginBottom: '15px' }}>
        <div>
          <h2 style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
             Asistente Pedagógico NEM
          </h2>
          <p>Apoyo para diseño de clases, estrategias y evaluación formativa</p>
        </div>
        {historial.length > 0 && (
            <button className="btn" onClick={limpiarChat} style={{ border: '1px solid var(--border)' }}>
                🧹 Limpiar Chat
            </button>
        )}
      </div>

      {/* Caja de Chat */}
      <div className="card" style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', padding: 0 }}>
        
        {/* Mensajes */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '20px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          <div style={{ alignSelf: 'flex-start', background: 'var(--bg-secondary)', padding: '15px', borderRadius: '15px', borderBottomLeftRadius: '0', maxWidth: '80%', lineHeight: '1.5', border: '1px solid var(--border)' }}>
            👋 ¡Hola! Soy tu asistente basado en el enfoque de la Nueva Escuela Mexicana. Puedes preguntarme sobre planeaciones de proyectos, formas de evaluación formativa, estrategias comunitarias y actividades vinculadas a Robótica o Informática. ¿En qué te ayudo hoy?
          </div>

          {historial.map((msg, i) => (
            <div key={i} style={{ 
              alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
              background: msg.role === 'user' ? 'var(--accent)' : 'var(--bg-secondary)',
              color: msg.role === 'user' ? '#fff' : 'var(--text-primary)',
              padding: '15px', 
              borderRadius: '15px', 
              borderBottomRightRadius: msg.role === 'user' ? '0' : '15px',
              borderBottomLeftRadius: msg.role === 'model' ? '0' : '15px',
              maxWidth: '80%',
              lineHeight: '1.5',
              border: msg.role === 'model' ? '1px solid var(--border)' : 'none',
              whiteSpace: 'pre-wrap'
            }}>
              {msg.text}
            </div>
          ))}

          {cargando && (
             <div style={{ alignSelf: 'flex-start', background: 'var(--bg-secondary)', padding: '15px', borderRadius: '15px', borderBottomLeftRadius: '0', border: '1px solid var(--border)' }}>
                <span className="spinner" style={{ width: '16px', height: '16px', display: 'inline-block', borderColor: 'var(--accent) transparent var(--accent) transparent' }}></span> Pensando...
             </div>
          )}

          <div ref={endRef} />
        </div>

        {/* Input */}
        <div style={{ padding: '15px', background: 'var(--bg-primary)', borderTop: '1px solid var(--border)' }}>
          <form style={{ display: 'flex', gap: '10px' }} onSubmit={enviarMensaje}>
            <input 
              type="text" 
              className="form-control" 
              placeholder="Escribe tu consulta pedagógica aquí..." 
              value={mensaje}
              onChange={e => setMensaje(e.target.value)}
              disabled={cargando}
              style={{ flex: 1 }}
            />
            <button type="submit" className="btn btn-primary" disabled={!mensaje.trim() || cargando} style={{ padding: '0 25px' }}>
              &rarr;
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
