import { useState, useEffect } from 'react';
import api from '../api';
import { Calendar, Plus, Trash2, CheckCircle2, AlertCircle, Clock } from 'lucide-react';
import ConfirmModal from '../components/ConfirmModal';

export default function Periodos() {
    const [grupos, setGrupos] = useState([]);
    const [grupoSel, setGrupoSel] = useState('');
    const [periodos, setPeriodos] = useState([]);
    const [loading, setLoading] = useState(false);
    
    // Formulario
    const [nombre, setNombre] = useState('');
    const [fechaInicio, setFechaInicio] = useState('');
    const [fechaFin, setFechaFin] = useState('');
    const [confirmDelete, setConfirmDelete] = useState({ isOpen: false, id: null });
    const [isDeleting, setIsDeleting] = useState(false);

    useEffect(() => {
        api.get('/grupos').then(res => {
            setGrupos(res.data);
            if (res.data.length > 0) setGrupoSel(res.data[0].id);
        });
    }, []);

    useEffect(() => {
        if (grupoSel) cargarPeriodos();
    }, [grupoSel]);

    const cargarPeriodos = () => {
        setLoading(true);
        api.get(`/periodos?grupo_id=${grupoSel}`)
           .then(res => setPeriodos(res.data))
           .finally(() => setLoading(false));
    };

    const crearPeriodo = async (e) => {
        e.preventDefault();
        try {
            await api.post('/periodos', {
                grupo_id: grupoSel,
                nombre: nombre,
                fecha_inicio: fechaInicio,
                fecha_fin: fechaFin
            });
            setNombre('');
            setFechaInicio('');
            setFechaFin('');
            cargarPeriodos();
        } catch (err) {
            alert(err.response?.data?.message || 'Error al crear periodo');
        }
    };

    const handleDeleteClick = (id) => {
        setConfirmDelete({ isOpen: true, id });
    };

    const confirmEliminarPeriodo = async () => {
        setIsDeleting(true);
        try {
            await api.delete(`/periodos/${confirmDelete.id}`);
            cargarPeriodos();
            setConfirmDelete({ isOpen: false, id: null });
        } catch (err) {
            alert('Error al eliminar');
        } finally {
            setIsDeleting(false);
        }
    };

    const grupoActual = grupos.find(g => g.id === Number(grupoSel));

    return (
        <div className="space-y-6">
            <header>
                <h2 className="text-3xl font-bold text-white">Gestión de Periodos</h2>
                <p className="text-gray-400">Configura trimestres o bimestres por grupo</p>
            </header>

            <div className="glass p-6 rounded-2xl flex flex-wrap gap-4 items-center">
                <div className="flex flex-col gap-1">
                    <label className="text-xs font-bold text-gray-500 uppercase tracking-wider ml-1">Seleccionar Grupo</label>
                    <select 
                        value={grupoSel} 
                        onChange={e => setGrupoSel(e.target.value)}
                        className="bg-gray-800 border-gray-700 rounded-xl px-4 py-3 outline-none min-w-[250px] text-white"
                    >
                        {grupos.map(g => (
                            <option key={g.id} value={g.id}>{g.nombre} ({g.nivel})</option>
                        ))}
                    </select>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Formulario */}
                <div className="lg:col-span-1">
                    <div className="glass p-8 rounded-3xl sticky top-8">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="p-2 bg-blue-500/20 rounded-lg text-blue-400">
                                <Plus size={20} />
                            </div>
                            <h3 className="text-xl font-bold text-white">Nuevo Periodo</h3>
                        </div>

                        <form onSubmit={crearPeriodo} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-400 mb-1">Nombre del Periodo</label>
                                <input 
                                    type="text" required 
                                    className="w-full bg-gray-900/50 border-gray-800 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500 text-white"
                                    placeholder="Ej. Primer Trimestre"
                                    value={nombre}
                                    onChange={e => setNombre(e.target.value)}
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-400 mb-1">Fecha Inicio</label>
                                    <input 
                                        type="date" required 
                                        className="w-full bg-gray-900/50 border-gray-800 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500 text-white"
                                        value={fechaInicio}
                                        onChange={e => setFechaInicio(e.target.value)}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-400 mb-1">Fecha Fin</label>
                                    <input 
                                        type="date" required 
                                        className="w-full bg-gray-900/50 border-gray-800 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500 text-white"
                                        value={fechaFin}
                                        onChange={e => setFechaFin(e.target.value)}
                                    />
                                </div>
                            </div>

                            {grupoActual && (
                                <div className="p-4 bg-gray-900/50 rounded-xl border border-gray-800">
                                    <p className="text-xs text-gray-500 uppercase font-bold mb-2">Resumen Estructural</p>
                                    <div className="flex items-center justify-between">
                                        <span className="text-sm text-gray-300">Tipo:</span>
                                        <span className="px-2 py-1 bg-blue-500/10 text-blue-400 rounded text-xs font-bold uppercase">
                                            {grupoActual.nivel === 'secundaria' ? 'Trimestre' : 'Bimestre'}
                                        </span>
                                    </div>
                                    {grupoActual.nivel === 'secundaria' && (
                                        <div className="flex items-center justify-between mt-2">
                                            <span className="text-sm text-gray-300">Sub-divisiones:</span>
                                            <span className="text-xs text-gray-400 italic">2 Parciales automáticos</span>
                                        </div>
                                    )}
                                </div>
                            )}

                            <button 
                                type="submit" 
                                className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-4 rounded-xl transition-all shadow-lg shadow-blue-600/20 flex items-center justify-center gap-2"
                            >
                                <Plus size={18} /> Crear Periodo
                            </button>
                        </form>
                    </div>
                </div>

                {/* Lista */}
                <div className="lg:col-span-2 space-y-4">
                    {loading ? (
                        <div className="flex flex-col items-center justify-center py-20 text-gray-500">
                            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-500 mb-4"></div>
                            <p>Cargando periodos...</p>
                        </div>
                    ) : periodos.length === 0 ? (
                        <div className="glass p-20 text-center rounded-3xl border-2 border-dashed border-gray-800">
                            <Clock size={48} className="mx-auto text-gray-700 mb-4" />
                            <h3 className="text-xl font-bold text-gray-500">No hay periodos registrados</h3>
                            <p className="text-gray-600 mt-2">Crea el primer periodo usando el formulario lateral</p>
                        </div>
                    ) : (
                        periodos.map(p => (
                            <div key={p.id} className={`glass p-6 rounded-3xl border-l-4 transition-all ${p.activo ? 'border-green-500 bg-green-500/5' : 'border-gray-800 opacity-80'}`}>
                                <div className="flex justify-between items-start">
                                    <div className="space-y-1">
                                        <div className="flex items-center gap-3">
                                            <h4 className="text-xl font-bold text-white">{p.nombre}</h4>
                                            {p.activo && (
                                                <span className="flex items-center gap-1 text-[10px] bg-green-500/20 text-green-400 px-2 py-0.5 rounded-full font-black uppercase tracking-widest">
                                                    <CheckCircle2 size={10} /> Activo
                                                </span>
                                            )}
                                            <span className="text-[10px] bg-blue-500/10 text-blue-400 px-2 py-0.5 rounded-full font-black uppercase tracking-widest">
                                                {p.tipo}
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-4 text-sm text-gray-500">
                                            <span className="flex items-center gap-1"><Calendar size={14} /> {p.fecha_inicio} a {p.fecha_fin}</span>
                                            <span className="text-xs bg-gray-800 px-2 py-0.5 rounded text-gray-400">Orden: {p.orden}</span>
                                        </div>
                                    </div>
                                    <button 
                                        onClick={() => handleDeleteClick(p.id)}
                                        className="p-2 text-gray-600 hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-all"
                                    >
                                        <Trash2 size={18} />
                                    </button>
                                </div>

                                {p.evaluaciones_periodo && p.evaluaciones_periodo.length > 0 && (
                                    <div className="mt-4 pt-4 border-t border-gray-800/50 grid grid-cols-2 gap-4">
                                        {p.evaluaciones_periodo.map(ev => (
                                            <div key={ev.id} className="flex items-center gap-2 p-3 bg-gray-900/50 rounded-xl border border-gray-800/50">
                                                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                                                <span className="text-sm font-medium text-gray-300">{ev.nombre}</span>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        ))
                    )}
                </div>
            </div>
            <ConfirmModal 
                isOpen={confirmDelete.isOpen}
                onClose={() => setConfirmDelete({ isOpen: false, id: null })}
                onConfirm={confirmEliminarPeriodo}
                loading={isDeleting}
                title="¿Eliminar Periodo?"
                message="Se borrarán también todas las evaluaciones y calificaciones asociadas a este periodo."
            />
        </div>
    );
}
