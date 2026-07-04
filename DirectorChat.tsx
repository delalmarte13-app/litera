import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Send, Mic, MicOff, Volume2, Copy, Scissors, Clipboard, 
  Sparkles, Award, User, RefreshCw, MessageSquare, AlertCircle, 
  Trash2, Play, Pause, Square
} from 'lucide-react';
import { Manuscript } from '../types';
import * as GeminiService from '../services/geminiService';

interface Props {
  manuscript: Manuscript;
  addToast: (type: 'success' | 'error' | 'info', msg: string) => void;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: number;
  isAudioPlaying?: boolean;
}

const DirectorChat: React.FC<Props> = ({ manuscript, addToast }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  
  // TTS audio tracking states
  const [activeSpeechId, setActiveSpeechId] = useState<string | null>(null);
  const [isPaused, setIsPaused] = useState(false);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  // Initialize Welcome Message & Speech Recognition
  useEffect(() => {
    const welcomeMsg: ChatMessage = {
      id: 'welcome',
      role: 'model',
      content: `¡Saludos, estimado autor! Soy tu Director Editorial.

Tengo a mi cargo a nuestro equipo de orfebres de la palabra: **Gabriel García Márquez**, **Julio Cortázar**, **Jorge Luis Borges** e **Isabel Allende**. Nuestro trabajo es pulir tu manuscrito ("${manuscript.title || 'Sin Título'}") y elevarlo al Olimpo de las letras.

Dime, ¿qué aspecto de la trama, las metáforas o la cadencia de tu cuento revisaremos hoy? Puedes dictarme por voz usando el micrófono o pegar fragmentos para que los analicemos juntos.`,
      timestamp: Date.now()
    };
    setMessages([welcomeMsg]);

    // Speech recognition setup
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const rec = new SpeechRecognition();
      rec.continuous = true;
      rec.interimResults = false;
      rec.lang = 'es-ES';

      rec.onresult = (event: any) => {
        const transcript = event.results[event.results.length - 1][0].transcript;
        if (transcript) {
          setInput(prev => prev ? prev + ' ' + transcript : transcript);
          addToast('info', 'Dictado recibido');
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

    // Clean up speech on unmount
    return () => {
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Auto-scroll to bottom of chat
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  // Voice Speech dictation handler
  const handleToggleListening = () => {
    if (!recognitionRef.current) {
      addToast('error', 'Tu navegador no soporta el dictado por voz. Te sugerimos Google Chrome.');
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      try {
        recognitionRef.current.start();
        setIsListening(true);
        addToast('info', 'Micrófono activo... Habla ahora');
      } catch (err) {
        console.error(err);
      }
    }
  };

  // Chat message submission
  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    // Stop listening if active
    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
    }

    const userMessage: ChatMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      content: input.trim(),
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, userMessage]);
    const currentInput = input;
    setInput('');
    setIsLoading(true);

    try {
      // Create simplified history for Gemini (only user and model roles)
      const chatHistory = messages
        .filter(m => m.id !== 'welcome') // Skip custom welcome
        .concat(userMessage)
        .map(m => ({
          role: m.role,
          content: m.content
        }));

      // Add a tiny hint about the manuscript to the prompt if they are talking about it
      const systemContextHistory = [
        { role: 'user' as const, content: `[Contexto del Manuscrito Actual de la App: Título: "${manuscript.title}", Contenido (primeros 2000 caracteres): "${manuscript.content.substring(0, 2000)}"]` },
        { role: 'model' as const, content: "Entendido, tengo presente el manuscrito en mi escritorio de director para contrastar cualquier duda o instrucción." },
        ...chatHistory
      ];

      const directorResponse = await GeminiService.sendMessageToDirector(systemContextHistory);

      const modelMessage: ChatMessage = {
        id: crypto.randomUUID(),
        role: 'model',
        content: directorResponse,
        timestamp: Date.now()
      };

      setMessages(prev => [...prev, modelMessage]);
    } catch (err) {
      console.error(err);
      addToast('error', 'Error de conexión con el director.');
      setMessages(prev => [...prev, {
        id: crypto.randomUUID(),
        role: 'model',
        content: 'Mis disculpas, estimado colega. El bullicio del departamento literario ha causado una interferencia en mi comunicación. ¿Podrías reiterar tu última idea?',
        timestamp: Date.now()
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  // Keyboard shortcut (Enter to send, Shift+Enter for new line)
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // Clipboard Actions
  const handleCopyInput = async () => {
    if (!input) return;
    try {
      await navigator.clipboard.writeText(input);
      addToast('success', 'Texto copiado al portapapeles');
    } catch (err) {
      console.error(err);
    }
  };

  const handleCutInput = async () => {
    if (!input) return;
    try {
      await navigator.clipboard.writeText(input);
      setInput('');
      addToast('success', 'Texto cortado');
    } catch (err) {
      console.error(err);
    }
  };

  const handlePasteInput = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        setInput(prev => prev ? prev + '\n' + text : text);
        addToast('success', 'Texto pegado');
      }
    } catch (err) {
      console.error(err);
      addToast('error', 'Por favor usa Ctrl+V o CMD+V para pegar directamente');
    }
  };

  // Text-To-Speech Playback Controls
  const handlePlayAudio = (msgId: string, text: string) => {
    if (!window.speechSynthesis) {
      addToast('error', 'Tu navegador no soporta Text-to-Speech.');
      return;
    }

    // If it's already active and we clicked play on the same message, resume it
    if (activeSpeechId === msgId && isPaused) {
      window.speechSynthesis.resume();
      setIsPaused(false);
      return;
    }

    // Cancel active playback
    window.speechSynthesis.cancel();

    // Clean text of markdown stars and headers for natural speech
    const speechText = text.replace(/[*#`_-]/g, ' ');

    const utterance = new SpeechSynthesisUtterance(speechText);
    
    // Choose high quality Spanish voice
    const voices = window.speechSynthesis.getVoices();
    const spanishVoice = voices.find(v => v.lang.startsWith('es')) || voices[0];
    if (spanishVoice) {
      utterance.voice = spanishVoice;
    }

    utterance.onend = () => {
      setActiveSpeechId(null);
      setIsPaused(false);
    };

    utterance.onerror = () => {
      setActiveSpeechId(null);
      setIsPaused(false);
    };

    utteranceRef.current = utterance;
    window.speechSynthesis.speak(utterance);
    setActiveSpeechId(msgId);
    setIsPaused(false);
  };

  const handlePauseAudio = () => {
    if (window.speechSynthesis && activeSpeechId) {
      window.speechSynthesis.pause();
      setIsPaused(true);
    }
  };

  const handleStopAudio = () => {
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
      setActiveSpeechId(null);
      setIsPaused(false);
    }
  };

  const handleClearHistory = () => {
    if (confirm('¿Vaciar esta conversación con el Director Editorial?')) {
      const welcomeMsg: ChatMessage = {
        id: 'welcome',
        role: 'model',
        content: `Hemos renovado la pizarra de discusión, estimado autor. Aquí tengo tu manuscrito listo. ¿Qué aspecto de "${manuscript.title || 'tu obra'}" abordaremos en esta sesión?`,
        timestamp: Date.now()
      };
      setMessages([welcomeMsg]);
      addToast('info', 'Historial de chat limpiado');
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-[#f8f6f2] relative overflow-hidden">
      
      {/* Header Panel */}
      <div className="px-8 py-5 border-b border-gray-200/60 bg-white flex justify-between items-center shrink-0 shadow-sm z-15">
        <div className="flex items-center gap-4">
          <div className="relative">
            <div className="w-12 h-12 bg-brand-900 rounded-2xl flex items-center justify-center text-white font-serif font-black text-2xl shadow-md border-2 border-accent-400">
              D
            </div>
            <span className="absolute -bottom-1 -right-1 w-3.5 h-3.5 bg-emerald-500 rounded-full border-2 border-white animate-pulse"></span>
          </div>
          <div>
            <h2 className="text-xl font-brand font-black text-brand-900 flex items-center gap-2">
              Despacho del Director Editorial
            </h2>
            <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest flex items-center gap-1">
              <Award size={12} className="text-accent-500" /> Director Senior • Orquestador de Escritores de Élite
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {messages.length > 1 && (
            <button
              onClick={handleClearHistory}
              className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
              title="Reiniciar conversación"
            >
              <Trash2 size={18} />
            </button>
          )}
          <div className="px-3 py-1.5 bg-brand-50 border border-brand-100 rounded-lg text-xs font-semibold text-brand-800 hidden md:block">
            Borrador Activo: <strong className="font-bold">{manuscript.title || 'Sin Título'}</strong>
          </div>
        </div>
      </div>

      {/* Main Chat Stream */}
      <div className="flex-1 overflow-y-auto px-8 py-6 space-y-6 custom-scrollbar">
        <div className="max-w-3xl mx-auto space-y-6">
          
          <AnimatePresence initial={false}>
            {messages.map((msg) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className={`flex gap-4 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {msg.role === 'model' && (
                  <div className="w-9 h-9 rounded-xl bg-brand-800 text-white flex items-center justify-center font-serif font-black text-sm shrink-0 shadow-sm">
                    D
                  </div>
                )}

                <div className={`max-w-[85%] rounded-2xl p-5 shadow-sm relative ${
                  msg.role === 'user' 
                    ? 'bg-brand-900 text-white rounded-br-none' 
                    : 'bg-white text-gray-800 border border-gray-100 rounded-bl-none font-serif leading-relaxed'
                }`}>
                  
                  {/* Meta Label for AI */}
                  {msg.role === 'model' && msg.id === 'welcome' && (
                    <div className="flex items-center gap-1.5 mb-2 text-indigo-600">
                      <Sparkles size={13} className="animate-spin" style={{ animationDuration: '4s' }} />
                      <span className="text-[10px] font-black uppercase tracking-widest font-sans">Panel de Escritores de Litera</span>
                    </div>
                  )}

                  <div className="text-sm whitespace-pre-wrap">
                    {msg.content}
                  </div>

                  {/* Audio & Copy Controls bar for Director's Messages */}
                  {msg.role === 'model' && (
                    <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between">
                      <span className="text-[10px] text-gray-400 font-mono">
                        {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                      
                      <div className="flex items-center gap-1.5 bg-gray-50 border border-gray-200/50 rounded-lg p-0.5 shadow-sm">
                        {/* TTS Audio Controls */}
                        {activeSpeechId === msg.id && !isPaused ? (
                          <button
                            onClick={handlePauseAudio}
                            className="p-1.5 text-amber-600 hover:bg-amber-100/50 rounded-md transition-colors"
                            title="Pausar lectura"
                          >
                            <Pause size={13} fill="currentColor" />
                          </button>
                        ) : (
                          <button
                            onClick={() => handlePlayAudio(msg.id, msg.content)}
                            className="p-1.5 text-emerald-600 hover:bg-emerald-100/50 rounded-md transition-colors"
                            title="Escuchar al Director"
                          >
                            <Play size={13} fill="currentColor" />
                          </button>
                        )}

                        {activeSpeechId === msg.id && (
                          <button
                            onClick={handleStopAudio}
                            className="p-1.5 text-red-500 hover:bg-red-100/50 rounded-md transition-colors"
                            title="Detener lectura"
                          >
                            <Square size={13} fill="currentColor" />
                          </button>
                        )}

                        <div className="w-px h-4 bg-gray-200 mx-0.5"></div>

                        {/* Copy Button */}
                        <button
                          onClick={async () => {
                            await navigator.clipboard.writeText(msg.content);
                            addToast('success', 'Mensaje del Director copiado');
                          }}
                          className="p-1.5 text-gray-400 hover:text-brand-900 rounded-md transition-colors"
                          title="Copiar texto"
                        >
                          <Copy size={13} />
                        </button>
                      </div>
                    </div>
                  )}

                  {msg.role === 'user' && (
                    <div className="mt-1 text-right">
                      <span className="text-[9px] text-brand-300 font-mono">
                        {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  )}

                  {/* Waveform indicator when actively playing */}
                  {activeSpeechId === msg.id && !isPaused && (
                    <div className="absolute top-4 right-4 flex items-end gap-0.5 h-3 bg-brand-50 px-1.5 py-0.5 rounded border border-brand-100">
                      <span className="w-0.5 bg-accent-500 animate-[pulse_0.4s_infinite_alternate] h-2"></span>
                      <span className="w-0.5 bg-accent-500 animate-[pulse_0.6s_infinite_alternate] h-3"></span>
                      <span className="w-0.5 bg-accent-500 animate-[pulse_0.5s_infinite_alternate] h-1.5"></span>
                    </div>
                  )}
                </div>

                {msg.role === 'user' && (
                  <div className="w-9 h-9 rounded-xl bg-accent-500 text-brand-950 flex items-center justify-center font-bold text-xs shrink-0 shadow-sm font-sans uppercase">
                    YO
                  </div>
                )}
              </motion.div>
            ))}
          </AnimatePresence>

          {isLoading && (
            <div className="flex gap-4 justify-start">
              <div className="w-9 h-9 rounded-xl bg-brand-800 text-white flex items-center justify-center font-serif font-black text-sm shrink-0 animate-pulse">
                D
              </div>
              <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 rounded-bl-none flex items-center gap-3">
                <div className="flex space-x-1.5">
                  <div className="w-2 h-2 bg-brand-800 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                  <div className="w-2 h-2 bg-brand-800 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                  <div className="w-2 h-2 bg-brand-800 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                </div>
                <span className="text-xs text-gray-400 font-sans italic font-semibold">El Director está evaluando...</span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input Box / Desktop Workspace Control board */}
      <div className="p-6 bg-white border-t border-gray-100 shrink-0 shadow-[0_-4px_20px_rgba(0,0,0,0.02)]">
        <div className="max-w-3xl mx-auto">
          
          {/* Quick Clipboard Control Utilities Bar */}
          <div className="flex items-center justify-between mb-3 text-xs text-gray-400 font-bold uppercase tracking-wider">
            <span className="flex items-center gap-1.5 text-[10px] text-gray-500">
              <MessageSquare size={13} className="text-brand-900" /> Cuadro de Diálogo
            </span>
            
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handlePasteInput}
                className="flex items-center gap-1 px-2.5 py-1 bg-gray-50 hover:bg-brand-50 hover:text-brand-800 rounded-lg border border-gray-200 transition-colors"
                title="Pegar del portapapeles"
              >
                <Clipboard size={12} />
                <span>Pegar</span>
              </button>

              <button
                type="button"
                onClick={handleCopyInput}
                disabled={!input}
                className="flex items-center gap-1 px-2.5 py-1 bg-gray-50 hover:bg-brand-50 hover:text-brand-800 rounded-lg border border-gray-200 transition-colors disabled:opacity-40 disabled:hover:bg-gray-50 disabled:hover:text-gray-400"
                title="Copiar texto actual"
              >
                <Copy size={12} />
                <span>Copiar</span>
              </button>

              <button
                type="button"
                onClick={handleCutInput}
                disabled={!input}
                className="flex items-center gap-1 px-2.5 py-1 bg-gray-50 hover:bg-brand-50 hover:text-brand-800 rounded-lg border border-gray-200 transition-colors disabled:opacity-40 disabled:hover:bg-gray-50 disabled:hover:text-gray-400"
                title="Cortar texto"
              >
                <Scissors size={12} />
                <span>Cortar</span>
              </button>
            </div>
          </div>

          {/* Interactive Textbox with Mic dictation */}
          <div className="flex items-end gap-3 bg-[#fdfdfc] border border-gray-200 rounded-2xl p-2.5 shadow-sm focus-within:border-brand-800 focus-within:ring-2 focus-within:ring-brand-100 transition-all">
            
            {/* Dictation Button */}
            <button
              type="button"
              onClick={handleToggleListening}
              className={`p-3 rounded-xl transition-all ${
                isListening 
                  ? 'bg-red-500 text-white animate-pulse shadow-md shadow-red-200' 
                  : 'bg-gray-50 hover:bg-gray-100 text-gray-500 hover:text-gray-800'
              }`}
              title={isListening ? 'Detener grabación de voz' : 'Grabar audio (Dictado por voz)'}
            >
              {isListening ? <MicOff size={20} /> : <Mic size={20} />}
            </button>

            {/* Input Text Area */}
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={isListening ? 'Escuchando tu voz... Habla con naturalidad.' : 'Escribe o pega tus consultas o instrucciones al Director Editorial aquí...'}
              rows={2}
              className="flex-1 p-2 bg-transparent text-sm text-gray-800 border-none outline-none focus:ring-0 resize-none font-serif placeholder-gray-400"
            />

            {/* Send Button */}
            <button
              type="button"
              onClick={handleSend}
              disabled={!input.trim() || isLoading}
              className="p-3 bg-brand-900 hover:bg-black text-white rounded-xl font-bold flex justify-center items-center gap-2 transition-all shadow-md active:scale-95 disabled:opacity-45 disabled:active:scale-100"
            >
              <Send size={18} />
            </button>
          </div>

          {/* Assistant Info Footnote */}
          <p className="text-center text-[10px] text-gray-400 font-serif mt-2 italic">
            El Director tiene acceso a tu borrador actual para responder con máxima precisión de contexto.
          </p>
        </div>
      </div>

    </div>
  );
};

export default DirectorChat;
