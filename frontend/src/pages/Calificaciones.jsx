import React, { useEffect, useState } from 'react';
import useSchoolStore from '../store';
import api from '../api';
import { Save, Calculator, AlertCircle } from 'lucide-react';

const Calificaciones = () => {
    const { groups, selectedGroup, setSelectedGroup, fetchGroups } = useSchoolStore();
    const [periodos, setPeriodos] = useState([]);
    const [selectedPeriod, setSelectedPeriod] = useState(null);
    const [selectedEva, setSelectedEva] = useState(null);
    const [criterios, setCriterios] = useState([]);
    const [selectedCriterio, setSelectedCriterio] = useState(null);
    const [alumnos, setAlumnos] = useState([]);
    const [grades, setGrades] = useState({});
    const [saving, setSaving] = useState(false);

    useEffect(() => { if (groups.length === 0) fetchGroups(); }, []);

    useEffect(() => {
        if (selectedGroup) fetchPeriodos();
    }, [selectedGroup]);

    useEffect(() => {
        if (selectedPeriod) {
            // Reset lower selections
            setSelectedEva(null);
            setSelectedCriterio(null);
            fetchCriterios(null);
        }
    }, [selectedPeriod]);

    const fetchPeriodos = async () => {
        const resp = await api.get(`/periodos?grupo_id=${selectedGroup.id}`);
        setPeriodos(resp.data);
    };

    const fetchCriterios = async (evaId) => {
        let url = `/formas-evaluar?periodo_id=${selectedPeriod.id}`;
        if (evaId) url += `&evaluacion_periodo_id=${evaId}`;
        const resp = await api.get(url);
        setCriterios(resp.data);
    };

    const handleEvaChange = (id) => {
        const eva = selectedPeriod.evaluaciones_periodo.find(e => e.id === parseInt(id));
        setSelectedEva(eva);
        setSelectedCriterio(null);
        fetchCriterios(eva.id);
    };

    const handleCriterioSelect = async (criterio) => {
        setSelectedCriterio(criterio);
        const respAlumnos = await api.get(`/alumnos?grupo_id=${selectedGroup.id}`);
        setAlumnos(respAlumnos.data);
        
        const respGrades = await api.get(`/calificaciones?periodo_id=${selectedPeriod.id}&forma_evaluar_id=${criterio.id}&evaluacion_periodo_id=${selectedEva?.id || ''}`);
        const existGrades = {};
        respGrades.data.forEach(g => existGrades[g.alumno_id] = g.valor);
        setGrades(existGrades);
    };

    const saveGrades = async () => {
        setSaving(true);
        const payload = {
            forma_evaluar_id: selectedCriterio.id,
            periodo_id: selectedPeriod.id,
            evaluacion_periodo_id: selectedEva?.id || null,
            calificaciones: Object.keys(grades).map(id => ({
                alumno_id: id,
                valor: grades[id]
            }))
        };
        await api.post('/calificaciones/bulk', payload);
        setSaving(false);
        alert('Calificaciones guardadas');
    };

    return (
        <div className="space-y-6">
            <header>
                <h2 className="text-3xl font-bold text-white">Registro de Calificaciones</h2>
                <p className="text-gray-400">Captura masiva por criterio</p>
            </header>

            <div className="glass p-6 rounded-2xl flex flex-wrap gap-4 items-center">
                <select 
                    className="bg-gray-800 border-gray-700 rounded-xl px-4 py-3 outline-none min-w-[150px]"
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
                        onChange={(e) => handleEvaChange(e.target.value)}
                    >
                        <option value="">Parcial</option>
                        {selectedPeriod.evaluaciones_periodo.map(ev => <option key={ev.id} value={ev.id}>{ev.nombre}</option>)}
                    </select>
                )}
            </div>

            {selectedPeriod && criterios.length > 0 && (
                <div className="flex gap-2 p-1 overflow-x-auto">
                    {criterios.map(c => (
                        <button
                            key={c.id}
                            onClick={() => handleCriterioSelect(c)}
                            className={`px-6 py-3 rounded-xl font-bold transition-all whitespace-nowrap
                                ${selectedCriterio?.id === c.id ? 'bg-blue-600 text-white shadow-lg' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'}`}
                        >
                            {c.nombre} ({c.porcentaje}%)
                        </button>
                    ))}
                </div>
            )}

            {selectedCriterio && (
                <div className="glass rounded-3xl overflow-hidden animate-in slide-in-from-bottom-4 duration-500">
                    <div className="p-6 bg-gray-800/30 flex justify-between items-center border-b border-gray-800">
                        <div className="flex items-center gap-3">
                            <Calculator className="text-blue-400" />
                            <div>
                                <h4 className="font-bold text-white uppercase text-sm tracking-wider">{selectedCriterio.nombre}</h4>
                                <p className="text-xs text-gray-500">Valor máximo: 10.0</p>
                            </div>
                        </div>
                        <button 
                            onClick={saveGrades}
                            disabled={saving}
                            className="bg-green-600 hover:bg-green-500 text-white px-8 py-2 rounded-xl font-bold flex items-center gap-2 shadow-lg shadow-green-600/20 transition-all"
                        >
                            <Save size={18} /> {saving ? 'Guardando...' : 'Guardar Notas'}
                        </button>
                    </div>

                    <div className="p-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {alumnos.map(al => (
                            <div key={al.id} className="flex items-center justify-between p-4 bg-gray-900/50 rounded-2xl border border-gray-800 transition-all hover:bg-gray-900">
                                <span className="text-gray-300 font-medium truncate pr-4">{al.nombre}</span>
                                <input 
                                    type="number" step="0.1" min="0" max="10"
                                    className="w-20 bg-gray-800 border-gray-700 rounded-lg px-3 py-2 text-center text-blue-400 font-bold focus:ring-2 focus:ring-blue-500 outline-none"
                                    value={grades[al.id] || ''}
                                    placeholder="0-10"
                                    onChange={e => setGrades({ ...grades, [al.id]: e.target.value })}
                                />
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {selectedPeriod && criterios.length === 0 && (
                <div className="glass p-12 text-center rounded-2xl bg-yellow-500/5 border border-yellow-500/10">
                    <AlertCircle size={48} className="mx-auto text-yellow-500/40 mb-4" />
                    <h3 className="text-xl font-bold text-yellow-500/60">No se han configurado criterios de evaluación para este periodo</h3>
                    <p className="text-gray-500 mt-2">Ve a Config. Evaluación para definir los porcentajes.</p>
                </div>
            )}
        </div>
    );
};

export default Calificaciones;
