import React, { useEffect, useState } from 'react';
import useSchoolStore from '../store';
import api from '../api';
import { Plus, Users, Trash2, Shield } from 'lucide-react';
import ConfirmModal from '../components/ConfirmModal';

const Equipos = () => {
    const { groups, selectedGroup, setSelectedGroup, fetchGroups } = useSchoolStore();
    const [alumnos, setAlumnos] = useState([]);
    const [equipos, setEquipos] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [nombreEquipo, setNombreEquipo] = useState('');
    const [miembros, setMiembros] = useState([]); // Array de { id, rol, responsabilidad }
    const [confirmDelete, setConfirmDelete] = useState({ isOpen: false, id: null });
    const [isDeleting, setIsDeleting] = useState(false);

    useEffect(() => { fetchGroups(); }, []);

    useEffect(() => {
        if (selectedGroup) {
            fetchAlumnos();
            fetchEquipos();
        }
    }, [selectedGroup]);

    const fetchAlumnos = async () => {
        const resp = await api.get(`/alumnos?grupo_id=${selectedGroup.id}`);
        setAlumnos(resp.data);
    };

    const fetchEquipos = async () => {
        const resp = await api.get(`/equipos?grupo_id=${selectedGroup.id}`);
        setEquipos(resp.data);
    };

    const addMiembro = (alumnoId) => {
        if (miembros.find(m => m.id === alumnoId)) return;
        setMiembros([...miembros, { id: alumnoId, rol: 'Integrante', responsabilidad: '' }]);
    };

    const updateMiembro = (id, field, value) => {
        setMiembros(miembros.map(m => m.id === id ? { ...m, [field]: value } : m));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        await api.post('/equipos', {
            grupo_id: selectedGroup.id,
            nombre: nombreEquipo,
            alumnos: miembros
        });
        setShowModal(false);
        setMiembros([]);
        setNombreEquipo('');
        fetchEquipos();
    };

    const handleDeleteClick = (id) => {
        setConfirmDelete({ isOpen: true, id });
    };

    const confirmDeleteEquipo = async () => {
        setIsDeleting(true);
        try {
            await api.delete(`/equipos/${confirmDelete.id}`);
            fetchEquipos();
            setConfirmDelete({ isOpen: false, id: null });
        } catch (err) {
            alert('Error al eliminar');
        } finally {
            setIsDeleting(false);
        }
    };

    return (
        <div className="space-y-6">
            <header className="flex justify-between items-center">
                <div>
                    <h2 className="text-3xl font-bold text-white">Equipos de Trabajo</h2>
                    <p className="text-gray-400">Organiza proyectos colaborativos</p>
                </div>
                <div className="flex gap-4">
                    <select 
                        className="bg-gray-800 border-gray-700 rounded-xl px-4 py-2 outline-none"
                        value={selectedGroup?.id || ''}
                        onChange={(e) => setSelectedGroup(groups.find(g => g.id === parseInt(e.target.value)))}
                    >
                        <option value="">Grupo</option>
                        {groups.map(g => <option key={g.id} value={g.id}>{g.nombre}</option>)}
                    </select>
                    <button 
                        disabled={!selectedGroup}
                        onClick={() => setShowModal(true)}
                        className="px-6 py-2 bg-blue-600 hover:bg-blue-500 disabled:bg-gray-700 text-white font-bold rounded-xl transition-all flex items-center gap-2"
                    >
                        <Plus size={20} /> Crear Equipo
                    </button>
                </div>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-8">
                {equipos.map(eq => (
                    <div key={eq.id} className="glass p-8 rounded-3xl border border-gray-800 hover:border-blue-500 transition-all group">
                        <div className="flex justify-between items-start mb-6">
                            <h3 className="text-2xl font-black text-white uppercase tracking-tighter italic">{eq.nombre}</h3>
                            <button onClick={() => handleDeleteClick(eq.id)} className="text-gray-700 hover:text-red-400 transition-colors">
                                <Trash2 size={20} />
                            </button>
                        </div>
                        <div className="space-y-4">
                            {eq.alumnos.map(al => (
                                <div key={al.id} className="flex flex-col p-4 bg-gray-900/50 rounded-2xl border border-gray-800">
                                    <div className="flex justify-between mb-1">
                                        <span className="font-bold text-blue-400">{al.nombre}</span>
                                        <span className="text-[10px] bg-blue-500/10 text-blue-300 px-2 py-0.5 rounded uppercase font-bold">{al.pivot.rol}</span>
                                    </div>
                                    <p className="text-xs text-gray-400">{al.pivot.responsabilidad || 'Sin responsabilidad asignada'}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                ))}
            </div>

            {showModal && (
                <div className="fixed inset-0 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 z-50">
                    <div className="glass w-full max-w-4xl p-8 rounded-[40px] shadow-2xl animate-in fade-in zoom-in duration-300">
                        <h3 className="text-3xl font-black mb-8 text-white">Configurar Equipo</h3>
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                            <div className="space-y-4">
                                <input 
                                    className="w-full bg-gray-800 border-gray-700 rounded-2xl px-6 py-4 text-xl font-bold outline-none border-2 focus:border-blue-500"
                                    placeholder="Nombre del Equipo..."
                                    value={nombreEquipo}
                                    onChange={e => setNombreEquipo(e.target.value)}
                                />
                                
                                <div className="bg-gray-800/30 rounded-2xl p-4 border border-gray-800 min-h-[300px]">
                                    <h4 className="text-xs font-bold text-gray-500 uppercase mb-4">Seleccionar Integrantes</h4>
                                    <div className="space-y-2 max-h-[250px] overflow-y-auto pr-2">
                                        {alumnos.map(al => (
                                            <button
                                                key={al.id}
                                                onClick={() => addMiembro(al.id)}
                                                className="w-full text-left p-3 rounded-xl bg-gray-900/50 hover:bg-gray-800 transition-colors flex justify-between items-center group"
                                            >
                                                <span className="text-gray-300">{al.nombre}</span>
                                                <Plus size={16} className="text-gray-600 group-hover:text-blue-400" />
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-4">
                                <h4 className="text-xs font-bold text-gray-500 uppercase">Miembros del Proyecto</h4>
                                <div className="space-y-3">
                                    {miembros.map(m => {
                                        const al = alumnos.find(a => a.id === m.id);
                                        return (
                                            <div key={m.id} className="bg-blue-600/5 p-4 rounded-2xl border border-blue-500/20 space-y-3">
                                                <div className="flex justify-between items-center">
                                                    <span className="font-bold text-white">{al?.nombre}</span>
                                                    <button onClick={() => setMiembros(miembros.filter(x => x.id !== m.id))} className="text-red-400"><Trash2 size={14}/></button>
                                                </div>
                                                <div className="grid grid-cols-2 gap-2">
                                                    <select 
                                                        className="bg-gray-800 border-gray-700 rounded-lg px-2 py-1 text-xs outline-none"
                                                        value={m.rol}
                                                        onChange={e => updateMiembro(m.id, 'rol', e.target.value)}
                                                    >
                                                        <option>Líder</option>
                                                        <option>Programador</option>
                                                        <option>Diseñador</option>
                                                        <option>Documentador</option>
                                                        <option>Integrante</option>
                                                    </select>
                                                    <input 
                                                        className="bg-gray-800 border-gray-700 rounded-lg px-2 py-1 text-xs outline-none"
                                                        placeholder="Responsabilidad..."
                                                        value={m.responsabilidad}
                                                        onChange={e => updateMiembro(m.id, 'responsabilidad', e.target.value)}
                                                    />
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>

                        <div className="flex gap-4 mt-8">
                            <button onClick={() => setShowModal(false)} className="flex-1 py-4 bg-gray-800 hover:bg-gray-700 text-white font-bold rounded-2xl">Cancelar</button>
                            <button onClick={handleSubmit} className="flex-1 py-4 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-2xl shadow-xl shadow-blue-600/30">Crear Equipo</button>
                        </div>
                    </div>
                </div>
            )}
            <ConfirmModal 
                isOpen={confirmDelete.isOpen}
                onClose={() => setConfirmDelete({ isOpen: false, id: null })}
                onConfirm={confirmDeleteEquipo}
                loading={isDeleting}
                title="¿Eliminar Equipo?"
                message="Esta acción no afectará a los alumnos, solo disolverá el equipo."
            />
        </div>
    );
};

export default Equipos;
