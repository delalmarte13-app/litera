import React, { useRef, useState, useEffect } from 'react';
import { Save, Upload, Download, Sparkles, FileText, Clipboard, Share2, Mic, MicOff } from 'lucide-react';

interface EditorProps {
  title: string;
  content: string;
  onTitleChange: (title: string) => void;
  onContentChange: (content: string) => void;
  onSave: () => void;
  onAnalyze: () => void;
  onShare: () => void;
  onImport: (file: File) => void;
  isAnalyzing: boolean;
  toggleAnalysisPanel: () => void;
}

const Editor: React.FC<EditorProps> = ({
  title,
  content,
  onTitleChange,
  onContentChange,
  onSave,
  onAnalyze,
  onShare,
  onImport,
  isAnalyzing,
  toggleAnalysisPanel
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Audio Dictation States
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<any>(null);

  // Drag and Drop States
  const [isDragging, setIsDragging] = useState(false);

  // Initialize Speech Recognition
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const rec = new SpeechRecognition();
      rec.continuous = true;
      rec.interimResults = false;
      rec.lang = 'es-ES';

      rec.onresult = (event: any) => {
        const transcript = event.results[event.results.length - 1][0].transcript;
        if (transcript) {
          onContentChange(content ? content + ' ' + transcript : transcript);
        }
      };

      rec.onerror = (err: any) => {
        console.error('Speech recognition error: ', err);
        setIsListening(false);
      };

      rec.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = rec;
    }
  }, [content, onContentChange]);

  const handleToggleListening = () => {
    if (!recognitionRef.current) {
      alert("Tu navegador no soporta el dictado por voz (Speech Recognition). Prueba con Google Chrome.");
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      try {
        recognitionRef.current.start();
        setIsListening(true);
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      onImport(e.target.files[0]);
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleDownload = () => {
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${title.replace(/\s+/g, '_') || 'manuscrito'}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        const newContent = content ? content + '\n' + text : text;
        onContentChange(newContent);
      }
    } catch (err) {
      console.error('Failed to read clipboard contents: ', err);
      alert('No se pudo acceder al portapapeles. Por favor usa Ctrl+V.');
    }
  };

  // Drag & Drop Handlers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      onImport(e.dataTransfer.files[0]);
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full relative">
      {/* Toolbar */}
      <div className="h-16 border-b border-gray-200 flex items-center justify-between px-6 bg-white shrink-0 shadow-sm z-10">
        <div className="flex items-center gap-2 w-1/3">
            <div className="p-1.5 bg-indigo-50 text-indigo-600 rounded">
                <FileText size={20} />
            </div>
            <input
              type="text"
              value={title}
              onChange={(e) => onTitleChange(e.target.value)}
              placeholder="Título de la Obra"
              className="text-lg font-bold text-gray-800 placeholder-gray-400 border-none outline-none bg-transparent w-full focus:ring-0"
            />
        </div>
        
        <div className="flex items-center gap-2">
           <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept=".txt,.md,.html,.csv"
            className="hidden"
          />

          {/* Dictation Button */}
          <button
            onClick={handleToggleListening}
            className={`p-2 rounded-lg transition-colors flex items-center gap-2 text-sm font-bold ${
              isListening 
                ? 'bg-red-100 text-red-600 animate-pulse' 
                : 'text-gray-500 hover:bg-gray-100 hover:text-gray-800'
            }`}
            title="Dictar por voz (escribir con audio)"
          >
            {isListening ? <Mic size={18} className="text-red-600 animate-bounce" /> : <Mic size={18} />}
            <span className="hidden xl:inline">{isListening ? 'Escuchando...' : 'Dictar'}</span>
          </button>
          
          <button
            onClick={handlePaste}
            className="p-2 text-gray-500 hover:bg-gray-100 hover:text-gray-800 rounded-lg transition-colors flex items-center gap-2 text-sm"
            title="Pegar desde Portapapeles"
          >
            <Clipboard size={18} />
            <span className="hidden xl:inline">Pegar</span>
          </button>

          <button
            onClick={() => fileInputRef.current?.click()}
            className="p-2 text-gray-500 hover:bg-gray-100 hover:text-gray-800 rounded-lg transition-colors flex items-center gap-2 text-sm"
            title="Importar (txt, md)"
          >
            <Upload size={18} />
            <span className="hidden xl:inline">Importar</span>
          </button>

          <button
            onClick={handleDownload}
            className="p-2 text-gray-500 hover:bg-gray-100 hover:text-gray-800 rounded-lg transition-colors flex items-center gap-2 text-sm"
            title="Exportar .txt"
          >
            <Download size={18} />
             <span className="hidden xl:inline">Exportar</span>
          </button>

          <button
            onClick={onShare}
            className="p-2 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors flex items-center gap-2 text-sm"
            title="Compartir por WhatsApp"
          >
            <Share2 size={18} />
            <span className="hidden xl:inline">Compartir</span>
          </button>

          <div className="h-6 w-px bg-gray-200 mx-2"></div>

          <button
            onClick={onSave}
            className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors flex items-center gap-2"
            title="Guardar Cambios"
          >
            <Save size={18} />
            <span className="hidden lg:inline text-sm">Guardar</span>
          </button>

          <button
            onClick={() => {
              toggleAnalysisPanel();
              if (content.trim().length > 50) onAnalyze();
            }}
            disabled={isAnalyzing}
            className={`ml-3 py-2 px-4 rounded-lg flex items-center gap-2 text-sm font-medium transition-all ${
              isAnalyzing 
                ? 'bg-purple-100 text-purple-400 cursor-not-allowed'
                : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow hover:shadow-lg transform hover:-translate-y-0.5'
            }`}
          >
            <Sparkles size={16} />
            {isAnalyzing ? 'Analizando...' : 'Analizar con IA'}
          </button>
        </div>
      </div>

      {/* Editor Desk Area (Accepts Drag and Drop) */}
      <div 
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className="flex-1 overflow-y-auto bg-gray-200 p-4 md:p-8 flex justify-center custom-scrollbar relative"
      >
        {/* Drag and drop full overlay feedback */}
        {isDragging && (
          <div className="absolute inset-0 bg-brand-900/40 backdrop-blur-sm flex flex-col items-center justify-center text-white z-50 pointer-events-none transition-all">
            <Upload size={64} className="animate-bounce mb-4 text-accent-500" />
            <h2 className="text-3xl font-brand font-bold uppercase tracking-wider">Suelta para importar</h2>
            <p className="text-sm text-gray-200 mt-2 font-serif">Aceptamos archivos de texto de tipo .txt, .md o .html</p>
          </div>
        )}

        <div className="w-full max-w-[850px] min-h-[1100px] h-fit bg-white shadow-2xl transition-all border border-gray-300 relative group">
          <textarea
            value={content}
            onChange={(e) => onContentChange(e.target.value)}
            placeholder=""
            className="w-full h-full min-h-[1100px] p-12 md:p-16 resize-none outline-none font-serif text-lg leading-loose text-gray-800 bg-transparent z-10 relative focus:ring-0"
            spellCheck={false}
          />
          
          {/* Empty State Visual Cue */}
          {!content && (
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none opacity-40 select-none z-0">
              <FileText size={64} className="text-gray-300 mb-4" />
              <h3 className="text-3xl text-gray-400 font-serif font-bold mb-2">Lienzo en Blanco</h3>
              <p className="text-xs text-gray-400">Escribe, arrastra un archivo de texto o pulsa 'Dictar' para empezar</p>
            </div>
          )}
          
          <div className="absolute bottom-2 right-4 text-xs text-gray-400 pointer-events-none select-none bg-white/80 px-2 py-1 rounded z-20">
            {content.split(/\s+/).filter(w => w.length > 0).length} palabras
          </div>
        </div>
      </div>
    </div>
  );
};

export default Editor;
