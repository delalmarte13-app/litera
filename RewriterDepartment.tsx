import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Wand2, ShieldCheck, HelpCircle, Loader2, Play, Copy, Check, Download, 
  Sparkles, Sliders, RefreshCw, PenTool, Award, ChevronRight, CheckCircle2, AlertCircle
} from 'lucide-react';
import { Manuscript } from '../types';
import * as GeminiService from '../services/geminiService';
import ResponseActions from './ResponseActions';

interface Props {
  manuscript: Manuscript;
  onUpdate: (m: Manuscript) => void;
  addToast: (type: 'success' | 'error' | 'info', msg: string) => void;
}

const WRITER_GROUPS = [
  {
    id: "adults",
    name: "Escritura para Adultos",
    description: "Prosa profunda, realismo mágico, matices existenciales, rigor gramatical y lírica pulida para lectores maduros.",
    writers: [
      {
        name: "Gabriel García Márquez",
        role: "Atmósfera & Ritmo",
        bio: "Especialista en impregnar el texto con descripciones vívidas, realismo mágico y una musicalidad fluida.",
        avatarColor: "bg-amber-100 text-amber-800 border-amber-300"
      },
      {
        name: "Jorge Luis Borges",
        role: "Precisión Léxica",
        bio: "Aporta profundidad de vocabulario, simetría, rigor gramatical y una prosa sumamente pulcra e intelectual.",
        avatarColor: "bg-blue-100 text-blue-800 border-blue-300"
      },
      {
        name: "Julio Cortázar",
        role: "Estructura & Fluidez",
        bio: "Vigila la fluidez rítmica de los párrafos, la innovación estilística y la naturalidad narrativa.",
        avatarColor: "bg-emerald-100 text-emerald-800 border-emerald-300"
      },
      {
        name: "Isabel Allende",
        role: "Emoción & Voz Narrativa",
        bio: "Focalizada en potenciar el calor de los personajes, la fuerza de la voz literaria y la conexión emocional.",
        avatarColor: "bg-purple-100 text-purple-800 border-purple-300"
      }
    ]
  },
  {
    id: "youth",
    name: "Escritura para Jóvenes",
    description: "Historias inmersivas de autodescubrimiento, fantasía moderna, ritmo ágil y gran fuerza emocional.",
    writers: [
      {
        name: "J.K. Rowling",
        role: "Mundos Inmersivos & Magia",
        bio: "Excelente constructora de mundos detallados, lore fantástico y tramas entrelazadas que atrapan al instante.",
        avatarColor: "bg-indigo-100 text-indigo-800 border-indigo-300"
      },
      {
        name: "John Green",
        role: "Sensibilidad & Diálogo",
        bio: "Aporta diálogos ingeniosos, autenticidad emocional, ingenio existencial juvenil y empatía profunda.",
        avatarColor: "bg-pink-100 text-pink-800 border-pink-300"
      },
      {
        name: "Laura Gallego",
        role: "Fantasía Épica & Leyenda",
        bio: "Experta en mitología propia, misterios ancestrales, aventuras heroicas y lírica mágica medieval.",
        avatarColor: "bg-cyan-100 text-cyan-800 border-cyan-300"
      },
      {
        name: "Rick Riordan",
        role: "Mitología & Ritmo Ágil",
        bio: "Maestro del ritmo vertiginoso, humor inteligente, acción trepidante y de reinterpretar mitos de forma genial.",
        avatarColor: "bg-orange-100 text-orange-800 border-orange-300"
      }
    ]
  },
  {
    id: "teens",
    name: "Escritura para Adolescentes",
    description: "Tensión dramática, conflictos de identidad, intriga desbordante y atmósferas envolventes de misterio.",
    writers: [
      {
        name: "Suzanne Collins",
        role: "Tensión Dramática & Ritmo",
        bio: "Especialista en suspense constante, dilemas éticos juveniles, acción de alto riesgo y ritmo adictivo.",
        avatarColor: "bg-red-100 text-red-800 border-red-300"
      },
      {
        name: "Arthur Conan Doyle",
        role: "Intriga & Deducción",
        bio: "Aporta misterio clásico, pistas sutiles, tramas lógicas impecables y un pulso analítico fascinante.",
        avatarColor: "bg-teal-100 text-teal-800 border-teal-300"
      },
      {
        name: "Jules Verne",
        role: "Imaginación & Aventura",
        bio: "Abre horizontes extraordinarios llenos de curiosidad científica, descubrimientos audaces y espíritu indomable.",
        avatarColor: "bg-amber-100 text-amber-800 border-amber-300"
      },
      {
        name: "Mary Shelley",
        role: "Atmósfera Gótica & Emoción",
        bio: "Impregna el texto con drama humano profundo, exploración moral, sombras melancólicas y lirismo romántico.",
        avatarColor: "bg-rose-100 text-rose-800 border-rose-300"
      }
    ]
  },
  {
    id: "children",
    name: "Escritura para Niños",
    description: "Mundos fantásticos, humor entrañable, prosa lúdica, ternura y juegos creativos que estimulan la imaginación infantil.",
    writers: [
      {
        name: "Roald Dahl",
        role: "Humor, Fantasía & Rebeldía",
        bio: "Crea escenarios ingeniosos con un humor travieso, inventiva léxica única y una conexión maravillosa con los niños.",
        avatarColor: "bg-yellow-100 text-yellow-800 border-yellow-300"
      },
      {
        name: "Antoine de Saint-Exupéry",
        role: "Lírica, Filosofía & Ternura",
        bio: "Especialista en poesía ingenua, metáforas del alma infantil, amor puro y enseñanzas existenciales conmovedoras.",
        avatarColor: "bg-sky-100 text-sky-800 border-sky-300"
      },
      {
        name: "Gianni Rodari",
        role: "Fantasía & Juego Creativo",
        bio: "Maestro de la gramática de la fantasía, giros absurdos geniales, humor delirante y juegos de palabras.",
        avatarColor: "bg-lime-100 text-lime-800 border-lime-300"
      },
      {
        name: "Astrid Lindgren",
        role: "Aventura & Libertad",
        bio: "Imbuye vitalidad salvaje, rebeldía noble, bondad inquebrantable, humor de campo y gran calidez narrativa.",
        avatarColor: "bg-fuchsia-100 text-fuchsia-800 border-fuchsia-300"
      }
    ]
  }
];

