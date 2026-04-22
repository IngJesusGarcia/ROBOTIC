import React from 'react';
import { LayoutDashboard, Users, UserCheck, Calculator, AlertTriangle, MessageSquare, ClipboardList, Settings, Group, FileText } from 'lucide-react';
import { NavLink } from 'react-router-dom';

const Layout = ({ children }) => {
    const menuItems = [
        { name: 'Dashboard', path: '/', icon: <LayoutDashboard size={20} /> },
        { name: 'Grupos', path: '/grupos', icon: <Group size={20} /> },
        { name: 'Alumnos', path: '/alumnos', icon: <Users size={20} /> },
        { name: 'Periodos', path: '/periodos', icon: <ClipboardList size={20} /> },
        { name: 'Asistencia', path: '/asistencia', icon: <UserCheck size={20} /> },
        { name: 'Config. Evaluación', path: '/evaluacion-setup', icon: <Settings size={20} /> },
        { name: 'Calificaciones', path: '/calificaciones', icon: <Calculator size={20} /> },
        { name: 'Equipos', path: '/equipos', icon: <ClipboardList size={20} /> },
        { name: 'Incidencias', path: '/incidencias', icon: <AlertTriangle size={20} /> },
        { name: 'Asistente NEM', path: '/asistente', icon: <MessageSquare size={20} /> },
        { name: 'Planeación', path: '/planeacion', icon: <ClipboardList size={20} /> },
        { name: 'Reportes', path: '/reportes', icon: <FileText size={20} /> },
    ];

    return (
        <div className="flex h-screen bg-[#0a0c10] text-gray-100 font-sans">
            {/* Sidebar */}
            <aside className="w-64 bg-[#0f1218] border-r border-gray-800 flex flex-col shadow-2xl">
                <div className="p-6">
                    <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-green-400 bg-clip-text text-transparent">
                        Robotics Admin
                    </h1>
                </div>
                
                <nav className="flex-1 px-4 space-y-1">
                    {menuItems.map((item) => (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            className={({ isActive }) => `
                                flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-300
                                ${isActive 
                                    ? 'bg-blue-600/10 text-blue-400 border-r-2 border-blue-400' 
                                    : 'text-gray-400 hover:bg-gray-800 hover:text-gray-200'}
                            `}
                        >
                            {item.icon}
                            <span className="font-medium">{item.name}</span>
                        </NavLink>
                    ))}
                </nav>

                <div className="p-4 border-t border-gray-800 text-xs text-gray-500 text-center">
                    Local Docente System v1.0
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 overflow-y-auto bg-gradient-to-br from-[#0a0c10] to-[#12161f]">
                <div className="p-8 max-w-7xl mx-auto">
                    {children}
                </div>
            </main>
        </div>
    );
};

export default Layout;
