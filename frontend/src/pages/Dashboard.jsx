import React, { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Users, GraduationCap, Calendar, AlertCircle } from 'lucide-react';
import api from '../api';

const Dashboard = () => {
    const [kpis, setKpis] = useState(null);

    useEffect(() => {
        api.get('/dashboard').then(res => setKpis(res.data.kpis));
    }, []);

    if (!kpis) return <div className="text-blue-400">Cargando dashboard...</div>;

    const cards = [
        { title: 'Total Alumnos', value: kpis.total_alumnos, icon: <Users className="text-blue-400" />, sub: 'Alumnos activos' },
        { title: 'Promedio General', value: kpis.promedio_general, icon: <GraduationCap className="text-green-400" />, sub: 'Rendimiento real' },
        { title: 'Asistencia', value: `${kpis.porcentaje_asistencia}%`, icon: <Calendar className="text-purple-400" />, sub: 'Promedio histórico' },
        { title: 'Incidencias', value: kpis.total_incidencias, icon: <AlertCircle className="text-red-400" />, sub: `${kpis.incidencias_graves} graves` },
    ];

    const chartData = [
        { name: 'Promedio', value: kpis.promedio_general },
        { name: 'Asistencia', value: kpis.porcentaje_asistencia },
    ];

    return (
        <div className="space-y-8 animate-in fade-in duration-700">
            <header>
                <h2 className="text-3xl font-bold text-white">Panel de Control</h2>
                <p className="text-gray-400">Resumen académico en tiempo real</p>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {cards.map((card, i) => (
                    <div key={i} className="glass p-6 rounded-2xl card-hover transition-all duration-300">
                        <div className="flex justify-between items-start mb-4">
                            <div className="p-3 bg-gray-800/50 rounded-xl">
                                {card.icon}
                            </div>
                        </div>
                        <div>
                            <h3 className="text-gray-400 text-sm font-medium">{card.title}</h3>
                            <p className="text-3xl font-bold text-white mt-1">{card.value}</p>
                            <p className="text-xs text-gray-500 mt-2">{card.sub}</p>
                        </div>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-8">
                <div className="glass p-8 rounded-2xl h-[400px] w-full min-h-[400px]">
                    <h3 className="text-xl font-bold mb-6">Comparativa de KPIs</h3>
                    <div className="h-[250px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={chartData}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#2d3748" vertical={false} />
                            <XAxis dataKey="name" stroke="#718096" />
                            <YAxis stroke="#718096" domain={[0, 100]} />
                            <Tooltip 
                                contentStyle={{ backgroundColor: '#0f1218', border: '1px solid #2d3748', borderRadius: '12px' }}
                                cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                            />
                            <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                                {chartData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={index === 0 ? '#3b82f6' : '#22c55e'} />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                    </div>
                </div>

                <div className="glass p-8 rounded-2xl flex flex-col justify-center items-center text-center">
                    <div className="w-20 h-20 bg-blue-500/10 rounded-full flex items-center justify-center mb-6">
                        <GraduationCap size={40} className="text-blue-400" />
                    </div>
                    <h3 className="text-2xl font-bold mb-2">Generar Boletas</h3>
                    <p className="text-gray-400 mb-6 max-w-sm">
                        Calcula promedios automáticamente y genera explicaciones con IA para todos tus alumnos.
                    </p>
                    <button className="px-8 py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl transition-all shadow-lg shadow-blue-600/20">
                        Ir a Reportes
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
