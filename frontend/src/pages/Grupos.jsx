import React, { useEffect, useState } from 'react';
import useSchoolStore from '../store';
import api from '../api';
import { Plus, Trash2, Edit2, Shield } from 'lucide-react';
import ConfirmModal from '../components/ConfirmModal';

const Grupos = () => {
    const { groups, fetchGroups } = useSchoolStore();
    const [showModal, setShowModal] = useState(false);
    const [formData, setFormData] = useState({ nombre: '', materia: '', nivel: 'secundaria', ciclo_escolar: '2025-2026' });
    const [confirmDelete, setConfirmDelete] = useState({ isOpen: false, id: null });
    const [isDeleting, setIsDeleting] = useState(false);

    useEffect(() => { fetchGroups(); }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        await api.post('/grupos', formData);
        setShowModal(false);
        fetchGroups();
    };

    const handleDeleteClick = (id) => {
        setConfirmDelete({ isOpen: true, id });
    };

    const confirmDeleteGrupo = async () => {
        setIsDeleting(true);
        try {
            await api.delete(`/grupos/${confirmDelete.id}`);
            fetchGroups();
            setConfirmDelete({ isOpen: false, id: null });
        } catch (err) {
            alert('Error al eliminar grupo');
        } finally {
            setIsDeleting(false);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-3xl font-bold text-white">Gestión de Grupos</h2>
                    <p className="text-gray-400">Administra tus clases y niveles académicos</p>
                </div>
                <button 
                    onClick={() => setShowModal(true)}
                    className="flex items-center gap-2 px-6 py-3 bg-green-600 hover:bg-green-500 text-white font-bold rounded-xl transition-all shadow-lg shadow-green-600/20"
                >
                    <Plus size={20} /> Nuevo Grupo
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {groups.map((grupo) => (
                    <div key={grupo.id} className="glass p-6 rounded-2xl border-l-4 border-blue-500 card-hover transition-all">
                        <div className="flex justify-between mb-4">
                            <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${grupo.nivel === 'secundaria' ? 'bg-blue-500/20 text-blue-400' : 'bg-green-500/20 text-green-400'}`}>
                                {grupo.nivel}
                            </span>
                            <div className="flex gap-2">
                                <button onClick={() => handleDeleteClick(grupo.id)} className="text-gray-500 hover:text-red-400 transition-colors">
                                    <Trash2 size={18} />
                                </button>
                            </div>
                        </div>
                        <h3 className="text-xl font-bold text-white mb-1">{grupo.nombre}</h3>
                        <p className="text-gray-400 text-sm mb-4">{grupo.materia}</p>
                        <div className="flex items-center gap-2 text-xs text-gray-500">
                            <Shield size={14} /> Ciclo: {grupo.ciclo_escolar}
                        </div>
                    </div>
                ))}
            </div>

            {showModal && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
                    <div className="glass w-full max-w-md p-8 rounded-3xl animate-in zoom-in duration-300">
                        <h3 className="text-2xl font-bold mb-6">Configurar Nuevo Grupo</h3>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-400 mb-1">Nombre del Grupo</label>
                                <input 
                                    type="text" required 
                                    className="w-full bg-gray-800 border-gray-700 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 outline-none"
                                    placeholder="Ej. 3ro A"
                                    onChange={e => setFormData({...formData, nombre: e.target.value})}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-400 mb-1">Materia</label>
                                <input 
                                    type="text" required 
                                    className="w-full bg-gray-800 border-gray-700 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 outline-none"
                                    placeholder="Ej. Robótica"
                                    onChange={e => setFormData({...formData, materia: e.target.value})}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-400 mb-1">Nivel</label>
                                <select 
                                    className="w-full bg-gray-800 border-gray-700 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 outline-none"
                                    onChange={e => setFormData({...formData, nivel: e.target.value})}
                                >
                                    <option value="secundaria">Secundaria</option>
                                    <option value="preparatoria">Preparatoria</option>
                                </select>
                            </div>
                            <div className="flex gap-4 mt-8">
                                <button type="button" onClick={() => setShowModal(false)} className="flex-1 px-6 py-3 bg-gray-800 hover:bg-gray-700  text-white font-bold rounded-xl transition-all">
                                    Cancelar
                                </button>
                                <button type="submit" className="flex-1 px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl transition-all">
                                    Guardar
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
            <ConfirmModal 
                isOpen={confirmDelete.isOpen}
                onClose={() => setConfirmDelete({ isOpen: false, id: null })}
                onConfirm={confirmDeleteGrupo}
                loading={isDeleting}
                title="¿Eliminar Grupo?"
                message="Se eliminarán también todos los alumnos y calificaciones de este grupo."
            />
        </div>
    );
};

export default Grupos;
