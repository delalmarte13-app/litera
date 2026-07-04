
import React from 'react';
import { Message } from '../types';
import { User, Bot, Share2, Sparkles, Download, Copy, Check, Volume2 } from 'lucide-react';

interface Props {
  message: Message;
}

const MessageBubble: React.FC<Props> = ({ message }) => {
  const isUser = message.role === 'user';
  const [copied, setCopied] = React.useState(false);
  const [isPlaying, setIsPlaying] = React.useState(false);

  // Stop reading if unmounted
  React.useEffect(() => {
    return () => {
      if (window.speechSynthesis) window.speechSynthesis.cancel();
    };
  }, []);

  const copyToClipboard = () => {
    navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const shareOnWhatsapp = () => {
    const text = `LITERA IA: ${message.content.substring(0, 1000)}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
  };

  const downloadText = () => {
    const blob = new Blob([message.content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `litera_chat_${Date.now()}.txt`;
    link.click();
  };

  const toggleVoicePlay = () => {
    if (!window.speechSynthesis) {
      alert("Tu navegador no soporta Speech Synthesis.");
      return;
    }

    if (isPlaying) {
      window.speechSynthesis.cancel();
      setIsPlaying(false);
    } else {
      window.speechSynthesis.cancel();
      const cleanText = message.content.replace(/[*#`_-]/g, ' ');
      const utterance = new SpeechSynthesisUtterance(cleanText);
      
      const voices = window.speechSynthesis.getVoices();
      const spanishVoice = voices.find(v => v.lang.startsWith('es'));
      if (spanishVoice) utterance.voice = spanishVoice;

      utterance.onend = () => setIsPlaying(false);
      utterance.onerror = () => setIsPlaying(false);
      window.speechSynthesis.speak(utterance);
      setIsPlaying(true);
    }
  };

  if (message.type === 'analysis' && message.analysisData) {
    return (
      <div className="flex gap-4 mb-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div className="w-10 h-10 rounded-full bg-indigo-600 flex items-center justify-center text-white shrink-0 shadow-lg">
          <Sparkles size={18} />
        </div>
        <div className="bg-white border-2 border-indigo-100 rounded-2xl shadow-xl overflow-hidden w-full max-w-2xl transform hover:-translate-y-1 transition-transform">
          <div className="bg-indigo-50 px-5 py-3 border-b border-indigo-100 flex justify-between items-center">
            <span className="font-serif font-bold text-indigo-900">Informe Editorial Litera</span>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-indigo-400 uppercase tracking-tighter">Calidad:</span>
              <span className="bg-white text-indigo-700 text-sm font-black px-3 py-1 rounded-full border border-indigo-200">
                {message.analysisData.score}/100
              </span>
            </div>
          </div>
          <div className="p-6 space-y-5">
            <div>
              <h4 className="text-[10px] font-black text-indigo-300 uppercase tracking-[0.2em] mb-2 flex items-center gap-2">
                <div className="w-4 h-px bg-indigo-200"></div> Análisis Estilístico
              </h4>
              <p className="text-gray-700 text-sm leading-relaxed font-serif italic">"{message.analysisData.literaryCritique}"</p>
            </div>
            <div>
              <h4 className="text-[10px] font-black text-indigo-300 uppercase tracking-[0.2em] mb-2 flex items-center gap-2">
                <div className="w-4 h-px bg-indigo-200"></div> Mercado y Potencial
              </h4>
              <p className="text-gray-700 text-sm leading-relaxed">{message.analysisData.commercialPotential}</p>
            </div>
            <div className="flex gap-3 pt-2">
              <button onClick={shareOnWhatsapp} className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-emerald-600 hover:text-emerald-700 transition-colors">
                <Share2 size={12} /> Compartir por WhatsApp
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (message.type === 'image' && message.imageData) {
    return (
      <div className="flex gap-4 mb-8 animate-in zoom-in-95 duration-500">
        <div className="w-10 h-10 rounded-full bg-brand-900 flex items-center justify-center text-white shrink-0 shadow-lg">
          <Bot size={18} />
        </div>
        <div className="bg-white p-3 rounded-2xl shadow-2xl border-2 border-gray-100 max-w-lg overflow-hidden group">
          <div className="relative overflow-hidden rounded-xl bg-gray-50 border border-gray-200">
            <img 
              src={`data:image/png;base64,${message.imageData}`} 
              alt="Ilustración Litera" 
              className="w-full h-auto object-cover transform group-hover:scale-105 transition-transform duration-700"
            />
            <div className="absolute top-2 right-2 flex gap-2">
               <button 
                  onClick={() => {
                    const a = document.createElement('a');
                    a.href = `data:image/png;base64,${message.imageData}`;
                    a.download = 'litera_arte.png';
                    a.click();
                  }}
                  className="bg-white/90 p-2 rounded-lg text-gray-700 shadow-md hover:bg-white transition-colors"
                >
                  <Download size={14} />
               </button>
            </div>
          </div>
          <div className="mt-3 px-2 flex justify-between items-center">
            <div className="space-y-0.5">
              <span className="block text-[10px] font-black text-gray-400 uppercase tracking-widest">Estilo Litera</span>
              <span className="block text-xs text-gray-600 italic font-serif">Acuarela y rotulador profesional</span>
            </div>
            <button onClick={shareOnWhatsapp} className="text-emerald-600 p-2 hover:bg-emerald-50 rounded-full transition-colors">
              <Share2 size={16} />
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`flex gap-3 mb-4 ${isUser ? 'flex-row-reverse' : ''} group`}>
      <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 shadow-sm transition-transform group-hover:scale-110 ${
        isUser ? 'bg-brand-900 text-white' : 'bg-white border border-gray-200 text-gray-400'
      }`}>
        {isUser ? <User size={16} /> : <Bot size={16} />}
      </div>
      
      <div className={`relative max-w-[85%] p-4 rounded-2xl text-sm leading-relaxed shadow-sm transition-all ${
        isUser 
          ? 'bg-brand-900 text-white rounded-tr-none' 
          : 'bg-white text-gray-800 border border-gray-100 rounded-tl-none hover:shadow-md'
      }`}>
        <div className="whitespace-pre-wrap">{message.content}</div>
        
        {!isUser && (
          <div className="flex gap-4 mt-3 pt-3 border-t border-gray-50 opacity-0 group-hover:opacity-100 transition-opacity">
            <button onClick={copyToClipboard} className="flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-widest text-gray-400 hover:text-brand-900" title="Copiar texto">
              {copied ? <Check size={10} className="text-emerald-500" /> : <Copy size={10} />}
              {copied ? 'Copiado' : 'Copiar'}
            </button>
            <button onClick={shareOnWhatsapp} className="flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-widest text-gray-400 hover:text-emerald-600" title="Compartir">
              <Share2 size={10} /> WhatsApp
            </button>
            <button onClick={downloadText} className="flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-widest text-gray-400 hover:text-indigo-600" title="Descargar como borrador">
              <Download size={10} /> Descargar
            </button>
            <button onClick={toggleVoicePlay} className={`flex items-center gap-1.5 text-[9px] font-bold uppercase tracking-widest transition-colors ${isPlaying ? 'text-accent-500 animate-pulse' : 'text-gray-400 hover:text-amber-600'}`} title="Escuchar en audio">
              <Volume2 size={10} />
              <span>{isPlaying ? 'Detener' : 'Escuchar'}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default MessageBubble;
