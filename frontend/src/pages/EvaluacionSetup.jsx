import React, { useEffect, useState } from 'react';
import useSchoolStore from '../store';
import api from '../api';
import { Plus, Trash2, Settings, Target } from 'lucide-react';
import ConfirmModal from '../components/ConfirmModal';

const EvaluacionSetup = () => {
    const { groups, selectedGroup, setSelectedGroup, fetchGroups } = useSchoolStore();
    const [periodos, setPeriodos] = useState([]);
    const [selectedPeriod, setSelectedPeriod] = useState(null);
    const [selectedEva, setSelectedEva] = useState(null);
    const [criterios, setCriterios] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [formData, setFormData] = useState({ tipo: 'examen', nombre: '', porcentaje: 20 });
    const [confirmDelete, setConfirmDelete] = useState({ isOpen: false, id: null });
    const [isDeleting, setIsDeleting] = useState(false);

    useEffect(() => { if (groups.length === 0) fetchGroups(); }, []);

    useEffect(() => {
        if (selectedGroup) fetchPeriodos();
    }, [selectedGroup]);

    useEffect(() => {
        if (selectedPeriod) fetchCriterios();
    }, [selectedPeriod, selectedEva]);

    const fetchPeriodos = async () => {
        const resp = await api.get(`/periodos?grupo_id=${selectedGroup.id}`);
        setPeriodos(resp.data);
    };

    const fetchCriterios = async () => {
        let url = `/formas-evaluar?periodo_id=${selectedPeriod.id}`;
        if (selectedEva) url += `&evaluacion_periodo_id=${selectedEva.id}`;
        const resp = await api.get(url);
        setCriterios(resp.data);
    };

    const totalPorcentaje = criterios.reduce((sum, c) => sum + parseFloat(c.porcentaje), 0);

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await api.post('/formas-evaluar', {
                ...formData,
                grupo_id: selectedGroup.id,
                periodo_id: selectedPeriod.id,
                evaluacion_periodo_id: selectedEva?.id || null
            });
            setShowModal(false);
            fetchCriterios();
        } catch (err) {
            alert(err.response?.data?.message || 'Error al guardar');
        }
    };

    const handleDeleteClick = (id) => {
        setConfirmDelete({ isOpen: true, id });
    };

    const confirmDeleteCriterio = async () => {
        setIsDeleting(true);
        try {
            await api.delete(`/formas-evaluar/${confirmDelete.id}`);
            fetchCriterios();
            setConfirmDelete({ isOpen: false, id: null });
        } catch (err) {
            alert('Error al eliminar criterio');
        } finally {
            setIsDeleting(false);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h2 className="text-3xl font-bold text-white">Configurar Evaluación</h2>
                    <p className="text-gray-400">Define criterios y porcentajes por periodo</p>
                </div>
                
                <div className="flex flex-wrap items-center gap-4">
                    <select 
                        className="bg-gray-800 border-gray-700 rounded-xl px-4 py-3 outline-none min-w-[200px]"
                        value={selectedGroup?.id || ''}
                        onChange={(e) => setSelectedGroup(groups.find(g => g.id === parseInt(e.target.value)))}
                    >
                        <option value="">Grupo</option>
                        {groups.map(g => <option key={g.id} value={g.id}>{g.nombre}</option>)}
                    </select>

                    <select 
                        className="bg-gray-800 border-gray-700 rounded-xl px-4 py-3 outline-none"
                        disabled={!selectedGroup}
                        value={selectedPeriod?.id || ''}
                        onChange={(e) => setSelectedPeriod(periodos.find(p => p.id === parseInt(e.target.value)))}
                    >
                        <option value="">Periodo</option>
                        {periodos.map(p => <option key={p.id} value={p.id}>{p.nombre}</option>)}
                    </select>

                    {selectedPeriod?.tipo === 'trimestre' && (
                        <select 
                            className="bg-gray-800 border-gray-700 rounded-xl px-4 py-3 outline-none"
                            value={selectedEva?.id || ''}
                            onChange={(e) => setSelectedEva(selectedPeriod.evaluaciones_periodo.find(ev => ev.id === parseInt(e.target.value)))}
                        >
                            <option value="">Selecciona Parcial</option>
                            {selectedPeriod.evaluaciones_periodo.map(ev => <option key={ev.id} value={ev.id}>{ev.nombre}</option>)}
                        </select>
                    )}
                </div>
            </div>

            {selectedPeriod && (
                <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <div className="flex justify-between items-end">
                        <div className="glass p-6 rounded-2xl flex items-center gap-6">
                            <div>
                                <p className="text-sm text-gray-400">Suma Total</p>
                                <p className={`text-3xl font-bold ${totalPorcentaje === 100 ? 'text-green-400' : 'text-blue-400'}`}>
                                    {totalPorcentaje}%
                                </p>
                            </div>
                            <div className="w-[200px] h-3 bg-gray-800 rounded-full overflow-hidden">
                                <div 
                                    className={`h-full transition-all duration-500 ${totalPorcentaje === 100 ? 'bg-green-500' : 'bg-blue-500'}`} 
                                    style={{ width: `${totalPorcentaje}%` }}
                                />
                            </div>
                            {totalPorcentaje < 100 && (
                                <button 
                                    onClick={() => setShowModal(true)}
                                    className="px-6 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-lg transition-all"
                                >
                                    <Plus size={18} className="inline mr-2" /> Agregar Criterio
                                </button>
                            )}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {criterios.map(c => (
                            <div key={c.id} className="glass p-6 rounded-2xl border-b-2 border-gray-800 hover:border-blue-500 transition-all group">
                                <div className="flex justify-between items-start mb-4">
                                    <span className="px-2 py-1 bg-gray-800 rounded text-[10px] uppercase font-bold text-gray-500">{c.tipo}</span>
                                    <button onClick={() => handleDeleteClick(c.id)} className="text-gray-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all">
                                        <Trash2 size={16} />
                                    </button>
                                </div>
                                <h4 className="text-lg font-bold text-white mb-1">{c.nombre}</h4>
                                <p className="text-2xl font-black text-blue-400">{c.porcentaje}%</p>
                            </div>
                        ))}
                    </div>

                    {totalPorcentaje === 100 && (
                        <div className="bg-green-500/10 border border-green-500/20 p-4 rounded-xl flex items-center gap-3 text-green-400">
                            <Target size={20} />
                            <p className="text-sm font-medium">Configuración completa para este periodo/parcial.</p>
                        </div>
                    )}
                </div>
            )}

            {!selectedPeriod && (
                <div className="glass p-12 text-center rounded-2xl border-2 border-dashed border-gray-800">
                    <Settings size={48} className="mx-auto text-gray-700 mb-4" />
                    <h3 className="text-xl font-bold text-gray-500">Selecciona nivel y periodo para configurar criterios</h3>
                </div>
            )}

            {showModal && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
                    <div className="glass w-full max-w-md p-8 rounded-3xl">
                        <h3 className="text-2xl font-bold mb-6">Nuevo Criterio</h3>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-400 mb-1">Tipo</label>
                                <select 
                                    className="w-full bg-gray-800 border-gray-700 rounded-xl px-4 py-3 outline-none"
                                    onChange={e => setFormData({...formData, tipo: e.target.value})}
                                >
                                    <option value="examen">Examen</option>
                                    <option value="rubrica">Rúbrica</option>
                                    <option value="lista_cotejo">Lista de cotejo</option>
                                    <option value="proyecto">Proyecto</option>
                                    <option value="autoevaluacion">Autoevaluación</option>
                                    <option value="observacion">Observación docente</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-400 mb-1">Nombre</label>
                                <input 
                                    type="text" required 
                                    className="w-full bg-gray-800 border-gray-700 rounded-xl px-4 py-3 outline-none"
                                    placeholder="Ej. Examen de Motores"
                                    onChange={e => setFormData({...formData, nombre: e.target.value})}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-400 mb-1">Porcentaje (%)</label>
                                <input 
                                    type="number" required max={100 - totalPorcentaje}
                                    className="w-full bg-gray-800 border-gray-700 rounded-xl px-4 py-3 outline-none"
                                    onChange={e => setFormData({...formData, porcentaje: e.target.value})}
                                />
                                <p className="text-xs text-gray-500 mt-1">Máximo disponible: {100 - totalPorcentaje}%</p>
                            </div>
                            <div className="flex gap-4 mt-8">
                                <button type="button" onClick={() => setShowModal(false)} className="flex-1 px-6 py-3 bg-gray-800 hover:bg-gray-700 text-white font-bold rounded-xl">
                                    Cancelar
                                </button>
                                <button type="submit" className="flex-1 px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl">
                                    Añadir
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
            <ConfirmModal 
                isOpen={confirmDelete.isOpen}
                onClose={() => setConfirmDelete({ isOpen: false, id: null })}
                onConfirm={confirmDeleteCriterio}
                loading={isDeleting}
                title="¿Eliminar Criterio?"
                message="Se perderán las calificaciones ya registradas con este criterio."
            />
        </div>
    );
};

export default EvaluacionSetup;