const RewriterDepartment: React.FC<Props> = ({ manuscript, onUpdate, addToast }) => {
  const [selectedGroupId, setSelectedGroupId] = useState<string>('adults');
  const [suggestions, setSuggestions] = useState(
    "Corregir errores gramaticales o de puntuación, enriquecer el vocabulario reiterativo, pulir la fluidez del ritmo narrativo y dotar de mayor fuerza a las descripciones de las escenas sin alterar el rumbo de la trama."
  );
  const [imaginationLevel, setImaginationLevel] = useState(0.45); // Recommended optimal level
  const [rewriteMode, setRewriteMode] = useState<'preserve' | 'premium'>('preserve');
  const [isProcessing, setIsProcessing] = useState(false);
  const [progressStep, setProgressStep] = useState(0);
  
  // Results
  const [rewrittenResult, setRewrittenResult] = useState<{
    rewrittenText: string;
    appliedSuggestions: string[];
    directorReview: string;
  } | null>(null);

  const activeGroup = WRITER_GROUPS.find(g => g.id === selectedGroupId) || WRITER_GROUPS[0];
  const activeWritersNames = activeGroup.writers.map(w => w.name.split(' ')[0]).join(', ');

  const steps = [
    `Reuniendo al panel de escritores expertos: ${activeWritersNames}...`,
    "Alineando el nivel de imaginación óptimo para preservar la esencia original...",
    "Corrigiendo ruidos estilísticos, errores gramaticales y redundancias...",
    "Aplicando directrices de embellecimiento y sugerencias del equipo editorial...",
    "Director Editorial supervisando: Certificando la obra antes del sello final..."
  ];

  const handleRewrite = async () => {
    if (!manuscript.content || manuscript.content.trim().length < 20) {
      addToast('error', 'El borrador está vacío o es demasiado corto para una reescritura profesional.');
      return;
    }

    setIsProcessing(true);
    setRewrittenResult(null);
    setProgressStep(0);

    // Simulate step progress for stellar UX representation of the Editorial Board
    const stepInterval = setInterval(() => {
      setProgressStep((prev) => {
        if (prev < steps.length - 1) return prev + 1;
        clearInterval(stepInterval);
        return prev;
      });
    }, 1400);

    try {
      const result = await GeminiService.rewriteManuscript(
        manuscript.content,
        suggestions,
        imaginationLevel,
        rewriteMode,
        selectedGroupId
      );
      
      clearInterval(stepInterval);
      setRewrittenResult(result);

      // Save to global Job History
      const textWordCount = manuscript.content.split(/\s+/).filter(Boolean).length;
      GeminiService.analyzeManuscriptEditorial // Keep imports safe
      const historyItem = {
        id: crypto.randomUUID(),
        manuscriptId: manuscript.id,
        manuscriptTitle: manuscript.title,
        type: 'EDITORIAL_ANALYSIS' as const, // Align with JobHistoryItem types
        title: `Reescritura ${rewriteMode === 'preserve' ? 'Preservadora' : 'Premium'} (${activeGroup.name}) - ${manuscript.title}`,
        summary: `Obra reescrita por el equipo de expertos de ${activeGroup.name}. Imaginación: ${imaginationLevel}. Palabras procesadas: ${textWordCount}`,
        data: {
          originalText: manuscript.content,
          rewrittenText: result.rewrittenText,
          appliedSuggestions: result.appliedSuggestions,
          directorReview: result.directorReview,
          mode: rewriteMode,
          imagination: imaginationLevel,
          group: activeGroup.name
        },
        createdAt: Date.now()
      };
      
      // Store in storage
      const existingHistory = JSON.parse(localStorage.getItem('litera_job_history') || '[]');
      localStorage.setItem('litera_job_history', JSON.stringify([historyItem, ...existingHistory]));

      addToast('success', 'La reescritura ha sido certificada por el Director Editorial');
    } catch (err) {
      clearInterval(stepInterval);
      console.error(err);
      addToast('error', 'El Director Editorial ha detectado un error al coordinar la mesa redonda.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleApplyRewrite = () => {
    if (!rewrittenResult) return;
    if (confirm('¿Quieres sustituir el contenido de tu borrador actual con el texto reescrito? Se guardará una copia del anterior en tu Historial.')) {
      onUpdate({
        ...manuscript,
        content: rewrittenResult.rewrittenText,
        title: `${manuscript.title} (Reescrito)`
      });
      addToast('success', 'Borrador actualizado con el texto reescrito');
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-[#f8f6f2] overflow-hidden">
      
      {/* Top Banner */}
      <div className="p-8 border-b border-gray-200 bg-white flex justify-between items-center shrink-0 shadow-sm z-10">
        <div>
          <h2 className="text-3xl font-brand font-black text-brand-900 mb-1 flex items-center gap-3">
            <Wand2 className="text-indigo-600 animate-pulse" size={28} /> Departamento de Reescritura Élite
          </h2>
          <p className="text-gray-500 text-sm flex items-center gap-2 uppercase tracking-widest font-bold">
            <Award size={14} className="text-accent-500 animate-bounce" /> Escritores Ilustres coordinados por el Director Editorial
          </p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
        <div className="max-w-7xl mx-auto space-y-8">
          
          {/* Main Dashboard Layout */}
          {!rewrittenResult && !isProcessing && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              
              {/* Left Column: Config Panel */}
              <div className="lg:col-span-5 space-y-6">
                
                {/* Suggestions Input */}
                <div className="bg-white p-6 rounded-3xl border border-gray-200/60 shadow-xl relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-full h-1 bg-brand-900"></div>
                  <h3 className="text-xs font-black uppercase tracking-widest text-gray-400 mb-3 flex items-center gap-2">
                    Sugerencias Editoriales a Implementar
                  </h3>
                  <p className="text-[10px] text-gray-400 mb-4 font-serif leading-tight">
                    El equipo literario estudiará minuciosamente tus indicaciones para esculpir el texto.
                  </p>
                  <textarea
                    value={suggestions}
                    onChange={(e) => setSuggestions(e.target.value)}
                    rows={4}
                    className="w-full p-4 bg-[#f9f9f9] rounded-2xl text-sm border border-gray-100 focus:border-brand-800 focus:ring-1 focus:ring-brand-800 outline-none font-serif text-gray-700 resize-none leading-relaxed"
                    placeholder="Instrucciones del editor para moldear la prosa..."
                  />
                </div>

                {/* Imagination and Mode Controller */}
                <div className="bg-white p-6 rounded-3xl border border-gray-200/60 shadow-xl relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-full h-1 bg-accent-500"></div>
                  
                  {/* Mode Toggles */}
                  <h3 className="text-xs font-black uppercase tracking-widest text-gray-400 mb-4">
                    Filosofía de Reescritura
                  </h3>
                  <div className="grid grid-cols-2 gap-3 mb-6">
                    <button
                      type="button"
                      onClick={() => setRewriteMode('preserve')}
                      className={`p-4 rounded-2xl border-2 text-left transition-all ${
                        rewriteMode === 'preserve'
                          ? 'border-brand-900 bg-brand-50/20 text-brand-950'
                          : 'border-gray-100 bg-gray-50/50 text-gray-500 hover:border-gray-200'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="font-bold text-xs">Preservadora</span>
                        {rewriteMode === 'preserve' && <ShieldCheck size={14} className="text-brand-900" />}
                      </div>
                      <p className="text-[9px] text-gray-400 leading-normal font-serif">
                        Corrige gramática, estilo y ritmo manteniendo intactos la trama y la voz original del autor.
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => setRewriteMode('premium')}
                      className={`p-4 rounded-2xl border-2 text-left transition-all ${
                        rewriteMode === 'premium'
                          ? 'border-brand-900 bg-brand-50/20 text-brand-950'
                          : 'border-gray-100 bg-gray-50/50 text-gray-500 hover:border-gray-200'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="font-bold text-xs">Máximo Nivel</span>
                        {rewriteMode === 'premium' && <Sparkles size={14} className="text-brand-900" />}
                      </div>
                      <p className="text-[9px] text-gray-400 leading-normal font-serif">
                        Saca a relucir todo el potencial lírico del fragmento con metáforas sublimes y vocabulario regio.
                      </p>
                    </button>
                  </div>

                  {/* Imagination dial */}
                  <div className="pb-2">
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-xs font-bold text-gray-500 uppercase tracking-wide flex items-center gap-1.5">
                        <Sliders size={13} /> Nivel de Imaginación
                      </span>
                      <span className={`text-[11px] font-black px-2 py-0.5 rounded-full ${
                        imaginationLevel < 0.3 ? 'bg-blue-50 text-blue-700' :
                        imaginationLevel <= 0.55 ? 'bg-emerald-50 text-emerald-700 font-black' : 'bg-amber-50 text-amber-700'
                      }`}>
                        {imaginationLevel === 0.45 ? '0.45 - RECOMENDADO' : imaginationLevel}
                      </span>
                    </div>

                    <input
                      type="range"
                      min="0.2"
                      max="0.70"
                      step="0.05"
                      value={imaginationLevel}
                      onChange={(e) => setImaginationLevel(parseFloat(e.target.value))}
                      className="w-full accent-brand-900 h-1.5 bg-gray-100 rounded-lg cursor-pointer"
                    />

                    <div className="flex justify-between text-[9px] text-gray-400 font-serif mt-2 leading-tight">
                      <span>Fidelidad Absoluta (0.2)</span>
                      <span className="text-emerald-600 font-bold">Rango Óptimo (0.4 - 0.5)</span>
                      <span>Extrema Creatividad (0.7)</span>
                    </div>

                    <div className="mt-4 p-3 bg-emerald-50/30 border border-emerald-100/50 rounded-xl text-[10px] text-emerald-800 leading-relaxed font-serif flex gap-2">
                      <AlertCircle size={14} className="shrink-0 text-emerald-600 mt-0.5" />
                      <span>
                        <strong>Control de Distorsión:</strong> Mantener la imaginación en un nivel óptimo (0.4 - 0.5) asegura que se perfeccione la calidad estética del cuento **sin desvirtuar ni alterar las ideas ni la trama original**.
                      </span>
                    </div>
                  </div>

                </div>

                {/* Execute Button */}
                <button
                  onClick={handleRewrite}
                  className="w-full py-4 bg-brand-900 hover:bg-black text-white rounded-3xl font-brand font-bold uppercase tracking-widest flex justify-center items-center gap-3 transition-all shadow-xl hover:-translate-y-0.5 active:scale-95"
                >
                  <Wand2 size={18} />
                  <span>Convocar Mesa Redonda</span>
                </button>

              </div>

              {/* Right Column: Literary Panel of Experts */}
              <div className="lg:col-span-7 space-y-6">
                
                {/* Group Selector Tab Bar */}
                <div className="bg-white p-4 rounded-3xl border border-gray-200/60 shadow-xl flex flex-wrap gap-2">
                  {WRITER_GROUPS.map((group) => (
                    <button
                      key={group.id}
                      onClick={() => {
                        setSelectedGroupId(group.id);
                        addToast('info', `Seleccionado: ${group.name}`);
                      }}
                      className={`flex-1 min-w-[120px] py-2.5 px-4 rounded-2xl text-xs font-brand font-bold uppercase tracking-wider transition-all text-center ${
                        selectedGroupId === group.id
                          ? 'bg-brand-900 text-white shadow-md'
                          : 'bg-[#faf9f6] text-gray-500 hover:bg-gray-100'
                      }`}
                    >
                      {group.name}
                    </button>
                  ))}
                </div>

                <div className="bg-white p-6 rounded-3xl border border-gray-200/60 shadow-xl relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-full h-1 bg-indigo-500"></div>
                  
                  <div className="flex items-center gap-3 mb-6">
                    <PenTool size={20} className="text-indigo-600" />
                    <div>
                      <h3 className="text-xs font-black uppercase tracking-widest text-gray-400">
                        Mesa Redonda: {activeGroup.name}
                      </h3>
                      <p className="text-[10px] text-gray-400 font-serif mt-0.5">
                        {activeGroup.description}
                      </p>
                    </div>
                  </div>

                  {/* Grid of Writers */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {activeGroup.writers.map((writer, index) => (
                      <div 
                        key={index} 
                        className="p-5 border border-gray-100 rounded-2xl hover:bg-[#faf9f6]/30 transition-colors flex gap-4 animate-in fade-in duration-300"
                      >
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center font-serif font-black border text-lg shrink-0 ${writer.avatarColor}`}>
                          {writer.name.split(' ')[0][0]}
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5 mb-1">
                            <h4 className="font-brand font-black text-sm text-brand-900">{writer.name}</h4>
                          </div>
                          <span className="inline-block text-[9px] uppercase tracking-widest font-black bg-[#f1f0ec] text-gray-500 px-2 py-0.5 rounded-full mb-2">
                            {writer.role}
                          </span>
                          <p className="text-[10px] text-gray-400 font-serif leading-relaxed">
                            {writer.bio}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="mt-6 pt-5 border-t border-gray-100 flex items-center gap-4 text-gray-400">
                    <div className="w-10 h-10 rounded-2xl bg-indigo-50 flex items-center justify-center text-indigo-600 shrink-0">
                      <Award size={20} />
                    </div>
                    <div className="text-xs leading-normal font-serif">
                      <strong className="text-gray-800 font-bold font-brand">Supervisión Editorial:</strong> Toda reescritura es validada y pulida por el **Director Editorial** para certificar que cumple con los máximos criterios de elegancia y respeto a tu historia.
                    </div>
                  </div>

                </div>

              </div>

            </div>
          )}

          {/* Stepper Orchestration Loading Screens */}
          {isProcessing && (
            <div className="max-w-2xl mx-auto bg-white p-8 md:p-12 rounded-3xl border border-gray-200/60 shadow-2xl text-center space-y-8 animate-in fade-in zoom-in-95 duration-500">
              <div className="relative w-20 h-20 mx-auto">
                <div className="absolute inset-0 border-4 border-indigo-100 rounded-full"></div>
                <div className="absolute inset-0 border-4 border-indigo-600 rounded-full border-t-transparent animate-spin"></div>
                <div className="absolute inset-0 flex items-center justify-center text-indigo-600 font-brand font-bold">
                  <Wand2 size={32} className="animate-pulse" />
                </div>
              </div>

              <div>
                <h3 className="font-brand font-black text-xl text-brand-900 tracking-wide">Orquestando Mesa de Reescritura</h3>
                <p className="text-xs text-gray-400 font-serif italic mt-1">El Director Editorial está coordinando a los escritores...</p>
              </div>

              {/* Progress Steps Visualizer */}
              <div className="space-y-4 max-w-md mx-auto text-left border border-gray-50 bg-gray-50/50 p-6 rounded-2xl">
                {steps.map((step, idx) => (
                  <div key={idx} className="flex items-center gap-3">
                    <div className="shrink-0">
                      {progressStep > idx ? (
                        <CheckCircle2 size={16} className="text-emerald-600" />
                      ) : progressStep === idx ? (
                        <Loader2 size={16} className="text-indigo-600 animate-spin" />
                      ) : (
                        <div className="w-4 h-4 rounded-full border border-gray-300"></div>
                      )}
                    </div>
                    <span className={`text-xs font-semibold ${
                      progressStep > idx ? 'text-gray-400 line-through' :
                      progressStep === idx ? 'text-indigo-600 font-bold' : 'text-gray-300'
                    }`}>
                      {step}
                    </span>
                  </div>
                ))}
              </div>

              <p className="text-[10px] text-gray-400 font-serif leading-relaxed italic max-w-sm mx-auto">
                "La literatura no es otra cosa que un diálogo guiado por la perfección." 
                <br />— Jorge Luis Borges
              </p>
            </div>
          )}

          {/* Side-by-Side Results & Director's Critique Report */}
          {rewrittenResult && !isProcessing && (
            <div className="space-y-8 animate-in slide-in-from-bottom-6 duration-700">
              
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                
                {/* Original Text Box */}
                <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-md flex flex-col min-h-[480px]">
                  <div className="flex justify-between items-center mb-4 pb-3 border-b border-gray-50">
                    <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">
                      Borrador Original
                    </span>
                    <span className="text-[10px] font-mono text-gray-400">
                      {manuscript.content.split(/\s+/).filter(Boolean).length} palabras
                    </span>
                  </div>
                  
                  <div className="flex-1 text-sm font-serif leading-relaxed text-gray-400 overflow-y-auto pr-2 custom-scrollbar select-none">
                    {manuscript.content}
                  </div>
                </div>

                {/* Rewritten Text Box */}
                <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-xl flex flex-col min-h-[480px] relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-full h-1 bg-emerald-500"></div>
                  
                  <div className="flex justify-between items-center mb-4 pb-3 border-b border-gray-50">
                    <span className="text-[10px] font-black uppercase tracking-widest text-emerald-600 flex items-center gap-1">
                      <CheckCircle2 size={12} /> Obra Esculpida Certificada
                    </span>
                    <span className="text-[10px] font-mono text-gray-400">
                      {rewrittenResult.rewrittenText.split(/\s+/).filter(Boolean).length} palabras
                    </span>
                  </div>

                  <div className="flex-1 text-sm font-serif leading-relaxed text-gray-800 overflow-y-auto pr-2 custom-scrollbar whitespace-pre-wrap">
                    {rewrittenResult.rewrittenText}
                  </div>

                  {/* Actions Bar */}
                  <div className="mt-4 pt-3 border-t border-gray-50 flex justify-between items-center">
                    <button
                      onClick={handleApplyRewrite}
                      className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-brand font-bold uppercase tracking-widest text-[10px] rounded-xl transition-all shadow-md active:scale-95"
                    >
                      Aplicar al Manuscrito Principal
                    </button>

                    <button
                      onClick={() => {
                        setRewrittenResult(null);
                        addToast('info', 'Parámetros restablecidos para nueva revisión');
                      }}
                      className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-600 font-brand font-bold uppercase tracking-widest text-[10px] rounded-xl transition-all"
                    >
                      Orquestar Nueva Revisión
                    </button>
                  </div>
                </div>

              </div>

              {/* Suggestions Applied and Director's Certificate Note */}
              <div className="bg-white p-8 rounded-3xl border border-gray-200/60 shadow-xl grid grid-cols-1 md:grid-cols-3 gap-8 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-1 bg-brand-900 h-full"></div>
                
                {/* Director's Feedback */}
                <div className="md:col-span-2 space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-brand-900 text-white flex items-center justify-center font-serif font-black text-base shadow-sm">
                      D
                    </div>
                    <div>
                      <h4 className="font-brand font-black text-sm text-brand-900">Informe del Director Editorial</h4>
                      <p className="text-[9px] text-gray-400 uppercase tracking-widest font-bold">Certificado de Excelencia de la Obra</p>
                    </div>
                  </div>

                  <p className="text-xs font-serif leading-relaxed text-gray-700 italic bg-[#faf9f6] p-4 rounded-2xl border border-gray-100">
                    "{rewrittenResult.directorReview}"
                  </p>
                </div>

                {/* Applied Corrections List */}
                <div className="space-y-4">
                  <h4 className="text-xs font-black uppercase tracking-widest text-gray-400">Correcciones Aplicadas</h4>
                  
                  <div className="space-y-3">
                    {rewrittenResult.appliedSuggestions.map((sug, i) => (
                      <div key={i} className="flex gap-2.5 items-start">
                        <CheckCircle2 size={14} className="text-emerald-600 shrink-0 mt-0.5" />
                        <span className="text-[11px] text-gray-600 font-serif leading-normal">{sug}</span>
                      </div>
                    ))}
                  </div>
                </div>

              </div>

              {/* Text-To-Speech Play actions bar for the entire rewritten text */}
              <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm">
                <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2">Escuchar texto reescrito en audio</p>
                <ResponseActions 
                  text={rewrittenResult.rewrittenText} 
                  title={`Reescritura Certificada - ${manuscript.title}`} 
                />
              </div>

            </div>
          )}

        </div>
      </div>

    </div>
  );
};

export default RewriterDepartment;
