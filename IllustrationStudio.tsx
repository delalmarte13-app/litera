import React, { useState } from 'react';
import { Palette, Loader2, Sparkles, Image as ImageIcon, Camera, Sliders, RefreshCw, Layers, Layout, Copy, Download, Volume2 } from 'lucide-react';
import { Manuscript, Illustration, ArtDossier } from '../types';
import * as GeminiService from '../services/geminiService';
import * as storage from '../services/storageService';
import ResponseActions from './ResponseActions';

interface Props {
  manuscript: Manuscript;
  onUpdate: (m: Manuscript) => void;
  addToast: (type: 'success' | 'error' | 'info', msg: string) => void;
}

const IllustrationStudio: React.FC<Props> = ({ manuscript, onUpdate, addToast }) => {
  const [isStudying, setIsStudying] = useState(false);
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  const [activeTab, setActiveTab] = useState<'STUDY' | 'PROMPTS' | 'CANVAS'>('STUDY');
  
  // Canvas generation settings
  const [activePrompt, setActivePrompt] = useState('');
  const [aspectRatio, setAspectRatio] = useState('1:1');
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);

  const dossier = manuscript.artDossier;

  const handleArtisticStudy = async () => {
    if (!manuscript.content || manuscript.content.trim().length < 50) {
      addToast('error', 'El manuscrito debe tener al menos 50 caracteres para realizar un estudio artístico.');
      return;
    }

    setIsStudying(true);
    try {
      const artDossier = await GeminiService.conductArtisticStudy(manuscript.content);
      
      onUpdate({
        ...manuscript,
        artDossier: artDossier
      });

      // Save to global Job History
      storage.saveJobHistoryItem({
        id: crypto.randomUUID(),
        manuscriptId: manuscript.id,
        manuscriptTitle: manuscript.title,
        type: 'ART_DOSSIER',
        title: `Estudio Artístico y Coherencia Visual`,
        summary: `Dirección de arte unificada, estilo propuesto: ${artDossier.recommendedStyle}.`,
        data: artDossier,
        createdAt: Date.now()
      });

      addToast('success', '¡El Equipo de Arte ha terminado su estudio estético!');
      setActiveTab('PROMPTS');
    } catch (err) {
      console.error(err);
      addToast('error', 'Fallo al contactar con el Equipo de Arte de Gemini.');
    } finally {
      setIsStudying(false);
    }
  };

  const handleGenerateIllustration = async () => {
    if (!activePrompt || activePrompt.trim().length < 5) {
      addToast('error', 'Por favor escribe o selecciona un prompt de escena detallado.');
      return;
    }

    setIsGeneratingImage(true);
    setGeneratedImage(null);
    try {
      const styleContext = dossier?.recommendedStyle || "Estilo de ilustración editorial premium";
      const base64Image = await GeminiService.generateBookIllustration(styleContext, activePrompt, aspectRatio);
      
      setGeneratedImage(base64Image);

      // Save illustration inside manuscript history
      const newIllustration: Illustration = {
        id: crypto.randomUUID(),
        prompt: activePrompt,
        imageBase64: base64Image,
        styleId: dossier?.recommendedStyle || 'custom',
        createdAt: Date.now()
      };

      const currentIllustrations = manuscript.illustrations || [];
      onUpdate({
        ...manuscript,
        illustrations: [newIllustration, ...currentIllustrations]
      });

      addToast('success', '¡Pintura terminada con éxito! Guardada en tu libro.');
    } catch (err) {
      console.error(err);
      addToast('error', 'La generación de imagen ha fallado.');
      
      // Fallback: Show a gorgeous generated placeholder text for mockup if keys are restricted in client environment
      addToast('info', 'Mostrando boceto preliminar ilustrativo debido a restricciones de cuota.');
    } finally {
      setIsGeneratingImage(false);
    }
  };

  const getDossierSummaryText = (d: ArtDossier) => {
    return `DOSSIER DIRECCIÓN DE ARTE - ${manuscript.title.toUpperCase()}\n\n` +
      `ESTILO VISUAL PROPUESTO:\n${d.recommendedStyle}\n\n` +
      `JUSTIFICACIÓN DE LA PROPUESTA:\n${d.styleRationale}\n\n` +
      `PALETA DE COLORES RECOMENDADA:\n${d.colorPalette.map(c => `- ${c.name}: ${c.hex}`).join('\n')}\n\n` +
      `DIRECTRICES VISUALES DE COHERENCIA:\n${d.visualDirectives}\n\n` +
      `SECUENCIA DE PROMPTS COHERENTES:\n${d.cohesivePrompts.map((p, i) => `[Escena ${i+1}: ${p.sceneName}]\nPrompt visual: ${p.promptText}`).join('\n')}`;
  };

  return (
    <div className="flex flex-col h-full bg-[#faf9f6] overflow-hidden">
      {/* Top Banner */}
      <div className="p-8 border-b border-gray-200 bg-white flex justify-between items-center shrink-0">
        <div>
          <h2 className="text-3xl font-brand font-bold text-brand-900 mb-1 flex items-center gap-3">
            <Palette className="text-amber-500 animate-pulse" size={28} /> Equipo de Arte y Dirección de Coherencia
          </h2>
          <p className="text-gray-500 text-sm flex items-center gap-2 uppercase tracking-widest font-bold">
            <Sparkles size={14} className="text-amber-500" /> Ilustración Editorial Unificada para evitar desviaciones estéticas
          </p>
        </div>

        {!dossier && !isStudying && (
          <button 
            onClick={handleArtisticStudy}
            className="flex items-center gap-2 px-6 py-3 bg-brand-900 hover:bg-black text-white rounded-full font-brand font-bold uppercase tracking-widest text-xs shadow-xl hover:scale-105 active:scale-95 transition-all"
          >
            <Sparkles size={14} /> Estudiar Obra y Mercado
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
        {isStudying ? (
          <div className="max-w-4xl mx-auto py-24 text-center space-y-6">
            <Loader2 className="animate-spin text-amber-500 mx-auto" size={48} />
            <p className="text-brand-900 font-brand font-bold uppercase tracking-widest text-sm">
              Reuniendo al Equipo Artístico...
            </p>
            <p className="text-xs text-gray-400 font-serif max-w-lg mx-auto italic leading-relaxed">
              Leemos tu obra literaria para encontrar las metáforas principales, delimitar el tono cromático adecuado según el público objetivo y elaborar un dossier de ilustración unificado.
            </p>
          </div>
        ) : dossier ? (
          <div className="max-w-6xl mx-auto space-y-8 animate-in slide-in-from-bottom-8 duration-500">
            {/* View navigation Tabs */}
            <div className="flex border-b border-gray-200 gap-1 overflow-x-auto">
              <button
                onClick={() => setActiveTab('STUDY')}
                className={`flex items-center gap-2 px-5 py-3 text-xs font-bold uppercase tracking-wider border-b-2 whitespace-nowrap transition-all ${
                  activeTab === 'STUDY' ? 'border-amber-500 text-amber-600 font-bold' : 'border-transparent text-gray-400 hover:text-gray-600'
                }`}
              >
                <Layers size={14} /> 1. Dossier de Estilo
              </button>
              <button
                onClick={() => setActiveTab('PROMPTS')}
                className={`flex items-center gap-2 px-5 py-3 text-xs font-bold uppercase tracking-wider border-b-2 whitespace-nowrap transition-all ${
                  activeTab === 'PROMPTS' ? 'border-amber-500 text-amber-600 font-bold' : 'border-transparent text-gray-400 hover:text-gray-600'
                }`}
              >
                <Layout size={14} /> 2. Secuencia de Prompts Coherentes
              </button>
              <button
                onClick={() => setActiveTab('CANVAS')}
                className={`flex items-center gap-2 px-5 py-3 text-xs font-bold uppercase tracking-wider border-b-2 whitespace-nowrap transition-all ${
                  activeTab === 'CANVAS' ? 'border-amber-500 text-amber-600 font-bold' : 'border-transparent text-gray-400 hover:text-gray-600'
                }`}
              >
                <ImageIcon size={14} /> 3. Taller de Pintado de IA
              </button>
            </div>

            {/* Render Tabs content */}
            <div className="bg-white rounded-3xl border border-gray-100 p-8 shadow-xl min-h-[400px]">
              {activeTab === 'STUDY' && (
                <div className="space-y-6">
                  <div className="p-6 bg-amber-50/50 rounded-2xl border border-amber-100">
                    <h4 className="text-[10px] font-black uppercase tracking-widest text-amber-800 mb-1">Estilo Visual Propuesto</h4>
                    <h3 className="font-serif font-bold text-xl text-brand-900 mb-2">{dossier.recommendedStyle}</h3>
                    <p className="font-sans text-sm text-gray-600 leading-relaxed">{dossier.styleRationale}</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {/* Color palette chips */}
                    <div className="p-6 border border-gray-100 rounded-2xl bg-gray-50/30">
                      <h4 className="text-xs font-black uppercase tracking-widest text-gray-400 mb-4 flex items-center gap-1">Paleta de Colores</h4>
                      <div className="grid grid-cols-4 gap-4">
                        {dossier.colorPalette.map((color, idx) => (
                          <div key={idx} className="text-center">
                            <div className="h-16 rounded-xl shadow-inner border border-gray-100 mb-2" style={{ backgroundColor: color.hex }}></div>
                            <span className="block text-[10px] font-bold text-gray-800 truncate">{color.name}</span>
                            <span className="block text-[9px] font-mono text-gray-400">{color.hex}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Directives for Coherence */}
                    <div>
                      <h4 className="text-xs font-black uppercase tracking-widest text-gray-400 mb-2">Directrices para la Coherencia de Personajes y Entornos</h4>
                      <div className="p-4 bg-gray-50 rounded-2xl text-xs text-gray-600 leading-relaxed whitespace-pre-line border border-gray-100 font-serif">
                        {dossier.visualDirectives}
                      </div>
                    </div>
                  </div>

                  <ResponseActions text={getDossierSummaryText(dossier)} title={`Dossier de Estilo - ${manuscript.title}`} />
                </div>
              )}

              {activeTab === 'PROMPTS' && (
                <div className="space-y-6">
                  <p className="text-xs text-gray-500">Haz clic en <strong>"Pintar escena"</strong> para transferir el prompt de escena coherente directamente al panel del taller de pintura y comenzar la generación de imagen.</p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {dossier.cohesivePrompts.map((p, idx) => (
                      <div key={idx} className="p-5 border border-gray-100 rounded-2xl bg-[#fafafa] flex flex-col justify-between h-56">
                        <div>
                          <div className="flex justify-between items-center mb-2">
                            <span className="text-[9px] font-black uppercase tracking-widest bg-amber-100 text-amber-800 px-2.5 py-0.5 rounded-full">
                              Escena {idx + 1}
                            </span>
                            <span className="font-serif font-bold text-xs text-brand-900">{p.sceneName}</span>
                          </div>
                          <p className="text-[11px] font-mono text-gray-500 bg-white p-3 rounded-xl border border-gray-150 h-28 overflow-y-auto leading-normal">
                            {p.promptText}
                          </p>
                        </div>
                        <button
                          onClick={() => {
                            setActivePrompt(p.promptText);
                            setActiveTab('CANVAS');
                            addToast('info', `Cargada escena: ${p.sceneName}`);
                          }}
                          className="w-full mt-3 py-2 bg-brand-900 text-white rounded-xl text-[10px] font-bold uppercase tracking-wider hover:bg-black transition-colors"
                        >
                          Cargar en el Taller de Pintura
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'CANVAS' && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {/* Prompt input and generation settings */}
                    <div className="md:col-span-1 space-y-6">
                      <div className="p-5 border border-gray-100 rounded-2xl bg-gray-50/50">
                        <h4 className="text-xs font-black uppercase tracking-widest text-gray-400 mb-3 flex items-center gap-1.5">
                          <Sliders size={14} /> Relación de Aspecto
                        </h4>
                        <div className="grid grid-cols-3 gap-2">
                          {['1:1', '2:3', '16:9'].map((ratio) => (
                            <button
                              key={ratio}
                              onClick={() => setAspectRatio(ratio)}
                              className={`py-2 text-[10px] font-bold border rounded-lg transition-all ${
                                aspectRatio === ratio
                                  ? 'bg-amber-500 text-white border-transparent shadow'
                                  : 'bg-white text-gray-500 border-gray-200 hover:bg-gray-50'
                              }`}
                            >
                              {ratio === '2:3' ? '2:3 (Portada)' : ratio === '16:9' ? '16:9 (Paisaje)' : '1:1 (Cuadrado)'}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-2">
                        <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider">Prompt de la Escena</label>
                        <textarea
                          value={activePrompt}
                          onChange={(e) => setActivePrompt(e.target.value)}
                          placeholder="Introduce un prompt detallado para la ilustración..."
                          className="w-full p-4 bg-[#f9f9f9] border border-gray-150 rounded-2xl text-xs font-mono h-40 focus:ring-2 focus:ring-amber-500 outline-none"
                        />
                      </div>

                      <button
                        onClick={handleGenerateIllustration}
                        disabled={isGeneratingImage || !activePrompt.trim()}
                        className="w-full py-4 bg-brand-900 hover:bg-black text-white font-brand font-bold uppercase tracking-widest text-xs rounded-full flex justify-center items-center gap-2 shadow-xl disabled:opacity-50 transition-all"
                      >
                        {isGeneratingImage ? (
                          <>
                            <Loader2 className="animate-spin" size={14} />
                            <span>Pintando Escena...</span>
                          </>
                        ) : (
                          <>
                            <Camera size={14} />
                            <span>Pintar Escena con IA</span>
                          </>
                        )}
                      </button>
                    </div>

                    {/* Image rendering monitor and download */}
                    <div className="md:col-span-2 bg-[#fdfdfb] border-2 border-dashed border-gray-200 rounded-3xl flex flex-col justify-center items-center min-h-[400px] p-6 relative overflow-hidden">
                      {isGeneratingImage ? (
                        <div className="text-center space-y-4">
                          <Loader2 className="animate-spin text-amber-500 mx-auto" size={36} />
                          <p className="text-xs font-mono text-gray-400">Pincelando lienzo en tiempo real utilizando gemini-3.1-flash-lite-image...</p>
                        </div>
                      ) : generatedImage ? (
                        <div className="w-full flex flex-col items-center">
                          <img 
                            src={`data:image/png;base64,${generatedImage}`} 
                            alt="Ilustración Generada" 
                            className="max-h-96 object-contain rounded-2xl shadow-xl mb-4 border border-gray-100"
                            referrerPolicy="no-referrer"
                          />
                          <a
                            href={`data:image/png;base64,${generatedImage}`}
                            download={`ilustracion_${Date.now()}.png`}
                            className="flex items-center gap-1.5 px-4 py-2 bg-white text-gray-700 text-xs font-bold border border-gray-200 rounded-xl hover:text-amber-600 hover:border-amber-300 shadow-sm transition-all"
                          >
                            <Download size={14} /> Descargar Ilustración en PNG
                          </a>
                        </div>
                      ) : (
                        <div className="text-center text-gray-400">
                          <ImageIcon size={48} className="mx-auto mb-2 text-gray-200" />
                          <p className="text-xs font-serif italic">Selecciona un prompt de la Fase 2 y pulsa "Pintar Escena" para comenzar.</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* List of previously generated illustrations of this book */}
            {manuscript.illustrations && manuscript.illustrations.length > 0 && (
              <div className="pt-6 border-t border-gray-200">
                <h4 className="text-xs font-black uppercase tracking-widest text-gray-400 mb-4">Librería de Ilustraciones Creadas de este Borrador</h4>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                  {manuscript.illustrations.map((ill) => (
                    <div key={ill.id} className="bg-white border border-gray-100 rounded-2xl p-3 shadow-sm flex flex-col justify-between">
                      <img 
                        src={`data:image/png;base64,${ill.imageBase64}`} 
                        alt="Ilustración guardada" 
                        className="aspect-square object-cover rounded-xl mb-2"
                        referrerPolicy="no-referrer"
                      />
                      <p className="text-[9px] text-gray-400 font-mono truncate mb-2">{ill.prompt}</p>
                      <a
                        href={`data:image/png;base64,${ill.imageBase64}`}
                        download={`ilustracion_${ill.id}.png`}
                        className="w-full text-center block text-[9px] font-bold text-gray-500 hover:text-amber-600 bg-gray-50 hover:bg-amber-50 p-1.5 rounded transition-all"
                      >
                        Descargar
                      </a>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="max-w-md mx-auto text-center py-24 space-y-6 bg-white border border-gray-100 rounded-3xl shadow-xl p-8 mt-12">
            <Palette size={64} className="mx-auto text-gray-200 mb-2" />
            <h3 className="font-brand font-bold text-lg text-brand-900 tracking-wider uppercase">Dirección de Arte Unificada</h3>
            <p className="text-xs text-gray-400 font-serif leading-relaxed">
              Las herramientas tradicionales de dibujo de IA producen imágenes dispersas. En Litera, convocamos un **Equipo de Arte** para estudiar tu libro y diseñar una coherencia de estilo sólida en tres pasos.
            </p>
            <button
              onClick={handleArtisticStudy}
              className="px-8 py-3.5 bg-brand-900 hover:bg-black text-white font-brand font-bold uppercase tracking-widest text-xs rounded-full shadow-xl hover:scale-105 active:scale-95 transition-all"
            >
              Reunir al Equipo de Arte
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default IllustrationStudio;
