import React, { useState } from 'react';
import { Languages, Loader2, RefreshCw, Clipboard, Check, Volume2, Sparkles, BookOpen } from 'lucide-react';
import { Manuscript, TranslationJob } from '../types';
import * as GeminiService from '../services/geminiService';
import * as storage from '../services/storageService';
import ResponseActions from './ResponseActions';

interface Props {
  manuscript: Manuscript;
  onUpdate: (m: Manuscript) => void;
  addToast: (type: 'success' | 'error' | 'info', msg: string) => void;
}

const LANGUAGES = [
  { code: 'en-US', name: 'Inglés (EE.UU. / Reino Unido)' },
  { code: 'fr-FR', name: 'Francés (Parisino / Canadiense)' },
  { code: 'ca-ES', name: 'Catalán (Català)' },
  { code: 'de-DE', name: 'Alemán (Estándar Hochdeutsch)' },
  { code: 'it-IT', name: 'Italiano (Elegante Toscano)' },
  { code: 'pt-BR', name: 'Portugués (Brasileño / Europeo)' },
  { code: 'ja-JP', name: 'Japonés (Respetuoso / Cotidiano)' },
  { code: 'es-ES', name: 'Español (Castellano / Latinoamericano)' },
];

const REGISTERS = [
  { id: 'Literario Poético', name: 'Literario / Poético', desc: 'Preserva metáforas líricas, musicalidad y cadencia lírica.' },
  { id: 'Académico / Formal', name: 'Académico / Formal', desc: 'Sintaxis refinada, tono respetuoso e institucional.' },
  { id: 'Coloquial / Urbano', name: 'Coloquial / Urbano', desc: 'Adapta modismos nativos, lenguaje callejero y espontaneidad.' },
  { id: 'Infantil / Fantasía', name: 'Infantil / Fantasía', desc: 'Palabras sencillas, tono mágico, tierno y fácil de leer.' },
];

