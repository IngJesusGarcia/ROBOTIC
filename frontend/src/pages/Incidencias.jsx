import React, { useEffect, useState } from 'react';
import useSchoolStore from '../store';
import api from '../api';
import { AlertTriangle, Send, CheckCircle, MessageCircle, Trash2 } from 'lucide-react';
import ConfirmModal from '../components/ConfirmModal';

const Incidencias = () => {
    const { groups, selectedGroup, setSelectedGroup, fetchGroups } = useSchoolStore();
    const [alumnos, setAlumnos] = useState([]);
    const [incidencias, setIncidencias] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [loading, setLoading] = useState(false);
    const [confirmDelete, setConfirmDelete] = useState({ isOpen: false, id: null });
    const [isDeleting, setIsDeleting] = useState(false);
    
    const [formData, setFormData] = useState({
        alumno_id: '',
        tipo: 'conducta',
        motivo: '',
        gravedad: 'leve',
        fecha: new Date().toISOString().split('T')[0]
    });

    useEffect(() => { fetchGroups(); fetchIncidencias(); }, []);

    useEffect(() => {
        if (selectedGroup) fetchAlumnos();
    }, [selectedGroup]);

    const fetchAlumnos = async () => {
        const resp = await api.get(`/alumnos?grupo_id=${selectedGroup.id}`);
        setAlumnos(resp.data);
    };

    const fetchIncidencias = async () => {
        const resp = await api.get('/incidencias');
        setIncidencias(resp.data);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await api.post('/incidencias', formData);
            setShowModal(false);
            fetchIncidencias();
            setFormData({ ...formData, motivo: '' });
        } catch (err) {
            alert('Error al registrar incidencia');
        }
        setLoading(false);
    };

    const sendWhatsApp = (incidencia) => {
        const telefono = incidencia.alumno.telefono_padre;
        if (!telefono) return alert('No hay teléfono registrado para el tutor');

        const texto = encodeURIComponent(incidencia.descripcion_ia || incidencia.motivo);
        const url = `https://wa.me/${telefono}?text=${texto}`;
        
        window.open(url, '_blank');
        
        // Registrar envío
        api.post(`/incidencias/${incidencia.id}/whatsapp-sent`).then(() => fetchIncidencias());
    };

    const handleDeleteClick = (id) => {
        setConfirmDelete({ isOpen: true, id });
    };

    const confirmDeleteIncidencia = async () => {
        setIsDeleting(true);
        try {
            await api.delete(`/incidencias/${confirmDelete.id}`);
            fetchIncidencias();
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
                    <h2 className="text-3xl font-bold text-white">Bitácora de Incidencias</h2>
                    <p className="text-gray-400">Seguimiento conductual y comunicación con padres</p>
                </div>
                <button 
                    onClick={() => setShowModal(true)}
                    className="px-6 py-3 bg-red-600 hover:bg-red-500 text-white font-bold rounded-xl transition-all shadow-lg shadow-red-600/20 flex items-center gap-2"
                >
                    <AlertTriangle size={20} /> Registrar Incidencia
                </button>
            </header>

            <div className="grid grid-cols-1 gap-6">
                {incidencias.length > 0 ? incidencias.map((inc) => (
                    <div key={inc.id} className="glass p-8 rounded-3xl border-l-4 border-red-500">
                        <div className="flex justify-between items-start mb-6">
                            <div className="flex gap-4 items-center">
                                <div className="w-12 h-12 bg-gray-800 rounded-2xl flex items-center justify-center font-bold text-xl">
                                    {inc.alumno.nombre.charAt(0)}
                                </div>
                                <div>
                                    <h4 className="text-xl font-bold text-white">{inc.alumno.nombre}</h4>
                                    <p className="text-sm text-gray-500">{inc.fecha} | {inc.tipo}</p>
                                </div>
                                <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase 
                                    ${inc.gravedad === 'leve' ? 'bg-blue-500/10 text-blue-400' : 
                                      inc.gravedad === 'media' ? 'bg-yellow-500/10 text-yellow-500' : 'bg-red-500/10 text-red-500'}`}>
                                    {inc.gravedad}
                                </span>
                            </div>
                            
                            <button 
                                onClick={() => sendWhatsApp(inc)}
                                className={`flex items-center gap-2 px-6 py-2 rounded-xl font-bold transition-all
                                    ${inc.enviado_whatsapp ? 'bg-green-600/10 text-green-400 border border-green-500/30' : 'bg-[#25D366] text-white hover:brightness-110 shadow-lg'}`}
                            >
                                {inc.enviado_whatsapp ? <CheckCircle size={18} /> : <MessageCircle size={18} />}
                                {inc.enviado_whatsapp ? 'Enviado por WhatsApp' : 'Enviar por WhatsApp'}
                            </button>
                            
                            <button 
                                onClick={() => handleDeleteClick(inc.id)}
                                className="p-2 text-gray-700 hover:text-red-400 hover:bg-red-400/10 rounded-xl transition-all"
                                title="Eliminar Incidencia"
                            >
                                <Trash2 size={20} />
                            </button>
                        </div>

                        <div className="bg-gray-900/50 p-6 rounded-2xl border border-gray-800">
                             <p className="text-sm text-blue-400 font-bold uppercase mb-2">Mensaje generado por IA para padres:</p>
                             <p className="text-gray-300 italic leading-relaxed">"{inc.descripcion_ia || 'Sin descripción IA generada'}"</p>
                        </div>
                    </div>
                )) : (
                    <div className="glass p-20 text-center rounded-3xl border-2 border-dashed border-gray-800">
                        <AlertTriangle size={64} className="mx-auto text-gray-800 mb-6" />
                        <h3 className="text-2xl font-bold text-gray-600">No hay incidencias registradas</h3>
                        <p className="text-gray-700 mt-2">Usa el botón superior para registrar un nuevo reporte conductual.</p>
                    </div>
                )}
            </div>

            {showModal && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
                    <div className="glass w-full max-w-lg p-8 rounded-3xl animate-in zoom-in duration-300">
                        <h3 className="text-2xl font-bold mb-6 flex items-center gap-3"><AlertTriangle className="text-red-500" /> Nueva Incidencia</h3>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="col-span-2">
                                     <label className="block text-sm font-medium text-gray-400 mb-1">Grupo</label>
                                     <select 
                                        className="w-full bg-gray-800 border-gray-700 rounded-xl px-4 py-3 outline-none"
                                        onChange={(e) => setSelectedGroup(groups.find(g => g.id === parseInt(e.target.value)))}
                                        value={selectedGroup?.id || ''}
                                     >
                                        <option value="">Seleccionar Grupo</option>
                                        {groups.map(g => <option key={g.id} value={g.id}>{g.nombre}</option>)}
                                     </select>
                                </div>
                                <div className="col-span-2 text-white">
                                     <label className="block text-sm font-medium text-gray-400 mb-1">Alumno</label>
                                     <select 
                                        required
                                        className="w-full bg-gray-800 border-gray-700 rounded-xl px-4 py-3 outline-none"
                                        onChange={(e) => setFormData({...formData, alumno_id: e.target.value})}
                                        value={formData.alumno_id}
                                     >
                                        <option value="">Seleccionar Alumno</option>
                                        {alumnos.map(al => <option key={al.id} value={al.id}>{al.nombre}</option>)}
                                     </select>
                                </div>
                                <div>
                                     <label className="block text-sm font-medium text-gray-400 mb-1">Tipo</label>
                                     <select 
                                        className="w-full bg-gray-800 border-gray-700 rounded-xl px-4 py-3 outline-none"
                                        onChange={(e) => setFormData({...formData, tipo: e.target.value})}
                                     >
                                        <option value="conducta">Conducta</option>
                                        <option value="retardo">Retardo</option>
                                        <option value="tarea">Incumplimiento Tarea</option>
                                        <option value="otro">Otro</option>
                                     </select>
                                </div>
                                <div>
                                     <label className="block text-sm font-medium text-gray-400 mb-1">Gravedad</label>
                                     <select 
                                        className="w-full bg-gray-800 border-gray-700 rounded-xl px-4 py-3 outline-none text-white"
                                        onChange={(e) => setFormData({...formData, gravedad: e.target.value})}
                                     >
                                        <option value="leve">Leve</option>
                                        <option value="media">Media</option>
                                        <option value="grave">Grave</option>
                                     </select>
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-400 mb-1">Motivo (Texto libre)</label>
                                <textarea 
                                    required
                                    className="w-full bg-gray-800 border-gray-700 rounded-xl px-4 py-3 outline-none min-h-[100px]"
                                    placeholder="Describe brevemente lo ocurrido..."
                                    onChange={e => setFormData({...formData, motivo: e.target.value})}
                                />
                            </div>
                            <div className="flex gap-4 mt-8">
                                <button type="button" onClick={() => setShowModal(false)} className="flex-1 px-6 py-3 bg-gray-800 hover:bg-gray-700 text-white font-bold rounded-xl">
                                    Cancelar
                                </button>
                                <button 
                                    type="submit" 
                                    disabled={loading}
                                    className="flex-1 px-6 py-3 bg-red-600 hover:bg-red-500 text-white font-bold rounded-xl shadow-lg shadow-red-600/20"
                                >
                                    {loading ? 'Generando con IA...' : 'Guardar y Generar'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
            <ConfirmModal 
                isOpen={confirmDelete.isOpen}
                onClose={() => setConfirmDelete({ isOpen: false, id: null })}
                onConfirm={confirmDeleteIncidencia}
                loading={isDeleting}
                title="¿Eliminar Incidencia?"
                message="Se borrará el registro de la bitácora permanentemente."
            />
        </div>
    );
};

export default Incidencias;
