import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Sparkles } from 'lucide-react';
import api from '../api';

const AsistenteIA = () => {
    const [messages, setMessages] = useState([
        { role: 'assistant', text: '¡Hola! Soy tu asistente pedagógico NEM. ¿En qué puedo ayudarte hoy con tu planeación o estrategias de Robótica?' }
    ]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const scrollRef = useRef();

    useEffect(() => {
        scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const sendMessage = async () => {
        if (!input.trim() || loading) return;

        const userMsg = { role: 'user', text: input };
        setMessages(prev => [...prev, userMsg]);
        setInput('');
        setLoading(true);

        try {
            const resp = await api.post('/asistente/chat', {
                mensaje: input,
                historial: messages.slice(-6) // Send last 6 messages as context
            });
            setMessages(prev => [...prev, { role: 'assistant', text: resp.data.respuesta }]);
        } catch (err) {
            setMessages(prev => [...prev, { role: 'assistant', text: 'Lo siento, hubo un error al conectar con Gemini.' }]);
        }
        setLoading(false);
    };

    return (
        <div className="h-[calc(100vh-160px)] flex flex-col glass rounded-3xl overflow-hidden animate-in zoom-in duration-500">
            <header className="p-6 bg-gray-800/50 border-b border-gray-800 flex items-center gap-4">
                <div className="p-3 bg-blue-600/20 rounded-2xl">
                    <Bot className="text-blue-400" size={24} />
                </div>
                <div>
                    <h2 className="text-xl font-bold text-white">Asistente Pedagógico NEM</h2>
                    <p className="text-xs text-gray-500">Impulsado por Google Gemini</p>
                </div>
            </header>

            <div className="flex-1 overflow-y-auto p-6 space-y-6">
                {messages.map((msg, i) => (
                    <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-in slide-in-from-bottom-2 duration-300`}>
                        <div className={`flex gap-4 max-w-[80%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 
                                ${msg.role === 'user' ? 'bg-blue-600' : 'bg-gray-800 border border-gray-700'}`}>
                                {msg.role === 'user' ? <User size={20} /> : <Bot size={20} className="text-blue-400" />}
                            </div>
                            <div className={`p-5 rounded-2xl text-sm leading-relaxed 
                                ${msg.role === 'user' ? 'bg-blue-600 text-white' : 'bg-gray-800/40 text-gray-200 border border-gray-800'}`}>
                                {msg.text}
                            </div>
                        </div>
                    </div>
                ))}
                {loading && (
                    <div className="flex justify-start animate-pulse">
                        <div className="bg-gray-800/40 p-4 rounded-2xl">
                            <Sparkles className="text-blue-400 animate-spin" size={20} />
                        </div>
                    </div>
                )}
                <div ref={scrollRef} />
            </div>

            <footer className="p-6 bg-gray-800/30 border-t border-gray-800">
                <div className="relative">
                    <input 
                        type="text"
                        placeholder="Pregunta sobre actividades, rúbricas o la NEM..."
                        className="w-full bg-gray-800 border-2 border-gray-700 rounded-2xl px-6 py-4 pr-16 focus:border-blue-500 outline-none transition-all"
                        value={input}
                        onChange={e => setInput(e.target.value)}
                        onKeyPress={e => e.key === 'Enter' && sendMessage()}
                    />
                    <button 
                        onClick={sendMessage}
                        className="absolute right-3 top-3 p-3 bg-blue-600 hover:bg-blue-500 rounded-xl transition-all shadow-lg"
                    >
                        <Send size={20} />
                    </button>
                </div>
            </footer>
        </div>
    );
};

export default AsistenteIA;
