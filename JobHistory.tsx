import React, { useState, useEffect } from 'react';
import { History, Calendar, Trash2, BookOpen, Sparkles, Languages, HelpCircle, ArrowRight, TrendingUp } from 'lucide-react';
import { JobHistoryItem } from '../types';
import * as storage from '../services/storageService';
import ResponseActions from './ResponseActions';

interface Props {
  onSelectManuscript: (id: string) => void;
  onChangeView: (view: any) => void;
}

const JobHistory: React.FC<Props> = ({ onSelectManuscript, onChangeView }) => {
  const [historyList, setHistoryList] = useState<JobHistoryItem[]>([]);
  const [selectedJob, setSelectedJob] = useState<JobHistoryItem | null>(null);

  useEffect(() => {
    setHistoryList(storage.loadJobHistory());
  }, []);

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm('¿Eliminar este trabajo del historial permanentemente?')) {
      storage.deleteJobHistoryItem(id);
      const updated = storage.loadJobHistory();
      setHistoryList(updated);
      if (selectedJob?.id === id) {
        setSelectedJob(null);
      }
    }
  };

  const handleClearAll = () => {
    if (confirm('¿Quieres vaciar TODO tu historial de trabajos? Esta acción no se puede deshacer.')) {
      localStorage.removeItem('litera_job_history');
      setHistoryList([]);
      setSelectedJob(null);
    }
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString('es-ES', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getBadgeStyle = (type: string) => {
    switch (type) {
      case 'EDITORIAL_ANALYSIS':
        return { bg: 'bg-purple-100 border-purple-200', text: 'text-purple-700', label: 'Informe Editorial' };
      case 'KDP_MARKET_PLAN':
        return { bg: 'bg-emerald-100 border-emerald-200', text: 'text-emerald-700', label: 'Plan Amazon KDP' };
      case 'TRANSLATION':
        return { bg: 'bg-indigo-100 border-indigo-200', text: 'text-indigo-700', label: 'Traducción Literaria' };
      case 'ART_DOSSIER':
        return { bg: 'bg-amber-100 border-amber-200', text: 'text-amber-700', label: 'Estudio de Arte' };
      default:
        return { bg: 'bg-gray-100 border-gray-200', text: 'text-gray-700', label: 'Trabajo IA' };
    }
  };

  // Turn JSON data or report text into clean readable string for ResponseActions to download/copy
  const getJobStringRepresentation = (job: JobHistoryItem): string => {
    if (typeof job.data === 'string') return job.data;
    
    if (job.type === 'KDP_MARKET_PLAN') {
      const p = job.data;
      return `TÍTULO COMERCIAL RECOMENDADO: ${p.seoTitle}\nSUBTÍTULO RECOMENDADO: ${p.seoSubtitle}\n\n7 PALABRAS CLAVE DE ORO (AMAZON SEO):\n${p.keywords.map((k: string, i: number) => `${i+1}. ${k}`).join('\n')}\n\nCATEGORÍAS RECOMENDADAS:\n${p.recommendedCategories.join('\n')}\n\nESTRATEGIA DE PRECIOS:\n${p.pricingStrategy}\n\nSINOPSIS COMERCIAL (REDACCIÓN AIDA):\n${p.salesDescription}\n\nVENTAJA COMPETITIVA:\n${p.competitiveEdge}\n\nHOJA DE RUTA DE LANZAMIENTO:\n${p.launchRoadmap.map((r: string, i: number) => `- ${r}`).join('\n')}`;
    }

    if (job.type === 'ART_DOSSIER') {
      const d = job.data;
      return `ESTILO RECOMENDADO: ${d.recommendedStyle}\nJUSTIFICACIÓN DE LA PROPUESTA:\n${d.styleRationale}\n\nPALETA DE COLORES RECOMENDADA:\n${d.colorPalette.map((c: any) => `${c.name}: ${c.hex}`).join('\n')}\n\nDIRECTRICES VISUALES Y COHERENCIA:\n${d.visualDirectives}\n\nPROMPTS SECUENCIALES COHERENTES:\n${d.cohesivePrompts.map((p: any, i: number) => `\n[Escena ${i+1}: ${p.sceneName}]\nPrompt IA: ${p.promptText}`).join('\n')}`;
    }

    if (job.type === 'EDITORIAL_ANALYSIS') {
      const a = job.data;
      return `CRÍTICA LITERARIA:\n${a.literaryCritique}\n\nDISEÑO Y MAQUETACIÓN:\n${a.layoutAdvice}\n\nRECOMENDACIÓN ILUSTRACIÓN:\n${a.illustrationSuggestions}\n\nPOTENCIAL COMERCIAL:\n${a.commercialPotential}`;
    }

    return JSON.stringify(job.data, null, 2);
  };

  return (
    <div className="flex h-full bg-[#f4f3ef] overflow-hidden">
      {/* Master List of Jobs */}
      <div className="w-full md:w-96 bg-white border-r border-gray-200 flex flex-col shrink-0">
        <div className="p-6 border-b border-gray-200 flex justify-between items-center bg-gray-50/50">
          <div>
            <h2 className="text-2xl font-brand font-bold text-brand-900 mb-1 flex items-center gap-2">
              <History size={20} className="text-accent-500" /> Historial
            </h2>
            <p className="text-xs text-gray-400">Tus auditorías y traducciones guardadas.</p>
          </div>
          {historyList.length > 0 && (
            <button 
              onClick={handleClearAll}
              className="text-xs text-red-500 hover:text-red-700 font-bold uppercase tracking-wider flex items-center gap-1 hover:bg-red-50 p-1.5 rounded transition-all"
              title="Borrar todo el historial"
            >
              <Trash2 size={13} /> Limpiar
            </button>
          )}
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3 custom-scrollbar">
          {historyList.length === 0 ? (
            <div className="text-center py-20 text-gray-400">
              <History size={48} className="mx-auto text-gray-200 mb-4 animate-pulse" />
              <p className="font-brand font-semibold text-xs tracking-widest uppercase">Historial Vacío</p>
              <p className="text-[11px] mt-1 text-gray-400">Los análisis literarios, traducciones y planes de venta de KDP aparecerán aquí.</p>
            </div>
          ) : (
            historyList.map((job) => {
              const badge = getBadgeStyle(job.type);
              const isSelected = selectedJob?.id === job.id;
              return (
                <div
                  key={job.id}
                  onClick={() => setSelectedJob(job)}
                  className={`p-4 rounded-xl border-2 transition-all cursor-pointer relative group ${
                    isSelected 
                      ? 'border-brand-900 bg-gray-50 shadow-md' 
                      : 'border-gray-100 hover:border-gray-200 bg-white hover:shadow-sm'
                  }`}
                >
                  <div className="flex justify-between items-start mb-2">
                    <span className={`text-[10px] font-black border uppercase tracking-wider px-2 py-0.5 rounded-full ${badge.bg} ${badge.text}`}>
                      {badge.label}
                    </span>
                    <button
                      onClick={(e) => handleDelete(job.id, e)}
                      className="text-gray-300 hover:text-red-500 p-1 rounded hover:bg-gray-100 transition-colors"
                      title="Eliminar este registro"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>

                  <h4 className="font-serif font-bold text-gray-800 text-sm truncate mb-1">{job.title}</h4>
                  <div className="text-[10px] text-gray-400 font-medium mb-2 truncate">Doc: {job.manuscriptTitle}</div>

                  <div className="flex items-center gap-1.5 text-[10px] text-gray-400 font-mono">
                    <Calendar size={11} />
                    <span>{formatDate(job.createdAt)}</span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Expanded Detail Workspace */}
      <div className="flex-1 overflow-y-auto p-8 flex justify-center custom-scrollbar">
        {selectedJob ? (
          <div className="w-full max-w-3xl bg-white rounded-3xl border border-gray-200 shadow-xl overflow-hidden self-start animate-in fade-in slide-in-from-bottom-6 duration-300">
            {/* Header banner */}
            <div className="p-8 border-b border-gray-100 bg-gray-50/70 flex justify-between items-start">
              <div>
                <span className={`text-xs font-black border uppercase tracking-widest px-3 py-1 rounded-full ${getBadgeStyle(selectedJob.type).bg} ${getBadgeStyle(selectedJob.type).text} inline-block mb-3`}>
                  {getBadgeStyle(selectedJob.type).label}
                </span>
                <h3 className="text-3xl font-serif text-brand-900 font-bold mb-1">{selectedJob.title}</h3>
                <p className="text-xs text-gray-400 font-serif italic">Manuscrito de origen: <span className="font-bold">{selectedJob.manuscriptTitle}</span></p>
              </div>
              <div className="text-right text-xs text-gray-400 font-mono">
                <div>{formatDate(selectedJob.createdAt)}</div>
                <button
                  onClick={() => {
                    onSelectManuscript(selectedJob.manuscriptId);
                    onChangeView('EDITOR');
                  }}
                  className="mt-4 px-3 py-1.5 bg-brand-900 text-white rounded-lg font-bold uppercase tracking-wider text-[10px] hover:bg-black transition-all shadow-md flex items-center gap-1"
                >
                  Cargar Proyecto <ArrowRight size={10} />
                </button>
              </div>
            </div>

            {/* Content Details */}
            <div className="p-8">
              {selectedJob.type === 'TRANSLATION' && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <h4 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-2">Original</h4>
                      <div className="p-4 bg-gray-50 border border-gray-100 rounded-xl text-sm text-gray-600 font-serif leading-relaxed max-h-96 overflow-y-auto whitespace-pre-wrap">
                        {selectedJob.data.sourceText}
                      </div>
                    </div>
                    <div>
                      <h4 className="text-xs font-black text-indigo-500 uppercase tracking-widest mb-2 flex items-center gap-1">
                        <Languages size={14} /> Traducido ({selectedJob.data.language})
                      </h4>
                      <div className="p-4 bg-indigo-50/40 border border-indigo-100 rounded-xl text-sm text-gray-800 font-serif leading-relaxed max-h-96 overflow-y-auto whitespace-pre-wrap">
                        {selectedJob.data.translatedText}
                      </div>
                    </div>
                  </div>
                  <div className="text-xs text-gray-400 italic">
                    Registro de voz: <span className="font-bold text-gray-600">{selectedJob.data.registerType}</span>
                  </div>
                </div>
              )}

              {selectedJob.type === 'KDP_MARKET_PLAN' && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <div className="p-5 bg-emerald-50/50 border border-emerald-100 rounded-2xl">
                        <h4 className="text-xs font-black text-emerald-800 uppercase tracking-widest mb-1">Título Optimizado para Amazon</h4>
                        <p className="font-serif font-bold text-lg text-brand-900 mb-2">{selectedJob.data.seoTitle}</p>
                        <h4 className="text-xs font-black text-emerald-800 uppercase tracking-widest mb-1">Subtítulo de Alta Conversión</h4>
                        <p className="font-sans text-sm text-gray-600 leading-relaxed">{selectedJob.data.seoSubtitle}</p>
                      </div>

                      <div className="p-5 bg-white border border-gray-100 rounded-2xl shadow-sm">
                        <h4 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-3 flex items-center gap-1.5">
                          <TrendingUp size={14} className="text-accent-500" /> 7 Palabras Clave de Oro (Amazon SEO)
                        </h4>
                        <div className="flex flex-wrap gap-2">
                          {selectedJob.data.keywords.map((k: string, idx: number) => (
                            <span key={idx} className="bg-gray-100 text-gray-700 font-mono text-xs font-semibold px-3 py-1 rounded-full border border-gray-200">
                              {k}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="p-5 bg-white border border-gray-100 rounded-2xl shadow-sm">
                        <h4 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-3">Categorías Bestseller Recomendadas</h4>
                        <ul className="space-y-2">
                          {selectedJob.data.recommendedCategories.map((c: string, idx: number) => (
                            <li key={idx} className="text-xs text-gray-600 flex items-start gap-2 leading-relaxed">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5"></span>
                              <span>{c}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div className="p-5 bg-white border border-gray-100 rounded-2xl shadow-sm">
                        <h4 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-2">Estrategia de Precios KDP</h4>
                        <p className="text-xs text-gray-600 leading-relaxed whitespace-pre-line">{selectedJob.data.pricingStrategy}</p>
                      </div>

                      <div className="p-5 bg-white border border-gray-100 rounded-2xl shadow-sm">
                        <h4 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-2">Sinopsis de Ventas (Copywriting AIDA)</h4>
                        <div className="text-xs text-gray-700 leading-relaxed whitespace-pre-line font-serif max-h-64 overflow-y-auto p-3 bg-gray-50/50 rounded-lg">
                          {selectedJob.data.salesDescription}
                        </div>
                      </div>

                      <div className="p-5 bg-white border border-gray-100 rounded-2xl shadow-sm">
                        <h4 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-2">Ventaja Competitiva y Diferenciación</h4>
                        <p className="text-xs text-gray-600 leading-relaxed">{selectedJob.data.competitiveEdge}</p>
                      </div>
                    </div>
                  </div>

                  <div className="p-5 bg-brand-900 text-white rounded-2xl">
                    <h4 className="text-xs font-black text-accent-500 uppercase tracking-widest mb-3">Hoja de Ruta del Lanzamiento</h4>
                    <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                      {selectedJob.data.launchRoadmap.map((step: string, idx: number) => (
                        <div key={idx} className="p-3 bg-brand-800 rounded-xl border border-brand-700 relative">
                          <div className="absolute -top-2 -left-2 w-6 h-6 bg-accent-500 rounded-full flex items-center justify-center font-bold text-[10px] text-white">
                            {idx + 1}
                          </div>
                          <p className="text-[10px] text-gray-300 leading-relaxed pt-2">{step}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {selectedJob.type === 'ART_DOSSIER' && (
                <div className="space-y-6">
                  <div className="p-6 bg-amber-50/50 border border-amber-100 rounded-2xl">
                    <h4 className="text-xs font-black text-amber-800 uppercase tracking-widest mb-1">Estilo Artístico Recomendado</h4>
                    <p className="font-serif font-bold text-xl text-brand-900 mb-2">{selectedJob.data.recommendedStyle}</p>
                    <p className="text-sm text-gray-600 leading-relaxed">{selectedJob.data.styleRationale}</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="p-5 bg-white border border-gray-100 rounded-2xl shadow-sm">
                      <h4 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-4">Paleta Cromática</h4>
                      <div className="grid grid-cols-4 gap-3">
                        {selectedJob.data.colorPalette.map((color: any, idx: number) => (
                          <div key={idx} className="text-center">
                            <div className="h-16 rounded-xl shadow-inner mb-2 border border-gray-100" style={{ backgroundColor: color.hex }}></div>
                            <span className="block text-[10px] font-bold text-gray-800 truncate">{color.name}</span>
                            <span className="block text-[8px] font-mono text-gray-400">{color.hex}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="p-5 bg-white border border-gray-100 rounded-2xl shadow-sm">
                      <h4 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-2">Directrices de Coherencia e Iluminación</h4>
                      <p className="text-xs text-gray-600 leading-relaxed whitespace-pre-line">{selectedJob.data.visualDirectives}</p>
                    </div>
                  </div>

                  <div>
                    <h4 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-3">Secuenciador de Prompts de Escena</h4>
                    <div className="space-y-3">
                      {selectedJob.data.cohesivePrompts.map((p: any, idx: number) => (
                        <div key={idx} className="p-4 bg-gray-50 border border-gray-100 rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
                          <div className="max-w-xl">
                            <h5 className="text-xs font-bold text-gray-800 mb-1">{idx+1}. {p.sceneName}</h5>
                            <p className="text-[11px] text-gray-500 font-mono bg-white p-2.5 rounded border border-gray-200 leading-normal">{p.promptText}</p>
                          </div>
                          <button
                            onClick={() => {
                              navigator.clipboard.writeText(p.promptText);
                              alert("¡Prompt copiado para usar en el Generador Artístico!");
                            }}
                            className="shrink-0 px-3 py-1.5 bg-brand-900 text-white rounded-lg text-[10px] font-bold uppercase tracking-wider hover:bg-black transition-all"
                          >
                            Copiar Prompt
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {selectedJob.type === 'EDITORIAL_ANALYSIS' && (
                <div className="space-y-6">
                  <div className="p-5 bg-purple-50/50 border border-purple-100 rounded-2xl flex items-center justify-between">
                    <div>
                      <h4 className="text-xs font-black text-purple-800 uppercase tracking-widest">Puntuación de Calidad General</h4>
                      <p className="text-xs text-gray-400">Generado por Gemini tras estudiar la estructura de la obra.</p>
                    </div>
                    <span className="text-4xl font-black text-purple-700">{selectedJob.data.overallScore || selectedJob.data.score}/100</span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="p-5 bg-white border border-gray-100 rounded-2xl shadow-sm">
                      <h4 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-2">Crítica Literaria</h4>
                      <p className="text-xs text-gray-600 leading-relaxed whitespace-pre-line font-serif">{selectedJob.data.literaryCritique}</p>
                    </div>

                    <div className="p-5 bg-white border border-gray-100 rounded-2xl shadow-sm">
                      <h4 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-2">Consejos de Maquetación y Formato</h4>
                      <p className="text-xs text-gray-600 leading-relaxed whitespace-pre-line">{selectedJob.data.layoutAdvice}</p>
                    </div>

                    <div className="p-5 bg-white border border-gray-100 rounded-2xl shadow-sm">
                      <h4 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-2">Directrices para la Ilustración</h4>
                      <p className="text-xs text-gray-600 leading-relaxed whitespace-pre-line">{selectedJob.data.illustrationSuggestions}</p>
                    </div>

                    <div className="p-5 bg-white border border-gray-100 rounded-2xl shadow-sm">
                      <h4 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-2">Potencial en el Mercado Comercial</h4>
                      <p className="text-xs text-gray-600 leading-relaxed whitespace-pre-line">{selectedJob.data.commercialPotential}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Universal Actions Bar - Copy, Share, Download, Listen (Speech Synthesis) */}
            <div className="p-6 bg-gray-50 border-t border-gray-100">
              <ResponseActions 
                text={getJobStringRepresentation(selectedJob)} 
                title={selectedJob.title} 
              />
            </div>
          </div>
        ) : (
          <div className="text-center py-24 text-gray-400 self-center">
            <BookOpen size={64} className="mx-auto text-gray-200 mb-4 animate-bounce" />
            <h3 className="font-brand font-bold text-lg text-brand-900 tracking-wider uppercase mb-1">Visualizador de Informes</h3>
            <p className="text-xs text-gray-400">Selecciona cualquier trabajo de tu historial en la columna izquierda para leerlo.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default JobHistory;
