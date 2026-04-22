import React, { useEffect, useState } from 'react';
import useSchoolStore from '../store';
import api from '../api';
import { Sparkles, Save, BookOpen, Trash2 } from 'lucide-react';
import ConfirmModal from '../components/ConfirmModal';

const Planeacion = () => {
    const { groups, fetchGroups } = useSchoolStore();
    const [selectedGroupId, setSelectedGroupId] = useState('');
    const [tema, setTema] = useState('');
    const [planeaciones, setPlaneaciones] = useState([]);
    const [currentPlaneacion, setCurrentPlaneacion] = useState(null);
    const [loading, setLoading] = useState(false);
    const [confirmDelete, setConfirmDelete] = useState({ isOpen: false, id: null });
    const [isDeleting, setIsDeleting] = useState(false);

    useEffect(() => { fetchGroups(); fetchPlaneaciones(); }, []);

    const fetchPlaneaciones = async () => {
        const resp = await api.get('/planeaciones');
        setPlaneaciones(resp.data);
    };

    const generarConIA = async () => {
        if (!selectedGroupId || !tema) return alert('Selecciona grupo y tema');
        setLoading(true);
        const grupo = groups.find(g => g.id === parseInt(selectedGroupId));
        try {
            const resp = await api.post('/planeaciones', {
                grupo_id: grupo.id,
                materia: grupo.materia,
                grado: '3er Grado', // Default or from group
                tema,
                fecha: new Date().toISOString().split('T')[0]
            });
            setCurrentPlaneacion(resp.data);
            fetchPlaneaciones();
        } catch (err) {
            alert('Error al generar planeación');
        }
        setLoading(false);
    };

    const updatePlaneacion = async () => {
        await api.put(`/planeaciones/${currentPlaneacion.id}`, currentPlaneacion);
        fetchPlaneaciones();
        alert('Planeación actualizada');
    };

    const handleDeleteClick = (e, id) => {
        e.stopPropagation();
        setConfirmDelete({ isOpen: true, id });
    };

    const confirmDeletePlaneacion = async () => {
        setIsDeleting(true);
        try {
            await api.delete(`/planeaciones/${confirmDelete.id}`);
            if (currentPlaneacion?.id === confirmDelete.id) setCurrentPlaneacion(null);
            fetchPlaneaciones();
            setConfirmDelete({ isOpen: false, id: null });
        } catch (err) {
            alert('Error al eliminar');
        } finally {
            setIsDeleting(false);
        }
    };

    return (
        <div className="space-y-8">
            <header className="flex justify-between items-center">
                <div>
                    <h2 className="text-3xl font-bold text-white">Planeaciones NEM</h2>
                    <p className="text-gray-400">Generador de actividades basado en el Plan de Estudio 2022</p>
                </div>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Panel lateral de selección */}
                <div className="space-y-6">
                    <div className="glass p-6 rounded-2xl space-y-4">
                        <h3 className="font-bold flex items-center gap-2"><Sparkles className="text-blue-400" /> Nuevo Tema</h3>
                        <select 
                            className="w-full bg-gray-800 border-gray-700 rounded-xl px-4 py-3 outline-none"
                            value={selectedGroupId}
                            onChange={e => setSelectedGroupId(e.target.value)}
                        >
                            <option value="">Seleccionar Grupo</option>
                            {groups.map(g => <option key={g.id} value={g.id}>{g.nombre}</option>)}
                        </select>
                        <input 
                            type="text"
                            placeholder="Tema de la sesión (ej. Ley de Ohm)"
                            className="w-full bg-gray-800 border-gray-700 rounded-xl px-4 py-3 outline-none"
                            value={tema}
                            onChange={e => setTema(e.target.value)}
                        />
                        <button 
                            disabled={loading}
                            onClick={generarConIA}
                            className="w-full bg-blue-600 hover:bg-blue-500 text-white py-3 rounded-xl font-bold transition-all shadow-lg shadow-blue-600/20"
                        >
                            {loading ? 'Pensando...' : 'Generar Planeación IA'}
                        </button>
                    </div>

                    <div className="glass p-6 rounded-2xl">
                        <h3 className="font-bold mb-4">Historial Reciente</h3>
                        <div className="space-y-2">
                            {planeaciones.map(p => (
                                <button
                                    key={p.id}
                                    onClick={() => setCurrentPlaneacion(p)}
                                    className={`w-full text-left p-3 rounded-lg text-sm transition-all
                                        ${currentPlaneacion?.id === p.id ? 'bg-blue-600/20 border border-blue-500/50 text-blue-400' : 'hover:bg-gray-800 text-gray-400'}`}
                                >
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <p className="font-bold">{p.tema}</p>
                                            <p className="text-[10px] opacity-60">{p.fecha}</p>
                                        </div>
                                        <button 
                                            onClick={(e) => handleDeleteClick(e, p.id)}
                                            className="text-gray-600 hover:text-red-400 p-1"
                                        >
                                            <Trash2 size={14} />
                                        </button>
                                    </div>
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Editor central */}
                <div className="lg:col-span-2">
                    {currentPlaneacion ? (
                        <div className="glass p-8 rounded-3xl space-y-6 animate-in fade-in zoom-in duration-500">
                            <div className="flex justify-between items-center pb-4 border-b border-gray-800">
                                <h3 className="text-2xl font-bold text-white uppercase tracking-wider">{currentPlaneacion.tema}</h3>
                                <button 
                                    onClick={updatePlaneacion}
                                    className="px-6 py-2 bg-green-600 hover:bg-green-500 text-white rounded-xl font-bold flex items-center gap-2 transition-all"
                                >
                                    <Save size={18} /> Guardar Cambios
                                </button>
                            </div>

                            <div className="space-y-6">
                                <div>
                                    <label className="text-sm font-bold text-blue-400 uppercase tracking-widest block mb-2">Inicio (Activación)</label>
                                    <textarea 
                                        className="w-full bg-gray-900/50 border border-gray-800 rounded-2xl p-4 min-h-[120px] outline-none focus:border-blue-500 transition-all text-gray-300"
                                        value={currentPlaneacion.inicio}
                                        onChange={e => setCurrentPlaneacion({...currentPlaneacion, inicio: e.target.value})}
                                    />
                                </div>
                                <div>
                                    <label className="text-sm font-bold text-green-400 uppercase tracking-widest block mb-2">Desarrollo (Inducción)</label>
                                    <textarea 
                                        className="w-full bg-gray-900/50 border border-gray-800 rounded-2xl p-4 min-h-[200px] outline-none focus:border-green-500 transition-all text-gray-300"
                                        value={currentPlaneacion.desarrollo}
                                        onChange={e => setCurrentPlaneacion({...currentPlaneacion, desarrollo: e.target.value})}
                                    />
                                </div>
                                <div>
                                    <label className="text-sm font-bold text-purple-400 uppercase tracking-widest block mb-2">Cierre (Evaluación)</label>
                                    <textarea 
                                        className="w-full bg-gray-900/50 border border-gray-800 rounded-2xl p-4 min-h-[120px] outline-none focus:border-purple-500 transition-all text-gray-300"
                                        value={currentPlaneacion.cierre}
                                        onChange={e => setCurrentPlaneacion({...currentPlaneacion, cierre: e.target.value})}
                                    />
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="glass h-full p-20 flex flex-col items-center justify-center text-center rounded-3xl border-2 border-dashed border-gray-800">
                           <BookOpen size={64} className="text-gray-800 mb-6" />
                           <h3 className="text-2xl font-bold text-gray-600">Ingresa un tema para generar tu planeación</h3>
                           <p className="text-gray-700 max-w-sm mt-2">La IA generará actividades de inicio, desarrollo y cierre siguiendo el modelo NEM.</p>
                        </div>
                    )}
                </div>
            </div>
            <ConfirmModal 
                isOpen={confirmDelete.isOpen}
                onClose={() => setConfirmDelete({ isOpen: false, id: null })}
                onConfirm={confirmDeletePlaneacion}
                loading={isDeleting}
                title="¿Eliminar Planeación?"
                message="Esta acción no se puede deshacer."
            />
        </div>
    );
};

export default Planeacion;
