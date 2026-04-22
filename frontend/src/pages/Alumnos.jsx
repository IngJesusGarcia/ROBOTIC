import React, { useEffect, useState, useRef } from 'react';
import useSchoolStore from '../store';
import api from '../api';
import { Plus, Trash2, UserPlus, Phone, Users, FileText, Upload, Edit2 } from 'lucide-react';
import Papa from 'papaparse';
import ConfirmModal from '../components/ConfirmModal';

const Alumnos = () => {
    const { groups, selectedGroup, setSelectedGroup, fetchGroups } = useSchoolStore();
    const [alumnos, setAlumnos] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [editingAlumno, setEditingAlumno] = useState(null);
    const [formData, setFormData] = useState({ nombre: '', nombre_padre: '', telefono_padre: '' });
    const [confirmDelete, setConfirmDelete] = useState({ isOpen: false, id: null });
    const [isDeleting, setIsDeleting] = useState(false);
    const fileInputRef = useRef();

    useEffect(() => { 
        if (groups.length === 0) fetchGroups(); 
    }, []);

    useEffect(() => {
        if (selectedGroup) fetchAlumnos();
    }, [selectedGroup]);

    const handleCSVLoad = (e) => {
        const file = e.target.files[0];
        if (!file) return;

        Papa.parse(file, {
            complete: async (results) => {
                console.log("CSV Data:", results.data);
                
                const alumnosToUpload = results.data
                    .filter(row => {
                        const values = Array.isArray(row) ? row : Object.values(row);
                        return values.some(v => v && v.toString().trim() !== "");
                    })
                    .map(row => {
                        let values = Array.isArray(row) ? row : Object.values(row);
                        
                        // If it's a single column, split by space (e.g. "AGUIRRE HERNÀNDEZ ÁNGEL")
                        if (values.length === 1) {
                            const fullStr = values[0].toString().trim();
                            // Attempt to split by space multiple times
                            const parts = fullStr.split(/\s+/);
                            if (parts.length >= 3) {
                                // Format: ApellidoP ApellidoM Nombre...
                                const apP = parts[0];
                                const apM = parts[1];
                                const nom = parts.slice(2).join(' ');
                                return { nombre: `${nom} ${apP} ${apM}`.trim() };
                            }
                            return { nombre: fullStr }; // Fallback if fewer than 3 words
                        }

                        // User format if multi-column: Apellido P, Apellido M, Nombre
                        const apP = (values[0] || '').toString().trim();
                        const apM = (values[1] || '').toString().trim();
                        const nom = (values[2] || '').toString().trim();
                        
                        // If columns 0 and 1 are empty but 2 is not, just use 2
                        if (!apP && !apM && nom) return { nombre: nom };
                        
                        return { nombre: `${nom} ${apP} ${apM}`.trim() };
                    })
                    .filter(a => a.nombre !== "");

                if (alumnosToUpload.length > 0) {
                    try {
                        const resp = await api.post('/alumnos/bulk', {
                            grupo_id: selectedGroup.id,
                            alumnos: alumnosToUpload
                        });
                        
                        const count = resp.data.alumnos ? resp.data.alumnos.length : alumnosToUpload.length;
                        alert(`¡Éxito! Se registraron ${count} alumnos.`);
                        
                        // Wait a tiny bit to ensure DB consistency before refetching
                        setTimeout(() => {
                            fetchAlumnos();
                        }, 500);
                        
                        if (fileInputRef.current) fileInputRef.current.value = '';
                    } catch (err) {
                        console.error(err);
                        alert('Error al subir CSV: ' + (err.response?.data?.message || 'Error de conexión'));
                    }
                } else {
                    alert('No se encontraron registros válidos en el CSV. Formato: Apellido P, Apellido M, Nombre');
                }
            },
            header: false,
            skipEmptyLines: true,
            encoding: "ISO-8859-1"
        });
    };

    const fetchAlumnos = async () => {
        const resp = await api.get(`/alumnos?grupo_id=${selectedGroup.id}`);
        setAlumnos(resp.data);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingAlumno) {
                await api.put(`/alumnos/${editingAlumno.id}`, { ...formData, grupo_id: selectedGroup.id });
                alert('Alumno actualizado correctamente');
            } else {
                await api.post('/alumnos', { ...formData, grupo_id: selectedGroup.id });
            }
            setShowModal(false);
            setEditingAlumno(null);
            fetchAlumnos();
            setFormData({ nombre: '', nombre_padre: '', telefono_padre: '' });
        } catch (err) {
            alert('Error al guardar los datos del alumno');
        }
    };

    const handleEdit = (alumno) => {
        setEditingAlumno(alumno);
        setFormData({
            nombre: alumno.nombre,
            nombre_padre: alumno.nombre_padre || '',
            telefono_padre: alumno.telefono_padre || ''
        });
        setShowModal(true);
    };

    const handleCloseModal = () => {
        setShowModal(false);
        setEditingAlumno(null);
        setFormData({ nombre: '', nombre_padre: '', telefono_padre: '' });
    };

    const handleDeleteClick = (id) => {
        setConfirmDelete({ isOpen: true, id });
    };

    const confirmDeleteAlumno = async () => {
        setIsDeleting(true);
        try {
            await api.delete(`/alumnos/${confirmDelete.id}`);
            fetchAlumnos();
            setConfirmDelete({ isOpen: false, id: null });
        } catch (err) {
            alert('Error al eliminar alumno');
        } finally {
            setIsDeleting(false);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h2 className="text-3xl font-bold text-white">Alumnos</h2>
                    <p className="text-gray-400">Padrón de estudiantes y contacto con padres</p>
                </div>
                
                <div className="flex items-center gap-4 w-full md:w-auto">
                    <select 
                        className="bg-gray-800 border-gray-700 rounded-xl px-4 py-3 outline-none min-w-[200px]"
                        value={selectedGroup?.id || ''}
                        onChange={(e) => setSelectedGroup(groups.find(g => g.id === parseInt(e.target.value)))}
                    >
                        <option value="">Selecciona un grupo</option>
                        {groups.map(g => (
                            <option key={g.id} value={g.id}>{g.nombre} - {g.materia}</option>
                        ))}
                    </select>

                    <input 
                        type="file" 
                        ref={fileInputRef} 
                        className="hidden" 
                        accept=".csv" 
                        onChange={handleCSVLoad} 
                    />

                    <button 
                        disabled={!selectedGroup}
                        onClick={() => fileInputRef.current.click()}
                        className={`flex items-center gap-2 px-6 py-3 font-bold rounded-xl transition-all shadow-lg 
                            ${selectedGroup ? 'bg-green-600 hover:bg-green-500 text-white shadow-green-600/20' : 'bg-gray-700 text-gray-500 cursor-not-allowed'}`}
                    >
                        <Upload size={20} /> Cargar CSV
                    </button>

                    <button 
                        disabled={!selectedGroup}
                        onClick={() => setShowModal(true)}
                        className={`flex items-center gap-2 px-6 py-3 font-bold rounded-xl transition-all shadow-lg 
                            ${selectedGroup ? 'bg-blue-600 hover:bg-blue-500 text-white shadow-blue-600/20' : 'bg-gray-700 text-gray-500 cursor-not-allowed'}`}
                    >
                        <UserPlus size={20} /> Nuevo Alumno
                    </button>
                </div>
            </div>

            {selectedGroup ? (
                <div className="glass overflow-hidden rounded-2xl">
                    <table className="w-full text-left">
                        <thead className="bg-gray-800/50">
                            <tr>
                                <th className="px-6 py-4 text-sm font-semibold text-gray-400">Nombre del Alumno</th>
                                <th className="px-6 py-4 text-sm font-semibold text-gray-400">Padre / Tutor</th>
                                <th className="px-6 py-4 text-sm font-semibold text-gray-400">Teléfono</th>
                                <th className="px-6 py-4 text-sm font-semibold text-gray-400 text-right">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-800">
                            {alumnos.length > 0 ? alumnos.map((alumno) => (
                                <tr key={alumno.id} className="hover:bg-gray-800/30 transition-colors">
                                    <td className="px-6 py-4 font-medium text-white">{alumno.nombre}</td>
                                    <td className="px-6 py-4 text-gray-300">{alumno.nombre_padre || '-'}</td>
                                    <td className="px-6 py-4">
                                        {alumno.telefono_padre ? (
                                            <div className="flex items-center gap-2 text-blue-400">
                                                <Phone size={14} /> {alumno.telefono_padre}
                                            </div>
                                        ) : '-'}
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <div className="flex justify-end gap-3">
                                            <button onClick={() => handleEdit(alumno)} className="text-gray-500 hover:text-blue-400 transition-colors">
                                                <Edit2 size={18} />
                                            </button>
                                            <button onClick={() => handleDeleteClick(alumno.id)} className="text-gray-500 hover:text-red-400 transition-colors">
                                                <Trash2 size={18} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            )) : (
                                <tr>
                                    <td colSpan="4" className="px-6 py-12 text-center text-gray-500">
                                        No hay alumnos registrados en este grupo
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            ) : (
                <div className="glass p-12 text-center rounded-2xl border-2 border-dashed border-gray-800">
                    <Users size={48} className="mx-auto text-gray-700 mb-4" />
                    <h3 className="text-xl font-bold text-gray-500">Selecciona un grupo para ver sus alumnos</h3>
                </div>
            )}

            {showModal && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
                    <div className="glass w-full max-w-md p-8 rounded-3xl">
                        <h3 className="text-2xl font-bold mb-6">{editingAlumno ? 'Editar Detalles del Alumno' : 'Nuevo Estudiante'}</h3>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-400 mb-1">Nombre Completo</label>
                                <input 
                                    type="text" required 
                                    className="w-full bg-gray-800 border-gray-700 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 outline-none"
                                    value={formData.nombre}
                                    onChange={e => setFormData({...formData, nombre: e.target.value})}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-400 mb-1">Nombre del Padre / Tutor</label>
                                <input 
                                    type="text"
                                    className="w-full bg-gray-800 border-gray-700 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 outline-none"
                                    value={formData.nombre_padre}
                                    onChange={e => setFormData({...formData, nombre_padre: e.target.value})}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-400 mb-1">Teléfono (WhatsApp)</label>
                                <input 
                                    type="text"
                                    className="w-full bg-gray-800 border-gray-700 rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-500 outline-none"
                                    placeholder="52..."
                                    value={formData.telefono_padre}
                                    onChange={e => setFormData({...formData, telefono_padre: e.target.value})}
                                />
                            </div>
                            <div className="flex gap-4 mt-8">
                                <button type="button" onClick={handleCloseModal} className="flex-1 px-6 py-3 bg-gray-800 hover:bg-gray-700 text-white font-bold rounded-xl">
                                    Cancelar
                                </button>
                                <button type="submit" className="flex-1 px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl">
                                    {editingAlumno ? 'Actualizar' : 'Registrar'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
            <ConfirmModal 
                isOpen={confirmDelete.isOpen}
                onClose={() => setConfirmDelete({ isOpen: false, id: null })}
                onConfirm={confirmDeleteAlumno}
                loading={isDeleting}
                title="¿Eliminar Alumno?"
                message="Se eliminarán también sus calificaciones y registros asociados."
            />
        </div>
    );
};

export default Alumnos;
