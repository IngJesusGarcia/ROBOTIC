import React, { useEffect, useState } from 'react';
import useSchoolStore from '../store';
import api from '../api';
import { Save, Calendar } from 'lucide-react';

const Asistencia = () => {
    const { groups, selectedGroup, setSelectedGroup, fetchGroups } = useSchoolStore();
    const [alumnos, setAlumnos] = useState([]);
    const [fecha, setFecha] = useState(new Date().toISOString().split('T')[0]);
    const [asistencias, setAsistencias] = useState({});
    const [saving, setSaving] = useState(false);

    useEffect(() => { if (groups.length === 0) fetchGroups(); }, []);

    useEffect(() => {
        if (selectedGroup) {
            fetchAlumnos();
            fetchAsistenciaExistente();
        }
    }, [selectedGroup, fecha]);

    const fetchAlumnos = async () => {
        const resp = await api.get(`/alumnos?grupo_id=${selectedGroup.id}`);
        setAlumnos(resp.data);
        // Default state: all present
        const defaultAsis = {};
        resp.data.forEach(al => defaultAsis[al.id] = 'presente');
        setAsistencias(prev => ({ ...defaultAsis, ...prev }));
    };

    const fetchAsistenciaExistente = async () => {
        const resp = await api.get(`/asistencias?grupo_id=${selectedGroup.id}&fecha=${fecha}`);
        const exist = {};
        resp.data.forEach(sis => exist[sis.alumno_id] = sis.estado);
        setAsistencias(prev => ({ ...prev, ...exist }));
    };

    const handleStatusChange = (alumnoId, estado) => {
        setAsistencias({ ...asistencias, [alumnoId]: estado });
    };

    const saveAsistencia = async () => {
        setSaving(true);
        const payload = {
            fecha,
            asistencias: Object.keys(asistencias).map(id => ({
                alumno_id: id,
                estado: asistencias[id]
            }))
        };
        await api.post('/asistencias/bulk', payload);
        setSaving(false);
        alert('Asistencia guardada correctamente');
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h2 className="text-3xl font-bold text-white">Asistencia</h2>
                    <p className="text-gray-400">Pase de lista masivo</p>
                </div>

                <div className="flex flex-wrap items-center gap-4 w-full md:w-auto">
                    <input 
                        type="date"
                        className="bg-gray-800 border-gray-700 rounded-xl px-4 py-3 outline-none text-white"
                        value={fecha}
                        onChange={e => setFecha(e.target.value)}
                    />
                    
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

                    <button 
                        onClick={saveAsistencia}
                        disabled={!selectedGroup || saving}
                        className={`flex items-center gap-2 px-6 py-3 font-bold rounded-xl transition-all shadow-lg 
                            ${selectedGroup ? 'bg-green-600 hover:bg-green-500 text-white shadow-green-600/20' : 'bg-gray-700 text-gray-500 cursor-not-allowed'}`}
                    >
                        <Save size={20} /> {saving ? 'Guardando...' : 'Guardar Todo'}
                    </button>
                </div>
            </div>

            {selectedGroup ? (
                <div className="glass overflow-hidden rounded-3xl p-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {alumnos.map((alumno) => (
                            <div key={alumno.id} className="bg-gray-800/40 p-5 rounded-2xl flex items-center justify-between border border-gray-800 shadow-lg">
                                <span className="font-medium text-white truncate max-w-[150px]">{alumno.nombre}</span>
                                <div className="flex gap-1">
                                    {[
                                        { val: 'presente', label: 'P', color: 'bg-green-600' },
                                        { val: 'ausente', label: 'A', color: 'bg-red-600' },
                                        { val: 'retardo', label: 'R', color: 'bg-yellow-600' },
                                        { val: 'justificado', label: 'J', color: 'bg-blue-600' }
                                    ].map(opt => (
                                        <button
                                            key={opt.val}
                                            onClick={() => handleStatusChange(alumno.id, opt.val)}
                                            className={`w-8 h-8 rounded-lg text-xs font-bold transition-all
                                                ${asistencias[alumno.id] === opt.val 
                                                    ? `${opt.color} text-white shadow-lg` 
                                                    : 'bg-gray-700 text-gray-400 hover:bg-gray-600'}`}
                                            title={opt.val}
                                        >
                                            {opt.label}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            ) : (
                <div className="glass p-12 text-center rounded-2xl border-2 border-dashed border-gray-800">
                    <Calendar size={48} className="mx-auto text-gray-700 mb-4" />
                    <h3 className="text-xl font-bold text-gray-500">Selecciona un grupo para pasar asistencia</h3>
                </div>
            )}
        </div>
    );
};

export default Asistencia;
