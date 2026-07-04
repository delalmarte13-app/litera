import React, { useState } from 'react';
import { Key, ExternalLink, Check } from 'lucide-react';

interface Props {
  onSave: (key: string) => void;
}

const ApiKeyModal: React.FC<Props> = ({ onSave }) => {
  const [key, setKey] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (key.trim().length > 10) {
      onSave(key.trim());
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
        <div className="bg-brand-900 p-6 text-center">
            <div className="w-12 h-12 bg-accent-500 rounded-full flex items-center justify-center mx-auto mb-4 text-white">
                <Key size={24} />
            </div>
            <h2 className="text-2xl font-serif text-white mb-2">Bienvenido a LITERA</h2>
            <p className="text-gray-400 text-sm">Tu asistente editorial personal</p>
        </div>
        
        <div className="p-8">
            <p className="text-gray-600 mb-6 text-sm leading-relaxed">
                Para utilizar la inteligencia artificial de LITERA (análisis, chat, imágenes), necesitas tu propia <strong>Google Gemini API Key</strong>. Es gratuita para uso personal.
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Tu API Key</label>
                    <input 
                        type="password" 
                        value={key}
                        onChange={(e) => setKey(e.target.value)}
                        placeholder="Pegue su clave aquí (AIza...)"
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-accent-500 outline-none font-mono text-sm"
                        autoFocus
                    />
                </div>

                <button 
                    type="submit" 
                    disabled={key.length < 10}
                    className="w-full py-3 bg-brand-900 hover:bg-black text-white rounded-lg font-bold transition-all disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center gap-2"
                >
                    Entrar <Check size={18} />
                </button>
            </form>

            <div className="mt-6 pt-6 border-t border-gray-100 text-center">
                <a 
                    href="https://aistudio.google.com/app/apikey" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-accent-600 text-xs font-bold flex items-center justify-center gap-1 hover:underline"
                >
                    Conseguir mi API Key GRATIS <ExternalLink size={12} />
                </a>
            </div>
        </div>
      </div>
    </div>
  );
};

export default ApiKeyModal;
