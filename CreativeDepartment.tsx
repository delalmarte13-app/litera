import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, Send, Mic, MicOff, Volume2, Copy, Trash2, Play, Pause, Square,
  UserPlus, User, Users, BookOpen, Fingerprint, Award, Layers, ArrowRight,
  Plus, Check, ChevronRight, MessageSquare, BookMarked, Quote, ExternalLink, HelpCircle
} from 'lucide-react';
import { Manuscript } from '../types';
import * as GeminiService from '../services/geminiService';

interface Props {
  manuscript: Manuscript;
  onUpdate: (manuscript: Manuscript) => void;
  addToast: (type: 'success' | 'error' | 'info', msg: string) => void;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: number;
}

const CreativeDepartment: React.FC<Props> = ({ manuscript, onUpdate, addToast }) => {
  const [activeTab, setActiveTab] = useState<'adn' | 'personajes' | 'chat'>('adn');
  const [isAnalyzingVoice, setIsAnalyzingVoice] = useState(false);
  const [isCreatingCharacter, setIsCreatingCharacter] = useState(false);
  const [isLoadingChat, setIsLoadingChat] = useState(false);
  const [isListening, setIsListening] = useState(false);
  
  // TTS State
  const [activeSpeechId, setActiveSpeechId] = useState<string | null>(null);
  const [isPaused, setIsPaused] = useState(false);
  
  // Inputs
  const [charRole, setCharRole] = useState('Antagonista');
  const [charTraits, setCharTraits] = useState('');
  const [chatInput, setChatInput] = useState('');

  // Persisted state
  const [voiceProfile, setVoiceProfile] = useState<any>(null);
  const [characters, setCharacters] = useState<GeminiService.CharacterDossier[]>([]);
  const [selectedChar, setSelectedChar] = useState<GeminiService.CharacterDossier | null>(null);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);

  const chatEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  // Load persistent states
  useEffect(() => {
    // Reset selections and chat when manuscript changes
    setSelectedChar(null);
    
    // Load Voice Profile
    const savedVoice = localStorage.getItem(`litera_voice_${manuscript.id}`);
    if (savedVoice) {
      try {
        setVoiceProfile(JSON.parse(savedVoice));
      } catch (e) {
        console.error('Error loading voice profile', e);
      }
    } else {
      setVoiceProfile(null);
    }

    // Load Characters
    const savedChars = localStorage.getItem(`litera_chars_${manuscript.id}`);
    if (savedChars) {
      try {
        setCharacters(JSON.parse(savedChars));
      } catch (e) {
        console.error('Error loading characters', e);
        setCharacters([]);
      }
    } else {
      setCharacters([]);
    }

    // Load Chat messages
    const savedChat = localStorage.getItem(`litera_creative_chat_${manuscript.id}`);
    if (savedChat) {
      try {
        setChatMessages(JSON.parse(savedChat));
      } catch (e) {
        console.error('Error loading creative chat', e);
        setChatMessages(getDefaultChatMessages());
      }
    } else {
      setChatMessages(getDefaultChatMessages());
    }

    // Initialize Web Speech API for voice dictation
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const rec = new SpeechRecognition();
      rec.continuous = true;
      rec.interimResults = false;
      rec.lang = 'es-ES';

      rec.onresult = (event: any) => {
        const transcript = event.results[event.results.length - 1][0].transcript;
        if (transcript) {
          setChatInput(prev => prev ? prev + ' ' + transcript : transcript);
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

    // Stop speech synthesis on unmount
    return () => {
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, [manuscript.id]);

  // Auto-scroll chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, isLoadingChat, activeTab]);

  const getDefaultChatMessages = (): ChatMessage[] => [
    {
      id: 'creative-welcome',
      role: 'model',
      content: `¡Bienvenido al **Departamento Creativo de LITERA**! 

Aquí nos dedicamos a entender las capas profundas de tu relato y expandir tu universo literario de forma orgánica.

En esta sala cohabitan dramaturgos expertos que:
1. **Analizan tu Estilo de Voz (ADN)** para descifrar tu cadencia, tono, ritmo y vocabulario único.
2. **Forjan Personajes Tridimensionales** que encajen a la perfección con la atmósfera de tu relato.
3. **Conversan contigo** para redactar diálogos alternativos, destrabar bloqueos, estructurar giros argumentales o planificar secuencias completas en tu estilo.

¿Por dónde empezamos a tejer hoy? Si no has analizado tu obra todavía, dirígete a la pestaña **ADN del Autor** para que el equipo estudie tu prosa actual.`,
      timestamp: Date.now()
    }
  ];

  // Voice analysis handler
  const handleAnalyzeVoice = async () => {
    if (!manuscript.content.trim() || manuscript.content.length < 50) {
      addToast('error', 'El borrador actual está vacío o es demasiado corto para descifrar tu voz literaria.');
      return;
    }

    setIsAnalyzingVoice(true);
    addToast('info', 'El equipo creativo está descodificando el ADN de tu prosa...');

    try {
      const result = await GeminiService.analyzeAuthorVoice(manuscript.content);
      setVoiceProfile(result);
      localStorage.setItem(`litera_voice_${manuscript.id}`, JSON.stringify(result));
      addToast('success', '¡Análisis de Estilo y Voz completado con éxito!');
    } catch (e) {
      console.error(e);
      addToast('error', 'Hubo un problema al descifrar tu estilo de voz.');
    } finally {
      setIsAnalyzingVoice(false);
    }
  };

  // Character creation handler
  const handleCreateCharacter = async () => {
    if (!voiceProfile) {
      addToast('error', 'Por favor, analiza primero el ADN del Autor en la primera pestaña para que el personaje se adapte a tu estilo.');
      setActiveTab('adn');
      return;
    }

    setIsCreatingCharacter(true);
    addToast('info', 'El taller literario está forjando la identidad del personaje...');

    try {
      const dossier = await GeminiService.createCharacterInStyle(
        manuscript.content,
        charRole,
        charTraits,
        voiceProfile
      );

      const updatedChars = [dossier, ...characters];
      setCharacters(updatedChars);
      localStorage.setItem(`litera_chars_${manuscript.id}`, JSON.stringify(updatedChars));
      setSelectedChar(dossier);
      setCharTraits('');
      addToast('success', `¡Personaje "${dossier.name}" creado con éxito!`);
    } catch (e) {
      console.error(e);
      addToast('error', 'No se pudo generar el personaje.');
    } finally {
      setIsCreatingCharacter(false);
    }
  };

  const handleDeleteCharacter = (name: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm(`¿Estás seguro de que quieres eliminar a ${name}?`)) {
      const updated = characters.filter(c => c.name !== name);
      setCharacters(updated);
      localStorage.setItem(`litera_chars_${manuscript.id}`, JSON.stringify(updated));
      if (selectedChar?.name === name) {
        setSelectedChar(null);
      }
      addToast('success', 'Personaje eliminado.');
    }
  };

  // Send message to creative assistant
  const handleSendMessage = async () => {
    if (!chatInput.trim()) return;
    if (isLoadingChat) return;

    // Turn off listening if active
    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
    }

    const userMsg: ChatMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      content: chatInput.trim(),
      timestamp: Date.now()
    };

    const updatedHistory = [...chatMessages, userMsg];
    setChatMessages(updatedHistory);
    localStorage.setItem(`litera_creative_chat_${manuscript.id}`, JSON.stringify(updatedHistory));
    
    const textToSend = chatInput;
    setChatInput('');
    setIsLoadingChat(true);

    try {
      // Filter out system welcome message
      const simpleHistoryForAPI = updatedHistory
        .filter(m => m.id !== 'creative-welcome')
        .map(m => ({
          role: m.role,
          content: m.content
        }));

      const reply = await GeminiService.sendMessageToCreativeDept(
        simpleHistoryForAPI,
        manuscript.content,
        voiceProfile
      );

      const aiMsg: ChatMessage = {
        id: crypto.randomUUID(),
        role: 'model',
        content: reply,
        timestamp: Date.now()
      };

      const finalHistory = [...updatedHistory, aiMsg];
      setChatMessages(finalHistory);
      localStorage.setItem(`litera_creative_chat_${manuscript.id}`, JSON.stringify(finalHistory));
    } catch (e) {
      console.error(e);
      addToast('error', 'El equipo creativo se ha distraído. Intenta enviar de nuevo.');
    } finally {
      setIsLoadingChat(false);
    }
  };

  const handleClearHistory = () => {
    if (confirm('¿Deseas reiniciar la sesión de co-creación con el departamento creativo?')) {
      const base = getDefaultChatMessages();
      setChatMessages(base);
      localStorage.removeItem(`litera_creative_chat_${manuscript.id}`);
      addToast('info', 'Conversación reiniciada');
    }
  };

  // Copy text helper
  const handleCopyText = (text: string) => {
    navigator.clipboard.writeText(text);
    addToast('success', 'Copiado al portapapeles');
  };

  // Quick prompt integration in chat
  const handleDiscussCharacter = (char: GeminiService.CharacterDossier) => {
    const prompt = `Hablemos del personaje "${char.name}" que acabamos de crear (${char.role}). Ayúdame a pensar en una escena donde interactúe con el protagonista de mi borrador, manteniendo el estilo original.`;
    setChatInput(prompt);
    setActiveTab('chat');
  };

  const handleApplyCharacterDialogueExample = (quote: string) => {
    navigator.clipboard.writeText(quote);
    addToast('success', 'Frase copiada. ¡Pégala directamente en tu borrador!');
  };

  // Voice Listen Toggle (Speech to text)
  const handleToggleListening = () => {
    if (!recognitionRef.current) {
      addToast('error', 'Tu navegador no soporta el dictado por voz.');
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      try {
        recognitionRef.current.start();
        setIsListening(true);
        addToast('info', 'Te escucho. Habla libremente...');
      } catch (err) {
        console.error(err);
      }
    }
  };

  // Audio Playback Controls (Text to speech)
  const handlePlayAudio = (msgId: string, text: string) => {
    if (!window.speechSynthesis) {
      addToast('error', 'Tu navegador no soporta Text-to-Speech.');
      return;
    }

    if (activeSpeechId === msgId && isPaused) {
      window.speechSynthesis.resume();
      setIsPaused(false);
      return;
    }

    window.speechSynthesis.cancel();

    // Clean Markdown characters
    const cleanText = text.replace(/[*#`_-]/g, ' ');
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.lang = 'es-ES';

    utterance.onend = () => {
      setActiveSpeechId(null);
      setIsPaused(false);
    };

    utterance.onerror = () => {
      setActiveSpeechId(null);
      setIsPaused(false);
    };

    setActiveSpeechId(msgId);
    setIsPaused(false);
    window.speechSynthesis.speak(utterance);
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

  return (
    <div className="flex-1 flex flex-col bg-[#faf9f6] h-full overflow-hidden">
      
      {/* Header bar */}
      <div className="h-20 bg-white border-b border-brand-100 px-8 flex items-center justify-between shadow-sm shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-indigo-900 rounded-2xl flex items-center justify-center text-white shadow-md border-2 border-indigo-400">
            <Sparkles size={22} className="text-amber-300 animate-pulse" />
          </div>
          <div>
            <h2 className="text-xl font-brand font-black text-brand-900 flex items-center gap-2">
              Departamento Creativo
            </h2>
            <p className="text-[10px] text-indigo-700 font-bold uppercase tracking-widest flex items-center gap-1">
              <Fingerprint size={12} className="text-indigo-500" /> Co-Creación de Elites • Análisis Estilístico del Autor
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="px-3 py-1.5 bg-indigo-50 border border-indigo-100 rounded-lg text-xs font-semibold text-indigo-900 hidden md:block">
            Proyecto Activo: <strong className="font-bold">{manuscript.title || 'Sin Título'}</strong>
          </div>
        </div>
      </div>

      {/* Main workspace */}
      <div className="flex-1 flex overflow-hidden">
        
        {/* Left Control Column (ADN and Characters) */}
        <div className="w-80 lg:w-96 border-r border-brand-100 bg-white flex flex-col h-full shrink-0">
          
          {/* Navigation Sub-Tabs */}
          <div className="grid grid-cols-2 border-b border-brand-100 shrink-0">
            <button
              onClick={() => setActiveTab('adn')}
              className={`py-4 text-xs font-black uppercase tracking-wider border-b-2 flex items-center justify-center gap-2 transition-all ${
                activeTab === 'adn'
                  ? 'border-indigo-600 text-indigo-900 bg-indigo-50/30'
                  : 'border-transparent text-gray-500 hover:text-indigo-900 hover:bg-gray-50/50'
              }`}
            >
              <Fingerprint size={16} />
              ADN del Autor
            </button>
            <button
              onClick={() => setActiveTab('personajes')}
              className={`py-4 text-xs font-black uppercase tracking-wider border-b-2 flex items-center justify-center gap-2 transition-all ${
                activeTab === 'personajes'
                  ? 'border-indigo-600 text-indigo-900 bg-indigo-50/30'
                  : 'border-transparent text-gray-500 hover:text-indigo-900 hover:bg-gray-50/50'
              }`}
            >
              <Users size={16} />
              Forja de Personajes ({characters.length})
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-5 custom-scrollbar bg-[#fcfcfb]">
            
            {/* ADN Tab Content */}
            {activeTab === 'adn' && (
              <div className="space-y-6">
                <div className="p-4 bg-gradient-to-br from-indigo-900 to-indigo-950 text-white rounded-2xl shadow-sm">
                  <h3 className="font-brand font-black text-sm uppercase tracking-wider flex items-center gap-2 mb-2 text-indigo-300">
                    <Fingerprint size={16} /> Descifrar tu Estilo
                  </h3>
                  <p className="text-xs text-indigo-100 leading-relaxed mb-4">
                    Nuestra IA estudiará tu borrador actual para entender el tono, la velocidad y el vocabulario. Esto permite que el equipo creativo te responda y cree personajes imitando tu propia pluma.
                  </p>
                  
                  <button
                    onClick={handleAnalyzeVoice}
                    disabled={isAnalyzingVoice}
                    className="w-full py-2.5 px-4 bg-amber-500 hover:bg-amber-600 active:bg-amber-700 disabled:bg-gray-700 text-brand-950 text-xs font-black rounded-xl flex items-center justify-center gap-2 transition-all shadow-md uppercase tracking-wider"
                  >
                    {isAnalyzingVoice ? (
                      <>
                        <RefreshCwIcon className="animate-spin" size={16} />
                        Analizando Tu Prosa...
                      </>
                    ) : (
                      <>
                        <Sparkles size={16} />
                        {voiceProfile ? 'Reanalizar Voz de Autor' : 'Aprender Mi Estilo y Voz'}
                      </>
                    )}
                  </button>
                </div>

                {isAnalyzingVoice && (
                  <div className="p-4 bg-white border border-indigo-100 rounded-2xl flex flex-col items-center justify-center text-center py-10 space-y-3">
                    <div className="relative">
                      <div className="w-12 h-12 rounded-full border-4 border-indigo-100 border-t-indigo-600 animate-spin"></div>
                      <Fingerprint size={20} className="text-indigo-600 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-pulse" />
                    </div>
                    <p className="text-xs font-bold text-gray-700">Decodificando la métrica narrativa...</p>
                    <p className="text-[10px] text-gray-400 max-w-xs">Buscando patrones, estructuras sintácticas, cadencias verbales y metáforas subyacentes.</p>
                  </div>
                )}

                {voiceProfile && !isAnalyzingVoice && (
                  <div className="space-y-4">
                    {/* Style Score Indicators */}
                    <div className="p-4 bg-white border border-brand-100 rounded-2xl shadow-sm space-y-3">
                      <h4 className="text-xs font-black uppercase text-brand-900 tracking-wider flex items-center gap-1.5">
                        <Award size={14} className="text-amber-500" /> Diagnóstico de Estilo
                      </h4>
                      <div className="space-y-2 text-xs">
                        <div>
                          <div className="flex justify-between font-semibold text-gray-700 mb-1">
                            <span>Tono Narrativo:</span>
                            <span className="text-indigo-600">{voiceProfile.tone?.split(' ')[0] || 'Definido'}</span>
                          </div>
                          <div className="w-full bg-gray-100 h-1.5 rounded-full overflow-hidden">
                            <div className="bg-indigo-600 h-full rounded-full" style={{ width: '85%' }}></div>
                          </div>
                        </div>
                        <div>
                          <div className="flex justify-between font-semibold text-gray-700 mb-1">
                            <span>Ritmo Narrativo:</span>
                            <span className="text-indigo-600">{voiceProfile.narrativePace?.split(' ')[0] || 'Consistente'}</span>
                          </div>
                          <div className="w-full bg-gray-100 h-1.5 rounded-full overflow-hidden">
                            <div className="bg-emerald-500 h-full rounded-full" style={{ width: '90%' }}></div>
                          </div>
                        </div>
                        <div>
                          <div className="flex justify-between font-semibold text-gray-700 mb-1">
                            <span>Complejidad Vocabularia:</span>
                            <span className="text-indigo-600">{voiceProfile.vocabularyStyle?.split(' ')[0] || 'Adecuada'}</span>
                          </div>
                          <div className="w-full bg-gray-100 h-1.5 rounded-full overflow-hidden">
                            <div className="bg-blue-500 h-full rounded-full" style={{ width: '75%' }}></div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Tone Card */}
                    <div className="p-4 bg-white border border-brand-100 rounded-2xl shadow-sm space-y-1">
                      <span className="text-[9px] font-black tracking-wider text-indigo-600 uppercase">Tono Principal</span>
                      <h4 className="text-sm font-bold text-gray-900">{voiceProfile.tone}</h4>
                    </div>

                    {/* Rhythm Card */}
                    <div className="p-4 bg-white border border-brand-100 rounded-2xl shadow-sm space-y-1">
                      <span className="text-[9px] font-black tracking-wider text-indigo-600 uppercase">Ritmo y Cadencia</span>
                      <h4 className="text-sm font-bold text-gray-900">{voiceProfile.narrativePace}</h4>
                    </div>

                    {/* Vocabulary Card */}
                    <div className="p-4 bg-white border border-brand-100 rounded-2xl shadow-sm space-y-1">
                      <span className="text-[9px] font-black tracking-wider text-indigo-600 uppercase">Estilo de Léxico</span>
                      <h4 className="text-sm font-bold text-gray-900">{voiceProfile.vocabularyStyle}</h4>
                    </div>

                    {/* Themes Card */}
                    <div className="p-4 bg-white border border-brand-100 rounded-2xl shadow-sm space-y-2">
                      <span className="text-[9px] font-black tracking-wider text-indigo-600 uppercase">Temas Implícitos Hallados</span>
                      <div className="flex flex-wrap gap-1.5">
                        {voiceProfile.recurringThemes?.map((theme: string, i: number) => (
                          <span key={i} className="px-2.5 py-1 bg-brand-50 text-brand-800 rounded-lg text-xs font-semibold border border-brand-100">
                            {theme}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* DNA Manifesto */}
                    <div className="p-5 bg-[#faf9f3] border-l-4 border-amber-400 rounded-r-2xl rounded-l-md shadow-sm space-y-2">
                      <span className="text-[9px] font-black tracking-wider text-amber-700 uppercase flex items-center gap-1">
                        <Fingerprint size={12} /> Manifiesto de Estilo Literario (ADN)
                      </span>
                      <p className="text-xs text-gray-700 leading-relaxed font-serif italic whitespace-pre-line">
                        "{voiceProfile.stylisticDNA}"
                      </p>
                    </div>
                  </div>
                )}

                {!voiceProfile && !isAnalyzingVoice && (
                  <div className="p-6 bg-white border border-dashed border-gray-200 rounded-2xl text-center py-12 space-y-3">
                    <div className="w-12 h-12 rounded-full bg-gray-50 flex items-center justify-center mx-auto text-gray-400">
                      <Fingerprint size={24} />
                    </div>
                    <h4 className="text-xs font-bold text-gray-700">Sin ADN analizado</h4>
                    <p className="text-[11px] text-gray-400 max-w-[200px] mx-auto">Pulsa el botón de arriba para analizar tu obra y desbloquear todas las herramientas del Departamento Creativo.</p>
                  </div>
                )}
              </div>
            )}

            {/* Characters Tab Content */}
            {activeTab === 'personajes' && (
              <div className="space-y-6">
                
                {/* Character Maker Box */}
                <div className="p-4 bg-white border border-brand-100 rounded-2xl shadow-sm space-y-4">
                  <h3 className="font-brand font-black text-xs uppercase tracking-wider flex items-center gap-1.5 text-brand-900 border-b border-gray-100 pb-2">
                    <UserPlus size={16} className="text-indigo-600" /> Crear Personaje Coherente
                  </h3>
                  
                  <div className="space-y-3">
                    {/* Role dropdown */}
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black uppercase text-gray-500 tracking-wider">Rol de Personaje</label>
                      <select 
                        value={charRole}
                        onChange={(e) => setCharRole(e.target.value)}
                        className="w-full p-2 text-xs bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:border-indigo-500 font-semibold text-gray-800"
                      >
                        <option value="Antagonista">Antagonista (Opositor principal)</option>
                        <option value="Acompañante / Aliado">Acompañante / Aliado (Leal al protagonista)</option>
                        <option value="Mentor / Sabio">Mentor / Sabio (Guía del relato)</option>
                        <option value="Enigmático Forastero">Enigmático Forastero (Altera el statu quo)</option>
                        <option value="Interés Amoroso">Interés Amoroso (Vínculo sentimental complejo)</option>
                        <option value="Sombra / Traidor">Sombra / Traidor (Motivaciones encubiertas)</option>
                        <option value="Pícaro / Alivio Cómico">Pícaro / Alivio Cómico (Ingenioso y agudo)</option>
                      </select>
                    </div>

                    {/* Prompt input */}
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black uppercase text-gray-500 tracking-wider">Rasgos Clave y Atributos</label>
                      <textarea
                        value={charTraits}
                        onChange={(e) => setCharTraits(e.target.value)}
                        placeholder="Ej: Silencioso, obsesionado con la alquimia, tiene una cojera leve y oculta un mapa del templo perdido..."
                        className="w-full p-2.5 text-xs bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-indigo-500 h-20 resize-none placeholder-gray-400 font-medium"
                      />
                    </div>

                    <button
                      onClick={handleCreateCharacter}
                      disabled={isCreatingCharacter || !voiceProfile}
                      className="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 disabled:bg-gray-200 disabled:text-gray-400 text-white text-xs font-black rounded-xl flex items-center justify-center gap-2 transition-all shadow-md uppercase tracking-wider"
                    >
                      {isCreatingCharacter ? (
                        <>
                          <RefreshCwIcon className="animate-spin" size={14} />
                          Forjando Personaje...
                        </>
                      ) : (
                        <>
                          <Plus size={14} />
                          Crear en mi Estilo
                        </>
                      )}
                    </button>
                    {!voiceProfile && (
                      <p className="text-[9px] text-amber-600 font-semibold text-center flex items-center justify-center gap-1">
                        ⚠️ Debes analizar el ADN del Autor primero.
                      </p>
                    )}
                  </div>
                </div>

                {/* Character List */}
                <div className="space-y-3">
                  <h4 className="text-[10px] font-black uppercase tracking-wider text-gray-500 flex items-center gap-1">
                    <Users size={12} /> Galería de Personajes Forjados ({characters.length})
                  </h4>

                  {characters.length === 0 ? (
                    <div className="p-6 bg-white border border-dashed border-gray-200 rounded-2xl text-center py-10 space-y-2">
                      <p className="text-xs font-bold text-gray-400">Ningún personaje forjado</p>
                      <p className="text-[10px] text-gray-400">Define un rol, escribe sus rasgos clave y lánzate a crear personajes increíbles que combinen con tu historia.</p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {characters.map((char, index) => {
                        const isSelected = selectedChar?.name === char.name;
                        return (
                          <div
                            key={index}
                            onClick={() => setSelectedChar(char)}
                            className={`p-3 bg-white border rounded-xl shadow-sm cursor-pointer transition-all flex items-center justify-between ${
                              isSelected
                                ? 'border-indigo-600 ring-2 ring-indigo-50 bg-indigo-50/10'
                                : 'border-gray-100 hover:border-indigo-200'
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-lg bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold text-sm shrink-0 uppercase">
                                {char.name.charAt(0)}
                              </div>
                              <div className="min-w-0">
                                <h5 className="text-xs font-black text-gray-900 truncate">{char.name}</h5>
                                <p className="text-[10px] text-gray-500 font-semibold truncate uppercase tracking-widest">{char.role?.split(' ')[0]}</p>
                              </div>
                            </div>

                            <button
                              onClick={(e) => handleDeleteCharacter(char.name, e)}
                              className="p-1 hover:bg-red-50 text-gray-400 hover:text-red-500 rounded-md transition-all shrink-0"
                              title="Eliminar personaje"
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

              </div>
            )}

          </div>
        </div>

        {/* Right workspace (Direct Chat or Selected Character Dossier) */}
        <div className="flex-1 flex flex-col bg-[#faf9f6] overflow-hidden">
          
          {selectedChar ? (
            /* Character Dossier Mode */
            <div className="flex-1 flex flex-col overflow-hidden">
              {/* Toolbar */}
              <div className="h-14 bg-white border-b border-brand-100 px-6 flex items-center justify-between shrink-0">
                <button
                  onClick={() => setSelectedChar(null)}
                  className="text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1 transition-all"
                >
                  ← Volver al chat del departamento
                </button>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleDiscussCharacter(selectedChar)}
                    className="py-1.5 px-3 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white text-[10px] font-black rounded-lg uppercase tracking-wider flex items-center gap-1 transition-all shadow-sm"
                  >
                    <MessageSquare size={12} /> Discutir en el Chat
                  </button>
                  <button
                    onClick={() => handleCopyText(`Dossier del Personaje: ${selectedChar.name}\n\nRol: ${selectedChar.role}\n\nAspecto Físico: ${selectedChar.physicalAppearance}\n\nPerfil Psicológico: ${selectedChar.psychologicalProfile}\n\nEstilo de Diálogo: ${selectedChar.dialogueStyle}\n\nMotivaciones y Secretos: ${selectedChar.motivationsAndSecrets}\n\nIntegración: ${selectedChar.narrativeIntegration}`)}
                    className="p-1.5 hover:bg-gray-100 text-gray-600 rounded-lg border border-gray-200 transition-all"
                    title="Copiar Dossier completo"
                  >
                    <Copy size={14} />
                  </button>
                </div>
              </div>

              {/* Dossier Card Sheet */}
              <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
                <div className="max-w-3xl mx-auto space-y-6">
                  
                  {/* Bio Card Header */}
                  <div className="p-6 bg-gradient-to-br from-indigo-900 to-indigo-950 text-white rounded-3xl shadow-md flex flex-col md:flex-row items-center gap-5">
                    <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center text-indigo-900 font-serif font-black text-3xl shadow-sm uppercase shrink-0">
                      {selectedChar.name.charAt(0)}
                    </div>
                    <div className="text-center md:text-left">
                      <span className="text-[10px] font-black tracking-widest text-indigo-300 uppercase">Dossier del Personaje</span>
                      <h3 className="text-2xl font-brand font-black tracking-tight">{selectedChar.name}</h3>
                      <p className="text-xs text-indigo-100 font-semibold mt-1 flex items-center gap-1.5 justify-center md:justify-start">
                        <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></span>
                        Rol: {selectedChar.role}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Psychological Profile */}
                    <div className="p-5 bg-white border border-brand-100 rounded-2xl shadow-sm space-y-2">
                      <h4 className="text-xs font-black uppercase text-indigo-900 tracking-wider flex items-center gap-1">
                        🧠 Perfil Psicológico y Conducta
                      </h4>
                      <p className="text-xs text-gray-700 leading-relaxed font-serif italic">
                        "{selectedChar.psychologicalProfile}"
                      </p>
                    </div>

                    {/* Physical Appearance */}
                    <div className="p-5 bg-white border border-brand-100 rounded-2xl shadow-sm space-y-2">
                      <h4 className="text-xs font-black uppercase text-indigo-900 tracking-wider flex items-center gap-1">
                        👁️ Aspecto y Estilo Físico
                      </h4>
                      <p className="text-xs text-gray-700 leading-relaxed font-serif italic">
                        "{selectedChar.physicalAppearance}"
                      </p>
                    </div>
                  </div>

                  {/* Dialogue Style */}
                  <div className="p-5 bg-white border border-brand-100 rounded-2xl shadow-sm space-y-3">
                    <div className="flex justify-between items-center border-b border-gray-100 pb-2">
                      <h4 className="text-xs font-black uppercase text-indigo-900 tracking-wider flex items-center gap-1">
                        🗣️ Voz y Estilo de Diálogo
                      </h4>
                    </div>
                    <p className="text-xs text-gray-700 leading-relaxed whitespace-pre-line">
                      {selectedChar.dialogueStyle}
                    </p>
                  </div>

                  {/* Secret & Motivation */}
                  <div className="p-5 bg-[#fff8f5] border border-red-100 rounded-2xl shadow-sm space-y-2">
                    <h4 className="text-xs font-black uppercase text-red-900 tracking-wider flex items-center gap-1">
                      🔑 Secreto Oscuro y Motivación
                    </h4>
                    <p className="text-xs text-gray-700 leading-relaxed font-medium">
                      {selectedChar.motivationsAndSecrets}
                    </p>
                  </div>

                  {/* Integration Suggestion */}
                  <div className="p-5 bg-[#faf9f3] border-l-4 border-indigo-600 rounded-r-2xl rounded-l-md shadow-sm space-y-2">
                    <h4 className="text-xs font-black uppercase text-indigo-900 tracking-wider flex items-center gap-1">
                      🎬 Escena de Introducción (Propuesta)
                    </h4>
                    <p className="text-xs text-gray-700 leading-relaxed whitespace-pre-line">
                      {selectedChar.narrativeIntegration}
                    </p>
                  </div>

                </div>
              </div>
            </div>
          ) : (
            /* Direct Chat with Creative Advisors */
            <div className="flex-1 flex flex-col overflow-hidden">
              
              {/* Chat Stream Area */}
              <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6 custom-scrollbar">
                <div className="max-w-3xl mx-auto space-y-6">
                  
                  {chatMessages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`flex gap-4 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      {msg.role === 'model' && (
                        <div className="w-9 h-9 rounded-xl bg-indigo-900 text-white flex items-center justify-center font-serif font-black text-sm shrink-0 shadow-sm border border-indigo-400">
                          C
                        </div>
                      )}

                      <div className={`max-w-[85%] rounded-2xl p-5 shadow-sm relative ${
                        msg.role === 'user' 
                          ? 'bg-indigo-900 text-white rounded-br-none' 
                          : 'bg-white text-gray-800 border border-gray-100 rounded-bl-none font-serif leading-relaxed'
                      }`}>
                        
                        {/* Team subtitle tag */}
                        {msg.role === 'model' && msg.id === 'creative-welcome' && (
                          <div className="flex items-center gap-1.5 mb-2 text-indigo-600">
                            <Sparkles size={13} className="animate-spin text-amber-500" style={{ animationDuration: '6s' }} />
                            <span className="text-[10px] font-black uppercase tracking-widest font-sans">Mesa de Consultores Creativos</span>
                          </div>
                        )}

                        <div className="text-sm whitespace-pre-wrap leading-relaxed">
                          {msg.content}
                        </div>

                        {/* Speech and copy actions */}
                        {msg.role === 'model' && (
                          <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between">
                            <span className="text-[10px] text-gray-400 font-mono">
                              {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                            
                            <div className="flex items-center gap-1.5 bg-gray-50 border border-gray-200/50 rounded-lg p-0.5 shadow-sm">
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
                                  title="Escuchar equipo"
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

                              <button
                                onClick={() => handleCopyText(msg.content)}
                                className="p-1.5 text-gray-500 hover:bg-gray-100 rounded-md transition-colors"
                                title="Copiar mensaje"
                              >
                                <Copy size={13} />
                              </button>
                            </div>
                          </div>
                        )}

                        {msg.role === 'user' && (
                          <div className="text-right mt-2">
                            <span className="text-[9px] text-indigo-300 font-mono">
                              {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}

                  {isLoadingChat && (
                    <div className="flex gap-4 justify-start">
                      <div className="w-9 h-9 rounded-xl bg-indigo-900 text-white flex items-center justify-center font-serif font-black text-sm shrink-0 animate-pulse">
                        C
                      </div>
                      <div className="bg-white text-gray-600 border border-gray-100 rounded-2xl rounded-bl-none p-5 shadow-sm flex items-center gap-3">
                        <div className="flex space-x-1.5">
                          <div className="w-2.5 h-2.5 bg-indigo-600 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                          <div className="w-2.5 h-2.5 bg-indigo-600 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                          <div className="w-2.5 h-2.5 bg-indigo-600 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                        </div>
                        <span className="text-xs font-bold text-gray-500">Mesa Creativa debatiendo ideas...</span>
                      </div>
                    </div>
                  )}

                  <div ref={chatEndRef} />
                </div>
              </div>

              {/* Chat Input Bar */}
              <div className="p-4 bg-white border-t border-brand-100 shrink-0">
                <div className="max-w-3xl mx-auto flex items-center gap-2">
                  
                  {chatMessages.length > 1 && (
                    <button
                      onClick={handleClearHistory}
                      className="p-2.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all border border-gray-200"
                      title="Reiniciar conversación"
                    >
                      <Trash2 size={18} />
                    </button>
                  )}

                  {/* Dictation button */}
                  <button
                    onClick={handleToggleListening}
                    className={`p-2.5 rounded-xl border transition-all ${
                      isListening
                        ? 'bg-red-500 border-red-500 text-white animate-pulse'
                        : 'bg-gray-50 border-gray-200 text-gray-600 hover:text-indigo-600 hover:bg-indigo-50/50'
                    }`}
                    title={isListening ? 'Detener dictado' : 'Dictar mensaje'}
                  >
                    {isListening ? <MicOff size={18} /> : <Mic size={18} />}
                  </button>

                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleSendMessage();
                    }}
                    placeholder="Pregúntale al equipo creativo, pide que escriba una escena, etc..."
                    className="flex-1 p-2.5 bg-gray-50 hover:bg-gray-100/50 focus:bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-sm font-medium transition-all"
                  />

                  <button
                    onClick={handleSendMessage}
                    disabled={!chatInput.trim() || isLoadingChat}
                    className="p-2.5 bg-indigo-950 text-white hover:bg-indigo-900 active:bg-indigo-950 disabled:bg-gray-200 disabled:text-gray-400 rounded-xl transition-all shadow-sm shrink-0"
                  >
                    <Send size={18} />
                  </button>

                </div>
              </div>

            </div>
          )}

        </div>

      </div>

    </div>
  );
};

export default CreativeDepartment;

// Tiny helper to replace react-refresh icons or general spinning
const RefreshCwIcon = ({ className, size }: { className?: string; size?: number }) => (
  <svg 
    className={className} 
    width={size || 16} 
    height={size || 16} 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2.5" 
    strokeLinecap="round" 
    strokeLinejoin="round"
  >
    <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
    <path d="M3 3v5h5" />
    <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" />
    <path d="M16 16h5v5" />
  </svg>
);
