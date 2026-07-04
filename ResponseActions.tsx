import React, { useState, useEffect, useRef } from 'react';
import { Copy, Check, Share2, Download, Play, Pause, Square, Volume2 } from 'lucide-react';

interface Props {
  text: string;
  title: string;
  className?: string;
  lang?: string;
}

const ResponseActions: React.FC<Props> = ({ text, title, className = "", lang = "es" }) => {
  const [copied, setCopied] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const sentencesRef = useRef<string[]>([]);
  const currentIdxRef = useRef<number>(0);

  // Clean up speech synthesis on unmount
  useEffect(() => {
    return () => {
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Error copying text:', err);
    }
  };

  const handleShare = async () => {
    const textPreview = `*LITERA IA - ${title}*\n\n${text.substring(0, 400)}${text.length > 400 ? '...' : ''}`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Litera - ${title}`,
          text: text,
        });
      } catch (err) {
        if (err instanceof Error && err.name !== 'AbortError') {
          // Fallback to whatsapp
          window.open(`https://wa.me/?text=${encodeURIComponent(textPreview)}`, '_blank');
        }
      }
    } else {
      window.open(`https://wa.me/?text=${encodeURIComponent(textPreview)}`, '_blank');
    }
  };

  const handleDownload = () => {
    const cleanText = `${title}\n${'='.repeat(title.length)}\n\n${text}`;
    const blob = new Blob([cleanText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${title.toLowerCase().replace(/[^a-z0-9]/g, '_')}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePlay = () => {
    if (!window.speechSynthesis) {
      alert("Tu navegador no soporta la lectura de voz en audio (Text-to-Speech).");
      return;
    }

    if (isPaused) {
      window.speechSynthesis.resume();
      setIsPlaying(true);
      setIsPaused(false);
      return;
    }

    // Cancel anything playing
    window.speechSynthesis.cancel();

    // Clean text for speech
    const cleanSpeechText = text.replace(/[*#`_-]/g, ' ');

    // Split into sentences
    const sentences = cleanSpeechText.match(/[^.!?\n]+[.!?\n]*/g) || [cleanSpeechText];
    sentencesRef.current = sentences.map(s => s.trim()).filter(Boolean);
    currentIdxRef.current = 0;

    const speakChunk = () => {
      if (currentIdxRef.current >= sentencesRef.current.length) {
        setIsPlaying(false);
        setIsPaused(false);
        return;
      }

      const chunkText = sentencesRef.current[currentIdxRef.current];
      const utterance = new SpeechSynthesisUtterance(chunkText);
      
      const voices = window.speechSynthesis.getVoices();
      const targetVoice = voices.find(v => v.lang.toLowerCase().startsWith(lang.toLowerCase().split('-')[0])) || 
                          voices.find(v => v.lang.startsWith('es'));
      if (targetVoice) {
        utterance.voice = targetVoice;
        utterance.lang = targetVoice.lang;
      } else {
        utterance.lang = lang;
      }

      utterance.onend = () => {
        currentIdxRef.current++;
        speakChunk();
      };

      utterance.onerror = () => {
        if (!window.speechSynthesis.paused) {
          setIsPlaying(false);
          setIsPaused(false);
        }
      };

      utteranceRef.current = utterance;
      window.speechSynthesis.speak(utterance);
    };

    speakChunk();
    setIsPlaying(true);
    setIsPaused(false);
  };

  const handlePause = () => {
    if (window.speechSynthesis && isPlaying) {
      window.speechSynthesis.pause();
      setIsPlaying(false);
      setIsPaused(true);
    }
  };

  const handleStop = () => {
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
      setIsPlaying(false);
      setIsPaused(false);
      currentIdxRef.current = 0;
    }
  };

  return (
    <div className={`flex flex-wrap items-center justify-between gap-4 p-3 bg-gray-50 border border-gray-100 rounded-xl mt-4 ${className}`}>
      {/* Basic Utility Controls */}
      <div className="flex items-center gap-2">
        <button
          onClick={handleCopy}
          className="flex items-center gap-1 px-3 py-1.5 bg-white border border-gray-200 text-xs font-bold text-gray-600 rounded-lg hover:text-brand-900 hover:border-brand-900 transition-all shadow-sm"
          title="Copiar texto al portapapeles"
        >
          {copied ? <Check size={14} className="text-emerald-500 animate-bounce" /> : <Copy size={14} />}
          {copied ? 'Copiado' : 'Copiar'}
        </button>

        <button
          onClick={handleShare}
          className="flex items-center gap-1 px-3 py-1.5 bg-white border border-gray-200 text-xs font-bold text-gray-600 rounded-lg hover:text-emerald-600 hover:border-emerald-500/30 transition-all shadow-sm"
          title="Compartir"
        >
          <Share2 size={14} className="text-gray-500" />
          <span>Compartir</span>
        </button>

        <button
          onClick={handleDownload}
          className="flex items-center gap-1 px-3 py-1.5 bg-white border border-gray-200 text-xs font-bold text-gray-600 rounded-lg hover:text-indigo-600 hover:border-indigo-500/30 transition-all shadow-sm"
          title="Descargar como archivo editable"
        >
          <Download size={14} className="text-gray-500" />
          <span>Descargar</span>
        </button>
      </div>

      {/* Interactive TTS Audio Player Bar */}
      <div className="flex items-center gap-2 bg-white border border-gray-200/60 rounded-xl px-3 py-1 shadow-sm">
        <div className="flex items-center gap-1 mr-2 text-gray-400">
          <Volume2 size={13} className={`${isPlaying ? 'text-accent-500 animate-pulse' : ''}`} />
          <span className="text-[10px] font-black uppercase tracking-wider">Audio</span>
        </div>

        {isPlaying ? (
          <button
            onClick={handlePause}
            className="p-1 text-amber-600 hover:bg-amber-50 rounded transition-colors"
            title="Pausar lectura"
          >
            <Pause size={14} fill="currentColor" />
          </button>
        ) : (
          <button
            onClick={handlePlay}
            className="p-1 text-emerald-600 hover:bg-emerald-50 rounded transition-colors"
            title="Escuchar en audio"
          >
            <Play size={14} fill="currentColor" />
          </button>
        )}

        {(isPlaying || isPaused) && (
          <button
            onClick={handleStop}
            className="p-1 text-red-600 hover:bg-red-50 rounded transition-colors animate-in zoom-in-75 duration-300"
            title="Detener lectura"
          >
            <Square size={14} fill="currentColor" />
          </button>
        )}

        {/* Dynamic visual soundwave when playing */}
        {isPlaying && (
          <div className="flex items-end gap-0.5 h-3 px-1">
            <span className="w-0.5 bg-accent-500 animate-[pulse_0.6s_infinite_alternate] h-2"></span>
            <span className="w-0.5 bg-accent-500 animate-[pulse_0.4s_infinite_alternate] h-3"></span>
            <span className="w-0.5 bg-accent-500 animate-[pulse_0.5s_infinite_alternate] h-1.5"></span>
            <span className="w-0.5 bg-accent-500 animate-[pulse_0.7s_infinite_alternate] h-2.5"></span>
          </div>
        )}
      </div>
    </div>
  );
};

export default ResponseActions;
