import React from 'react';
import { AlertTriangle, X } from 'lucide-react';

const ConfirmModal = ({ isOpen, onClose, onConfirm, title, message, loading }) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-[100] animate-in fade-in duration-200">
            <div className="glass w-full max-w-md p-8 rounded-3xl border border-red-500/20 shadow-2xl shadow-red-500/10">
                <div className="flex justify-between items-start mb-6">
                    <div className="p-3 bg-red-500/20 rounded-2xl text-red-400">
                        <AlertTriangle size={24} />
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-gray-800 rounded-xl transition-all">
                        <X size={20} />
                    </button>
                </div>

                <h3 className="text-2xl font-bold text-white mb-2">{title || '¿Estás seguro?'}</h3>
                <p className="text-gray-400 mb-8">{message || 'Esta acción no se puede deshacer.'}</p>

                <div className="flex gap-4">
                    <button 
                        onClick={onClose} 
                        className="flex-1 px-6 py-3 bg-gray-800 hover:bg-gray-700 text-white font-bold rounded-xl transition-all"
                        disabled={loading}
                    >
                        Cancelar
                    </button>
                    <button 
                        onClick={onConfirm} 
                        className="flex-1 px-6 py-3 bg-red-600 hover:bg-red-500 text-white font-bold rounded-xl transition-all shadow-lg shadow-red-600/20"
                        disabled={loading}
                    >
                        {loading ? 'Eliminando...' : 'Eliminar'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ConfirmModal;
