import React, { useState, useEffect } from 'react';
import useSchoolStore from '../store';
import api from '../api';
import { FileText, Users, User, Calendar, Download, AlertTriangle, BookOpen } from 'lucide-react';

const Reportes = () => {
    const { groups, fetchGroups } = useSchoolStore();
    const [alumnos, setAlumnos] = useState([]);
    const [periodos, setPeriodos] = useState([]);
    
    const [reportType, setReportType] = useState('boleta');
    const [scope, setScope] = useState('grupal');
    
    const [selectedGroupId, setSelectedGroupId] = useState('');
    const [selectedAlumnoId, setSelectedAlumnoId] = useState('');
    const [selectedPeriodoId, setSelectedPeriodoId] = useState('');
    
    const [dateRange, setDateRange] = useState({
        inicio: new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().split('T')[0],
        fin: new Date().toISOString().split('T')[0]
    });

    useEffect(() => { fetchGroups(); }, []);

    useEffect(() => {
        if (selectedGroupId) {
            fetchAlumnos(selectedGroupId);
            fetchPeriodos(selectedGroupId);
        } else {
            setAlumnos([]);
            setPeriodos([]);
        }
    }, [selectedGroupId]);

    const fetchAlumnos = async (groupId) => {
        const resp = await api.get(`/alumnos?grupo_id=${groupId}`);
        setAlumnos(resp.data);
    };

    const fetchPeriodos = async (groupId) => {
        const resp = await api.get(`/periodos?grupo_id=${groupId}`);
        setPeriodos(resp.data);
    };

    const handleDownload = () => {
        if (!selectedGroupId) return alert('Selecciona un grupo');
        
        let url = '';
        const baseUrl = 'http://localhost:8000/api/v1/reportes';

        if (reportType === 'boleta') {
            if (!selectedPeriodoId) return alert('Selecciona un periodo');
            if (scope === 'individual') {
                if (!selectedAlumnoId) return alert('Selecciona un alumno');
                url = `${baseUrl}/boleta/${selectedAlumnoId}/${selectedPeriodoId}`;
            } else {
                url = `${baseUrl}/boleta-grupo/${selectedGroupId}/${selectedPeriodoId}`;
            }
        } else if (reportType === 'asistencia') {
            const query = `?fecha_inicio=${dateRange.inicio}&fecha_fin=${dateRange.fin}`;
            if (scope === 'individual') {
                if (!selectedAlumnoId) return alert('Selecciona un alumno');
                url = `${baseUrl}/asistencia/alumno/${selectedAlumnoId}${query}`;
            } else {
                url = `${baseUrl}/asistencia/grupo/${selectedGroupId}${query}`;
            }
        } else if (reportType === 'incidencias') {
            if (scope === 'individual') {
                if (!selectedAlumnoId) return alert('Selecciona un alumno');
                url = `${baseUrl}/incidencias/alumno/${selectedAlumnoId}`;
            } else {
                url = `${baseUrl}/incidencias/grupo/${selectedGroupId}`;
            }
        }

        if (url) {
            window.open(url, '_blank');
        }
    };

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            <header>
                <h2 className="text-3xl font-bold text-white">Centro de Reportes</h2>
                <p className="text-gray-400">Generación de documentos oficiales y seguimiento académico</p>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Panel de Configuración */}
                <div className="lg:col-span-1 space-y-6">
                    <div className="glass p-6 rounded-3xl border border-gray-800 shadow-xl">
                        <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
                            <FileText className="text-blue-500" /> Configuración del Reporte
                        </h3>

                        <div className="space-y-4">
                            <div>
                                <label className="text-xs font-bold text-gray-500 uppercase tracking-widest block mb-2">Tipo de Reporte</label>
                                <div className="grid grid-cols-1 gap-2">
                                    {[
                                        { id: 'boleta', label: 'Boletas de Calificación', icon: BookOpen, color: 'text-purple-400' },
                                        { id: 'asistencia', label: 'Reporte de Asistencia', icon: Calendar, color: 'text-green-400' },
                                        { id: 'incidencias', label: 'Bitácora de Incidencias', icon: AlertTriangle, color: 'text-red-400' }
                                    ].map(t => (
                                        <button
                                            key={t.id}
                                            onClick={() => setReportType(t.id)}
                                            className={`flex items-center gap-3 p-4 rounded-2xl border transition-all text-left
                                                ${reportType === t.id ? 'bg-blue-600/20 border-blue-500/50 text-white shadow-lg shadow-blue-500/10' : 'bg-gray-900/50 border-gray-800 text-gray-400 hover:bg-gray-800'}`}
                                        >
                                            <t.icon size={20} className={t.color} />
                                            <span className="font-bold">{t.label}</span>
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div>
                                <label className="text-xs font-bold text-gray-500 uppercase tracking-widest block mb-2">Alcance</label>
                                <div className="flex gap-2">
                                    <button
                                        onClick={() => setScope('grupal')}
                                        className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl border font-bold transition-all
                                            ${scope === 'grupal' ? 'bg-blue-600 border-blue-500 text-white' : 'bg-gray-900/50 border-gray-800 text-gray-500 hover:bg-gray-800'}`}
                                    >
                                        <Users size={18} /> Grupal
                                    </button>
                                    <button
                                        onClick={() => setScope('individual')}
                                        className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl border font-bold transition-all
                                            ${scope === 'individual' ? 'bg-blue-600 border-blue-500 text-white' : 'bg-gray-900/50 border-gray-800 text-gray-500 hover:bg-gray-800'}`}
                                    >
                                        <User size={18} /> Individual
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Panel de Filtros Dinámicos */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="glass p-8 rounded-3xl border border-gray-800 shadow-xl min-h-[400px] flex flex-col">
                        <h3 className="text-xl font-bold text-white mb-8">Filtros de Datos</h3>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 flex-grow">
                            <div className="space-y-6">
                                <div>
                                    <label className="text-sm font-bold text-gray-400 block mb-2">Grupo</label>
                                    <select 
                                        className="w-full bg-gray-900 border border-gray-700 rounded-xl px-4 py-3 text-white outline-none focus:border-blue-500 transition-all"
                                        value={selectedGroupId}
                                        onChange={e => setSelectedGroupId(e.target.value)}
                                    >
                                        <option value="">Seleccionar Grupo</option>
                                        {groups.map(g => <option key={g.id} value={g.id}>{g.nombre} - {g.materia}</option>)}
                                    </select>
                                </div>

                                {scope === 'individual' && (
                                    <div className="animate-in slide-in-from-left duration-300">
                                        <label className="text-sm font-bold text-gray-400 block mb-2">Alumno</label>
                                        <select 
                                            className="w-full bg-gray-900 border border-gray-700 rounded-xl px-4 py-3 text-white outline-none focus:border-blue-500 transition-all"
                                            value={selectedAlumnoId}
                                            onChange={e => setSelectedAlumnoId(e.target.value)}
                                        >
                                            <option value="">Seleccionar Alumno</option>
                                            {alumnos.map(al => <option key={al.id} value={al.id}>{al.nombre}</option>)}
                                        </select>
                                    </div>
                                )}
                            </div>

                            <div className="space-y-6">
                                {reportType === 'boleta' && (
                                    <div className="animate-in slide-in-from-right duration-300">
                                        <label className="text-sm font-bold text-gray-400 block mb-2">Periodo Académico</label>
                                        <select 
                                            className="w-full bg-gray-900 border border-gray-700 rounded-xl px-4 py-3 text-white outline-none focus:border-blue-500 transition-all"
                                            value={selectedPeriodoId}
                                            onChange={e => setSelectedPeriodoId(e.target.value)}
                                        >
                                            <option value="">Seleccionar Periodo</option>
                                            {periodos.map(p => <option key={p.id} value={p.id}>{p.nombre}</option>)}
                                        </select>
                                    </div>
                                )}

                                {reportType === 'asistencia' && (
                                    <div className="space-y-4 animate-in slide-in-from-right duration-300">
                                        <div>
                                            <label className="text-sm font-bold text-gray-400 block mb-2">Fecha Inicio</label>
                                            <input 
                                                type="date"
                                                className="w-full bg-gray-900 border border-gray-700 rounded-xl px-4 py-3 text-white outline-none focus:border-blue-500 transition-all"
                                                value={dateRange.inicio}
                                                onChange={e => setDateRange({...dateRange, inicio: e.target.value})}
                                            />
                                        </div>
                                        <div>
                                            <label className="text-sm font-bold text-gray-400 block mb-2">Fecha Fin</label>
                                            <input 
                                                type="date"
                                                className="w-full bg-gray-900 border border-gray-700 rounded-xl px-4 py-3 text-white outline-none focus:border-blue-500 transition-all"
                                                value={dateRange.fin}
                                                onChange={e => setDateRange({...dateRange, fin: e.target.value})}
                                            />
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="mt-12 pt-8 border-t border-gray-800 flex justify-between items-center">
                            <div className="text-sm text-gray-500">
                                <p>El documento se generará en formato PDF y se abrirá en una nueva pestaña.</p>
                            </div>
                            <button 
                                onClick={handleDownload}
                                className="flex items-center gap-3 px-8 py-4 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-2xl transition-all shadow-xl shadow-blue-600/20 active:scale-95"
                            >
                                <Download size={20} /> Generar y Descargar PDF
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Reportes;
