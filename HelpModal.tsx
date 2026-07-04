import React from 'react';
import { X, PenTool, Sparkles, BookOpen, FileText } from 'lucide-react';

interface HelpModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const HelpModal: React.FC<HelpModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm transition-opacity">
      <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full overflow-hidden transform transition-all scale-100 opacity-100">
        
        {/* Header */}
        <div className="bg-indigo-600 p-6 text-white flex justify-between items-start">
          <div>
            <h2 className="text-2xl font-bold font-serif-text mb-1">Taller de Edición y Maquetación</h2>
            <p className="text-indigo-100 text-sm">Tu asistente editorial potenciado por Gemini 2.5 Flash</p>
          </div>
          <button 
            onClick={onClose} 
            className="text-indigo-200 hover:text-white transition-colors bg-indigo-700/50 p-1 rounded-full hover:bg-indigo-700"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="p-8 grid grid-cols-1 md:grid-cols-3 gap-8">
          
          <div className="flex flex-col items-center text-center space-y-3 group">
            <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mb-2 group-hover:scale-110 transition-transform duration-300">
              <BookOpen size={28} />
            </div>
            <h3 className="font-bold text-gray-800">1. Gestiona</h3>
            <p className="text-sm text-gray-600 leading-relaxed">
              Organiza tus manuscritos en la barra lateral. Tus cambios se guardan automáticamente en tu navegador.
            </p>
          </div>

          <div className="flex flex-col items-center text-center space-y-3 group">
            <div className="w-16 h-16 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mb-2 group-hover:scale-110 transition-transform duration-300">
              <PenTool size={28} />
            </div>
            <h3 className="font-bold text-gray-800">2. Escribe</h3>
            <p className="text-sm text-gray-600 leading-relaxed">
              Redacta en un entorno limpio y profesional. Soporta importación de archivos de texto y exportación rápida.
            </p>
          </div>

          <div className="flex flex-col items-center text-center space-y-3 group">
            <div className="w-16 h-16 bg-purple-50 text-purple-600 rounded-full flex items-center justify-center mb-2 group-hover:scale-110 transition-transform duration-300">
              <Sparkles size={28} />
            </div>
            <h3 className="font-bold text-gray-800">3. Analiza</h3>
            <p className="text-sm text-gray-600 leading-relaxed">
              Haz clic en <strong>"Analizar con IA"</strong>. Gemini leerá tu obra y te dará consejos sobre trama, maquetación y mercado.
            </p>
          </div>

        </div>

        {/* Footer */}
        <div className="p-6 bg-gray-50 border-t border-gray-100 flex justify-between items-center">
          <div className="text-xs text-gray-400">
            v1.0 • Powered by Google Gemini
          </div>
          <button 
            onClick={onClose} 
            className="px-8 py-3 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-all shadow-lg hover:shadow-indigo-200 font-medium transform hover:-translate-y-0.5"
          >
            Comenzar a Escribir
          </button>
        </div>
      </div>
    </div>
  );
};

export default HelpModal;