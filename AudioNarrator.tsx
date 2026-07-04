import React, { useState, useEffect, useRef } from 'react';
import { 
  Volume2, Play, Pause, Square, Sparkles, Loader2, RefreshCw, 
  Download, HelpCircle, ArrowRight, UserCheck, Settings, Music, Check, Headphones
} from 'lucide-react';
import { Manuscript } from '../types';
import * as GeminiService from '../services/geminiService';

interface Props {
  manuscript: Manuscript;
  onUpdate: (m: Manuscript) => void;
  addToast: (type: 'success' | 'error' | 'info', msg: string) => void;
}

interface VoiceAnalysis {
  tone: string;
  recommendedVoice: string;
  recommendedSpeed: number;
  recommendedPitch: number;
  rationale: string;
  genre: string;
}

const AudioNarrator: React.FC<Props> = ({ manuscript, onUpdate, addToast }) => {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<VoiceAnalysis | null>(null);
  
  // Audio playback states
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [currentSentenceIdx, setCurrentSentenceIdx] = useState<number>(-1);
  const [sentences, setSentences] = useState<string[]>([]);
  
  // Custom Controls (automatically filled by analysis but manually editable)
  const [selectedVoiceName, setSelectedVoiceName] = useState<string>('');
  const [speed, setSpeed] = useState<number>(1.0);
  const [pitch, setPitch] = useState<number>(1.0);
  const [selectedLang, setSelectedLang] = useState<string>('es-ES');

  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const currentSentenceIdxRef = useRef<number>(-1);

  // Load available speech voices in the browser
  const [availableVoices, setAvailableVoices] = useState<SpeechSynthesisVoice[]>([]);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      const loadVoices = () => {
        const voices = window.speechSynthesis.getVoices();
        setAvailableVoices(voices);
      };
      loadVoices();
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }
  }, []);

  // Sync index ref
  useEffect(() => {
    currentSentenceIdxRef.current = currentSentenceIdx;
  }, [currentSentenceIdx]);

  // Clean up on unmount
  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const handleAnalyzeText = async () => {
    if (!manuscript.content || manuscript.content.trim().length < 20) {
      addToast('error', 'El borrador está vacío o es demasiado corto para ser analizado por nuestro narrador.');
      return;
    }

    setIsAnalyzing(true);
    addToast('info', 'Analizando métricas líricas, ritmo de respiración y timbre recomendado...');

    try {
      const ai = (GeminiService as any).getAI(); // Safe access
      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: `Actúa como un Productor de Audiolibros y Director de Doblaje profesional de máximo nivel.
        Analiza el siguiente fragmento de obra y determina las características acústicas óptimas para narrar este texto en voz alta.
        
        Devuelve estrictamente un objeto JSON con los siguientes campos:
        - tone: El tono emocional preponderante (ej: "Lírico y Nostálgico", "Intrigante y Sombrío", "Mágico y Animado")
        - recommendedVoice: Una descripción lírica de la voz idónea (ej: "Voz Femenina, de tesitura cálida y cadencia maternal", "Voz Masculina, profunda, grave y de ritmo teatral")
        - recommendedSpeed: Velocidad de lectura sugerida para audiolibros (un número flotante decimal entre 0.80 y 1.25)
        - recommendedPitch: Tono de voz sugerido (un número flotante decimal entre 0.85 y 1.15)
        - rationale: Justificación poética y artística de tu elección (máximo 3 frases)
        - genre: Género literario detectado (ej: "Fantasía Infantil", "Ensayo Filosófico", "Suspense / Thriller")

        Texto a analizar:
        "${manuscript.content.substring(0, 2000)}"`,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: 'OBJECT',
            properties: {
              tone: { type: 'STRING' },
              recommendedVoice: { type: 'STRING' },
              recommendedSpeed: { type: 'NUMBER' },
              recommendedPitch: { type: 'NUMBER' },
              rationale: { type: 'STRING' },
              genre: { type: 'STRING' }
            },
            required: ['tone', 'recommendedVoice', 'recommendedSpeed', 'recommendedPitch', 'rationale', 'genre']
          }
        }
      });

      const data: VoiceAnalysis = JSON.parse(response.text || '{}');
      setAnalysis(data);
      
      // Auto apply settings
      setSpeed(data.recommendedSpeed);
      setPitch(data.recommendedPitch);
      
      // Attempt to choose matching browser voice
      const voices = window.speechSynthesis.getVoices();
      const isSpanishText = manuscript.content.includes(' y ') || manuscript.content.includes(' la ');
      const defaultLang = isSpanishText ? 'es-ES' : 'en-US';
      setSelectedLang(defaultLang);

      addToast('success', '¡Análisis lírico del Narrador completado!');
    } catch (err) {
      console.error(err);
      addToast('error', 'El especialista no pudo culminar el análisis acústico.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleStartPlayback = () => {
    if (!window.speechSynthesis) {
      alert("Tu navegador no soporta Speech Synthesis.");
      return;
    }

    if (isPaused) {
      window.speechSynthesis.resume();
      setIsPlaying(true);
      setIsPaused(false);
      return;
    }

    window.speechSynthesis.cancel();

    // Clean and split text into sentences
    const cleanText = manuscript.content.replace(/[*#`_-]/g, ' ');
    const splitSentences = cleanText.match(/[^.!?\n]+[.!?\n]*/g) || [cleanText];
    const filteredSentences = splitSentences.map(s => s.trim()).filter(Boolean);
    
    setSentences(filteredSentences);
    setCurrentSentenceIdx(0);
    setIsPlaying(true);
    setIsPaused(false);

    speakNextSentence(filteredSentences, 0);
  };

  const speakNextSentence = (list: string[], index: number) => {
    if (index >= list.length) {
      setIsPlaying(false);
      setIsPaused(false);
      setCurrentSentenceIdx(-1);
      return;
    }

    setCurrentSentenceIdx(index);
    const sentenceText = list[index];
    const utterance = new SpeechSynthesisUtterance(sentenceText);
    
    // Apply voice settings
    const voices = window.speechSynthesis.getVoices();
    let voice = voices.find(v => v.name === selectedVoiceName);
    if (!voice) {
      // Fallback by language
      voice = voices.find(v => v.lang.startsWith(selectedLang)) || 
              voices.find(v => v.lang.startsWith('es'));
    }

    if (voice) {
      utterance.voice = voice;
      utterance.lang = voice.lang;
    } else {
      utterance.lang = selectedLang;
    }

    utterance.rate = speed;
    utterance.pitch = pitch;

    utterance.onend = () => {
      const nextIdx = currentSentenceIdxRef.current + 1;
      speakNextSentence(list, nextIdx);
    };

    utterance.onerror = (e) => {
      if (!window.speechSynthesis.paused) {
        setIsPlaying(false);
        setIsPaused(false);
        setCurrentSentenceIdx(-1);
      }
    };

    utteranceRef.current = utterance;
    window.speechSynthesis.speak(utterance);
  };

  const handlePausePlayback = () => {
    if (window.speechSynthesis && isPlaying) {
      window.speechSynthesis.pause();
      setIsPlaying(false);
      setIsPaused(true);
    }
  };

  const handleStopPlayback = () => {
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
      setIsPlaying(false);
      setIsPaused(false);
      setCurrentSentenceIdx(-1);
    }
  };

  const handleDownloadCueSheet = () => {
    // Generate a beautiful PDF/HTML layout containing the Audio Script, Voice specs, and speed, ready for KDP or Audacity recording
    const specDoc = `Estudio Acústico de Narración: ${manuscript.title}
==================================================
Género Detectado: ${analysis?.genre || 'Narrativa'}
Tono Emocional: ${analysis?.tone || 'Por definir'}
Voz Recomendada: ${analysis?.recommendedVoice || 'Voz Estándar'}
Velocidad Óptima (Rate): ${speed}
Tono Óptimo (Pitch): ${pitch}

Razonamiento Editorial:
"${analysis?.rationale || 'Lectura rítmica regular.'}"

Guía de Diálogos / Marcadores de Tiempo:
--------------------------------------------------
${sentences.map((s, idx) => `[Marcador ${idx + 1}] "${s}"`).join('\n\n')}
`;

    const blob = new Blob([specDoc], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `guia_narracion_${manuscript.title.toLowerCase().replace(/[^a-z0-9]/g, '_')}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    addToast('success', '¡Guía de locución descargada para producción!');
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-[#f8f6f2] overflow-hidden">
      
      {/* Header */}
      <div className="p-8 border-b border-gray-200 bg-white flex justify-between items-center shrink-0 shadow-sm z-10">
        <div>
          <h2 className="text-3xl font-brand font-black text-brand-900 mb-1 flex items-center gap-3">
            <Volume2 className="text-indigo-600 animate-pulse" size={28} /> Narrador y Doblaje Profesional
          </h2>
          <p className="text-gray-500 text-sm flex items-center gap-2 uppercase tracking-widest font-bold">
            <Music size={14} className="text-accent-500" /> Especialista acústico autónomo de audiolibros
          </p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Panel: AI Acustic Analysis */}
          <div className="lg:col-span-5 space-y-6">
            
            <div className="bg-white p-6 rounded-3xl border border-gray-200/60 shadow-xl relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-1 bg-brand-900"></div>
              
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xs font-black uppercase tracking-widest text-gray-400">
                  Estudio Acústico y Dirección de Voz
                </h3>
                <Sparkles size={16} className="text-indigo-600" />
              </div>

              {!analysis ? (
                <div className="py-6 text-center">
                  <p className="text-xs text-gray-400 font-serif leading-relaxed mb-6">
                    El agente especialista leerá tu texto completo, estudiará el ritmo dramático y seleccionará la velocidad, tono y tipo de voz perfectas para cautivar a tus oyentes.
                  </p>
                  <button
                    onClick={handleAnalyzeText}
                    disabled={isAnalyzing}
                    className="w-full py-3.5 bg-brand-900 hover:bg-black text-white rounded-2xl font-brand font-bold uppercase tracking-widest text-[11px] flex justify-center items-center gap-2 transition-all shadow-md"
                  >
                    {isAnalyzing ? (
                      <>
                        <Loader2 className="animate-spin" size={14} />
                        <span>Analizando prosa...</span>
                      </>
                    ) : (
                      <>
                        <Volume2 size={14} />
                        <span>Analizar Obra y Elegir Voz</span>
                      </>
                    )}
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="p-4 bg-indigo-50/50 rounded-2xl border border-indigo-100/50">
                    <span className="text-[9px] uppercase tracking-wider text-indigo-600 font-black">Género & Tono Detectado</span>
                    <h4 className="font-brand font-black text-brand-900 text-sm mt-0.5">{analysis.genre} • {analysis.tone}</h4>
                  </div>

                  <div>
                    <span className="text-[10px] font-black uppercase tracking-wider text-gray-400">Voz Recomendada</span>
                    <p className="text-xs text-gray-700 font-serif leading-relaxed mt-1 flex items-center gap-1.5 font-bold">
                      <UserCheck size={14} className="text-emerald-600" /> {analysis.recommendedVoice}
                    </p>
                  </div>

                  <div>
                    <span className="text-[10px] font-black uppercase tracking-wider text-gray-400">Análisis y Justificación</span>
                    <p className="text-xs text-gray-500 font-serif leading-relaxed mt-1 italic">
                      "{analysis.rationale}"
                    </p>
                  </div>

                  <div className="pt-4 border-t border-gray-100">
                    <button
                      onClick={handleAnalyzeText}
                      disabled={isAnalyzing}
                      className="w-full py-2 bg-gray-50 hover:bg-gray-100 rounded-xl text-[10px] font-bold text-gray-500 uppercase tracking-wider transition-colors flex justify-center items-center gap-2"
                    >
                      <RefreshCw size={12} />
                      <span>Re-analizar Texto</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Manual Controls */}
            <div className="bg-white p-6 rounded-3xl border border-gray-200/60 shadow-xl relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-1 bg-accent-500"></div>
              
              <h3 className="text-xs font-black uppercase tracking-widest text-gray-400 mb-4 flex items-center gap-1.5">
                <Settings size={13} /> Panel de Ajuste Fino
              </h3>

              <div className="space-y-4">
                {/* Language Selection */}
                <div>
                  <label className="block text-[10px] font-black text-gray-400 uppercase tracking-wide mb-1">Idioma de Voz</label>
                  <select
                    value={selectedLang}
                    onChange={(e) => setSelectedLang(e.target.value)}
                    className="w-full p-2.5 bg-gray-50 rounded-xl text-xs font-bold border-none"
                  >
                    <option value="es-ES">Español (Castellano)</option>
                    <option value="ca-ES">Catalán (Català)</option>
                    <option value="en-US">Inglés (US)</option>
                    <option value="fr-FR">Francés (FR)</option>
                  </select>
                </div>

                {/* Available Browser Voices */}
                <div>
                  <label className="block text-[10px] font-black text-gray-400 uppercase tracking-wide mb-1">Timbre de Voz del Sistema</label>
                  <select
                    value={selectedVoiceName}
                    onChange={(e) => setSelectedVoiceName(e.target.value)}
                    className="w-full p-2.5 bg-gray-50 rounded-xl text-xs border-none"
                  >
                    <option value="">-- Voz por defecto del Idioma --</option>
                    {availableVoices
                      .filter(v => v.lang.startsWith(selectedLang.split('-')[0]))
                      .map((v, i) => (
                        <option key={i} value={v.name}>{v.name} ({v.lang})</option>
                      ))
                    }
                  </select>
                </div>

                {/* Speed Slider */}
                <div>
                  <div className="flex justify-between text-xs font-bold mb-1">
                    <span className="text-gray-500 uppercase tracking-wider text-[10px]">Velocidad de Lectura</span>
                    <span className="font-mono text-indigo-600">{speed}x</span>
                  </div>
                  <input
                    type="range"
                    min="0.6"
                    max="1.6"
                    step="0.05"
                    value={speed}
                    onChange={(e) => setSpeed(parseFloat(e.target.value))}
                    className="w-full accent-brand-900 h-1"
                  />
                </div>

                {/* Pitch Slider */}
                <div>
                  <div className="flex justify-between text-xs font-bold mb-1">
                    <span className="text-gray-500 uppercase tracking-wider text-[10px]">Tono de Voz (Pitch)</span>
                    <span className="font-mono text-indigo-600">{pitch}</span>
                  </div>
                  <input
                    type="range"
                    min="0.5"
                    max="1.5"
                    step="0.05"
                    value={pitch}
                    onChange={(e) => setPitch(parseFloat(e.target.value))}
                    className="w-full accent-brand-900 h-1"
                  />
                </div>
              </div>
            </div>

          </div>

          {/* Right Panel: Interactive Teleprompter & Highlighted playback */}
          <div className="lg:col-span-7 space-y-6">
            
            <div className="bg-white p-8 rounded-3xl border border-gray-200/60 shadow-xl flex flex-col justify-between min-h-[400px]">
              <div>
                <div className="flex justify-between items-center pb-4 border-b border-gray-100 mb-6">
                  <div className="flex items-center gap-2">
                    <Headphones className="text-indigo-600" size={18} />
                    <span className="text-xs font-black uppercase tracking-widest text-brand-900">Estudio de Locución</span>
                  </div>
                  
                  {/* Player controls */}
                  <div className="flex items-center gap-2">
                    {isPlaying ? (
                      <button
                        onClick={handlePausePlayback}
                        className="p-2.5 bg-amber-50 text-amber-700 hover:bg-amber-100 rounded-full transition-colors"
                        title="Pausar Lectura"
                      >
                        <Pause size={14} fill="currentColor" />
                      </button>
                    ) : (
                      <button
                        onClick={handleStartPlayback}
                        className="p-2.5 bg-emerald-500 text-white hover:bg-emerald-600 rounded-full transition-colors shadow-md"
                        title="Iniciar Lectura de Audiolibro"
                      >
                        <Play size={14} fill="currentColor" className="translate-x-0.5" />
                      </button>
                    )}

                    {(isPlaying || isPaused) && (
                      <button
                        onClick={handleStopPlayback}
                        className="p-2.5 bg-red-50 text-red-600 hover:bg-red-100 rounded-full transition-colors"
                        title="Detener Lectura"
                      >
                        <Square size={14} fill="currentColor" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Teleprompter Screen */}
                <div className="bg-[#fcfbf9] border border-gray-150 p-6 rounded-2xl max-h-[300px] overflow-y-auto custom-scrollbar font-serif text-sm text-gray-700 leading-relaxed space-y-3">
                  {sentences.length === 0 ? (
                    <p className="text-gray-400 italic text-center py-12">
                      Haz clic en "Iniciar Lectura" para descomponer el texto en marcadores acústicos y comenzar la locución guiada por teleprompter.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {sentences.map((sent, idx) => (
                        <span 
                          key={idx}
                          className={`inline mx-1 px-1 rounded transition-all duration-300 ${
                            idx === currentSentenceIdx 
                              ? 'bg-amber-200 text-brand-950 font-semibold shadow-sm text-base' 
                              : idx < currentSentenceIdx ? 'text-gray-400' : 'text-gray-700'
                          }`}
                        >
                          {sent}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Cue Sheet Download */}
              <div className="pt-6 border-t border-gray-100 flex flex-col md:flex-row md:items-center justify-between gap-4 mt-6">
                <div className="text-left">
                  <span className="text-[10px] font-black uppercase text-gray-400 block">Descarga de Guía de Locución</span>
                  <p className="text-[10px] text-gray-400 font-serif leading-tight">Obtén la pauta con códigos de velocidad, tono e indicaciones para estudios de sonido.</p>
                </div>
                <button
                  onClick={handleDownloadCueSheet}
                  className="px-4 py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 self-start md:self-auto shrink-0"
                >
                  <Download size={14} />
                  <span>Descargar Pauta de Audio</span>
                </button>
              </div>

            </div>

          </div>

        </div>
      </div>

    </div>
  );
};

export default AudioNarrator;