const ProfessionalTranslator: React.FC<Props> = ({ manuscript, onUpdate, addToast }) => {
  const [targetLang, setTargetLang] = useState('en-US');
  const [registerType, setRegisterType] = useState('Literario Poético');
  const [customText, setCustomText] = useState('');
  const [isTranslating, setIsTranslating] = useState(false);
  const [translationResult, setTranslationResult] = useState('');
  const [isCopied, setIsCopied] = useState(false);

  const getActiveText = () => {
    return customText || manuscript.content;
  };

  const handleTranslate = async () => {
    const textToTranslate = getActiveText();
    if (!textToTranslate || textToTranslate.trim().length < 5) {
      addToast('error', 'Por favor escribe o carga un texto para traducir.');
      return;
    }

    setIsTranslating(true);
    try {
      const selectedLanguageName = LANGUAGES.find(l => l.code === targetLang)?.name || targetLang;
      const resultText = await GeminiService.translateProfessional(textToTranslate, selectedLanguageName, registerType);
      setTranslationResult(resultText);

      // Save translation to manuscript record
      const newJob: TranslationJob = {
        id: crypto.randomUUID(),
        sourceText: textToTranslate.substring(0, 500) + '...',
        translatedText: resultText,
        language: selectedLanguageName,
        registerType: registerType,
        createdAt: Date.now()
      };
      
      const currentTranslations = manuscript.translations || [];
      onUpdate({
        ...manuscript,
        translations: [newJob, ...currentTranslations]
      });

      // Save to global Job History
      storage.saveJobHistoryItem({
        id: newJob.id,
        manuscriptId: manuscript.id,
        manuscriptTitle: manuscript.title,
        type: 'TRANSLATION',
        title: `Traducción al ${selectedLanguageName.split(' ')[0]} (${registerType})`,
        summary: `Traducción estilística de un fragmento de ${textToTranslate.split(/\s+/).length} palabras.`,
        data: {
          sourceText: textToTranslate,
          translatedText: resultText,
          language: selectedLanguageName,
          registerType: registerType,
        },
        createdAt: Date.now()
      });

      addToast('success', 'Traducción completada y guardada en el historial');
    } catch (err) {
      console.error(err);
      addToast('error', 'Error en la conexión del traductor');
    } finally {
      setIsTranslating(false);
    }
  };

  const handleApplyToManuscript = () => {
    if (!translationResult) return;
    if (confirm('¿Quieres reemplazar tu borrador actual con el texto traducido?')) {
      onUpdate({
        ...manuscript,
        content: translationResult,
        title: `${manuscript.title} (${LANGUAGES.find(l => l.code === targetLang)?.name.split(' ')[0]})`
      });
      addToast('success', 'Texto traducido aplicado como manuscrito principal');
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#faf9f6] overflow-hidden">
      {/* Top Header */}
      <div className="p-8 border-b border-gray-200 bg-white flex justify-between items-center shrink-0">
        <div>
          <h2 className="text-3xl font-brand font-bold text-brand-900 mb-1 flex items-center gap-3">
            <Languages className="text-indigo-600 animate-pulse" size={28} /> Traductor Contextual Profesional
          </h2>
          <p className="text-gray-500 text-sm flex items-center gap-2 uppercase tracking-widest font-bold">
            <Sparkles size={14} className="text-indigo-600" /> Traductor Editorial Inteligente con Modulación de Registro
          </p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Controls Panel */}
          <div className="space-y-6 lg:col-span-1">
            {/* Lang Selection Card */}
            <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-xl relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-1 bg-indigo-600"></div>
              <h3 className="text-xs font-black uppercase tracking-widest text-gray-400 mb-4 flex items-center gap-2">
                Parámetros de Idioma
              </h3>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Idioma Destino</label>
                  <select
                    value={targetLang}
                    onChange={(e) => setTargetLang(e.target.value)}
                    className="w-full p-4 bg-[#f9f9f9] rounded-2xl text-sm border-none focus:ring-2 focus:ring-indigo-600 font-medium"
                  >
                    {LANGUAGES.map(lang => (
                      <option key={lang.code} value={lang.code}>{lang.name}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Register Selection Card */}
            <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-xl relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-1 bg-purple-600"></div>
              <h3 className="text-xs font-black uppercase tracking-widest text-gray-400 mb-4">
                Modulador de Registro Narrativo
              </h3>
              
              <div className="space-y-3">
                {REGISTERS.map(reg => (
                  <div
                    key={reg.id}
                    onClick={() => setRegisterType(reg.id)}
                    className={`p-4 rounded-xl border-2 cursor-pointer transition-all ${
                      registerType === reg.id
                        ? 'border-indigo-600 bg-indigo-50/25'
                        : 'border-gray-50 bg-[#fafafa] hover:border-gray-200'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-bold text-xs text-gray-800">{reg.name}</span>
                      {registerType === reg.id && <span className="w-2 h-2 rounded-full bg-indigo-600"></span>}
                    </div>
                    <p className="text-[10px] text-gray-400 leading-tight">{reg.desc}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Translate Button */}
            <button
              onClick={handleTranslate}
              disabled={isTranslating}
              className="w-full py-4 bg-brand-900 hover:bg-black text-white rounded-3xl font-brand font-bold uppercase tracking-widest flex justify-center items-center gap-3 transition-all shadow-xl hover:-translate-y-0.5 active:scale-95 disabled:opacity-50"
            >
              {isTranslating ? (
                <>
                  <Loader2 className="animate-spin" size={18} />
                  <span>Traduciendo...</span>
                </>
              ) : (
                <>
                  <RefreshCw size={18} />
                  <span>Iniciar Traducción</span>
                </>
              )}
            </button>
          </div>

          {/* Side-by-Side Area */}
          <div className="lg:col-span-2 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Original Card */}
              <div className="bg-white rounded-3xl border border-gray-100 p-6 shadow-md flex flex-col min-h-[450px]">
                <div className="flex justify-between items-center mb-4 pb-3 border-b border-gray-50">
                  <span className="text-[10px] font-black uppercase tracking-widest text-gray-400 flex items-center gap-1.5">
                    <BookOpen size={12} /> Español Original
                  </span>
                  <span className="text-[10px] font-mono text-gray-400">
                    {(customText || manuscript.content).split(/\s+/).filter(Boolean).length} palabras
                  </span>
                </div>
                
                <textarea
                  value={customText}
                  onChange={(e) => setCustomText(e.target.value)}
                  placeholder={`Utilizando el borrador actual: "${manuscript.title}"... Escribe o modifica texto aquí si deseas traducir un fragmento específico.`}
                  className="flex-1 w-full p-2 bg-transparent text-sm border-none outline-none resize-none font-serif leading-relaxed text-gray-800 placeholder-gray-400 focus:ring-0"
                />
                
                {customText && (
                  <button
                    onClick={() => setCustomText('')}
                    className="text-[10px] text-red-500 hover:text-red-700 font-bold uppercase tracking-widest text-left mt-2 self-start"
                  >
                    Usar manuscrito completo
                  </button>
                )}
              </div>

              {/* Translation Card */}
              <div className="bg-white rounded-3xl border border-gray-100 p-6 shadow-md flex flex-col min-h-[450px] relative overflow-hidden">
                <div className="flex justify-between items-center mb-4 pb-3 border-b border-gray-50">
                  <span className="text-[10px] font-black uppercase tracking-widest text-indigo-500 flex items-center gap-1.5">
                    <Languages size={12} /> Traducción Profesional
                  </span>
                  {translationResult && (
                    <button
                      onClick={handleApplyToManuscript}
                      className="text-[10px] text-indigo-600 hover:text-indigo-800 font-black uppercase tracking-widest flex items-center gap-1"
                      title="Sustituir borrador principal con esta traducción"
                    >
                      Aplicar al Manuscrito
                    </button>
                  )}
                </div>

                {isTranslating ? (
                  <div className="flex-1 flex flex-col items-center justify-center text-center space-y-4">
                    <div className="w-10 h-10 border-4 border-indigo-100 border-t-indigo-600 rounded-full animate-spin"></div>
                    <p className="text-xs text-gray-400 font-serif italic">
                      Analizando el contexto local y adaptando el subtexto para que encaje perfectamente con hablantes nativos...
                    </p>
                  </div>
                ) : translationResult ? (
                  <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar text-sm font-serif leading-relaxed text-gray-800 whitespace-pre-wrap">
                    {translationResult}
                  </div>
                ) : (
                  <div className="flex-1 flex flex-col items-center justify-center text-center opacity-30 px-6">
                    <Languages size={48} className="text-gray-300 mb-3" />
                    <p className="text-xs font-brand font-bold uppercase tracking-widest">El resultado de la traducción aparecerá aquí</p>
                  </div>
                )}
              </div>
            </div>

            {/* Translation Actions */}
            {translationResult && !isTranslating && (
              <div className="animate-in slide-in-from-bottom-4 duration-500">
                <ResponseActions 
                  text={translationResult} 
                  title={`Traducción Profesional al ${LANGUAGES.find(l => l.code === targetLang)?.name.split(' ')[0]} - ${registerType}`} 
                  lang={targetLang}
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfessionalTranslator;
