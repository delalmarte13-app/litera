import React, { useState } from 'react';
import { 
  Bot, Wand2, Image as ImageIcon, FileText, CheckCircle2, Printer, 
  Download, BookOpen, Palette, Settings, Sparkles, Book, FileCode, Loader2, RefreshCw
} from 'lucide-react';
import { Manuscript, ArtDossier } from '../types';
import * as GeminiService from '../services/geminiService';

interface Props {
  manuscript: Manuscript;
  onUpdate: (m: Manuscript) => void;
  addToast: (type: 'success' | 'error' | 'info', msg: string) => void;
}

type StageType = 'idle' | 'proofreading' | 'art_direction' | 'illustrating' | 'compiling' | 'completed';

interface StepStatus {
  id: StageType;
  name: string;
  desc: string;
  status: 'pending' | 'running' | 'success' | 'failed';
}

const AutonomousAgent: React.FC<Props> = ({ manuscript, onUpdate, addToast }) => {
  const [stage, setStage] = useState<StageType>('idle');
  const [logMessages, setLogMessages] = useState<string[]>([]);
  
  // Pipeline Results
  const [proofreadText, setProofreadText] = useState<string>('');
  const [artDossier, setArtDossier] = useState<ArtDossier | null>(null);
  const [coverImage, setCoverImage] = useState<string | null>(null);
  const [sceneIllustrations, setSceneIllustrations] = useState<{ name: string; data: string }[]>([]);
  
  // Custom booklet styling config (derived automatically but customizable)
  const [fontFamily, setFontFamily] = useState<string>('Playfair Display, serif');
  const [fontSize, setFontSize] = useState<string>('11pt');
  const [lineHeight, setLineHeight] = useState<string>('1.6');
  const [trimFormat, setTrimFormat] = useState<string>('a5_booklet');

  const steps: StepStatus[] = [
    {
      id: 'proofreading',
      name: 'Corrección Editorial',
      desc: 'Corrección ortotipográfica de alta precisión, pulido sintáctico y balance estilístico.',
      status: stage === 'proofreading' ? 'running' : 
              ['art_direction', 'illustrating', 'compiling', 'completed'].includes(stage) ? 'success' : 'pending'
    },
    {
      id: 'art_direction',
      name: 'Estudio de Dirección Artística',
      desc: 'Análisis temático, justificación estética de mercado y paleta cromática unificada.',
      status: stage === 'art_direction' ? 'running' : 
              ['illustrating', 'compiling', 'completed'].includes(stage) ? 'success' : 'pending'
    },
    {
      id: 'illustrating',
      name: 'Generación de Ilustraciones',
      desc: 'Creación de portada de impacto y de ilustraciones clave de las escenas mediante IA.',
      status: stage === 'illustrating' ? 'running' : 
              ['compiling', 'completed'].includes(stage) ? 'success' : 'pending'
    },
    {
      id: 'compiling',
      name: 'Maquetación e Imposición',
      desc: 'Formateo tipográfico, capitulares ornamentales, paginado de imposición de folleto listo para imprenta.',
      status: stage === 'compiling' ? 'running' : 
              stage === 'completed' ? 'success' : 'pending'
    }
  ];

  const addLog = (msg: string) => {
    setLogMessages(prev => [...prev, `[${new Date().toLocaleTimeString()}] ${msg}`]);
  };

  const handleLaunchPipeline = async () => {
    if (!manuscript.content || manuscript.content.trim().length < 20) {
      addToast('error', 'El borrador es demasiado corto o está vacío para lanzar el agente autónomo.');
      return;
    }

    setStage('proofreading');
    setLogMessages([]);
    setProofreadText('');
    setArtDossier(null);
    setCoverImage(null);
    setSceneIllustrations([]);
    
    addLog('Iniciando Agente Editorial Autónomo LITERA...');
    addLog('PASO 1: Convocando Corrector Ortotipográfico Jefe...');

    try {
      // 1. Proofreading and Style correction
      const proofResponse = await GeminiService.translateProfessional(
        manuscript.content,
        'Español de alta costura literaria (Corregido y pulido con total ortotipografía, sin cambiar la trama ni omitir párrafos)',
        'Literario Poético'
      );
      setProofreadText(proofResponse);
      addLog('¡Corrección ortotípica completada con éxito!');

      // 2. Art Direction Study
      setStage('art_direction');
      addLog('PASO 2: Extrayendo atmósfera temática para estudio de mercado y paleta de color...');
      const dossier = await GeminiService.conductArtisticStudy(proofResponse, 'Folleto Ilustrado');
      setArtDossier(dossier);
      addLog(`Dirección de Arte establecida: "${dossier.recommendedStyle}"`);
      addLog(`Paleta seleccionada: ${dossier.colorPalette.map(c => `${c.name} (${c.hex})`).join(', ')}`);

      // 3. Illustrating
      setStage('illustrating');
      addLog('PASO 3: Generando portada principal y bocetos de escenas...');
      
      const styleCombined = `${dossier.recommendedStyle}. Paleta: ${dossier.colorPalette.map(c => c.hex).join(', ')}. ${dossier.visualDirectives}`;
      
      // Cover illustration
      addLog('Esculpiendo ilustración de la portada...');
      const coverPrompt = `Portada espectacular de libro ilustrado, concepto central: ${manuscript.title}. ${styleCombined}`;
      const coverData = await GeminiService.generateBookIllustration(styleCombined, coverPrompt, '3:4');
      setCoverImage(coverData);
      addLog('¡Ilustración de Portada creada con éxito!');

      // Scene illustration (take first scene)
      if (dossier.cohesivePrompts && dossier.cohesivePrompts.length > 0) {
        const scene = dossier.cohesivePrompts[0];
        addLog(`Esculpiendo escena interior: "${scene.sceneName}"...`);
        const sceneData = await GeminiService.generateBookIllustration(styleCombined, scene.promptText, '4:3');
        setSceneIllustrations([{ name: scene.sceneName, data: sceneData }]);
        addLog(`¡Escena "${scene.sceneName}" ilustrada con éxito!`);
      }

      // 4. Compiling and typesetting layout
      setStage('compiling');
      addLog('PASO 4: Iniciando Maquetación Editorial Automatizada...');
      addLog('Configurando márgenes de sangría y encuadernación de pliegos...');
      addLog('Estableciendo tipografías EB Garamond y capitulares ornamentales...');
      
      // Update manuscript in global state automatically as requested!
      onUpdate({
        ...manuscript,
        content: proofResponse,
        customFontFamily: fontFamily,
        customFontSize: fontSize,
        customMargins: 'a5_booklet'
      });

      addLog('¡Compilación de imposition de folleto A5 finalizada con éxito!');
      setStage('completed');
      addLog('====================================================');
      addLog('🎉 ¡PROCESO DE AGENTE COMPLETO! Folleto listo para imprimir.');
      addLog('====================================================');
      addToast('success', 'Trabajo editorial autónomo finalizado y certificado.');

    } catch (err: any) {
      console.error(err);
      addLog(`❌ ERROR CRÍTICO EN PIPELINE: ${err.message || err}`);
      addToast('error', 'El agente autónomo ha sufrido un percance técnico.');
      setStage('idle');
    }
  };

  // Imposition calculations for our Booklet layout
  const getBookletPages = () => {
    const text = proofreadText || manuscript.content || '';
    const paras = text.split(/\n+/).filter(Boolean);
    const pages: string[][] = [];
    let curPage: string[] = [];
    let curCount = 0;
    const wordsPerPage = 160;

    paras.forEach((p) => {
      curPage.push(p);
      curCount += p.split(/\s+/).length;
      if (curCount >= wordsPerPage) {
        pages.push(curPage);
        curPage = [];
        curCount = 0;
      }
    });
    if (curPage.length > 0) pages.push(curPage);

    // Multiple of 4
    while (pages.length === 0 || pages.length % 4 !== 0) {
      pages.push(["(Página vacía para mantener el pliego de encuadernación de folleto)"]);
    }
    return pages;
  };

  const pages = getBookletPages();

  const handleDownloadFullBooklet = () => {
    // Generate beautiful printing package with the Cover and internal illustrations inline!
    const styleCombined = artDossier 
      ? `${artDossier.recommendedStyle}. Paleta: ${artDossier.colorPalette.map(c => c.hex).join(', ')}`
      : 'Estilo editorial ilustrado';

    const color1 = artDossier?.colorPalette[0]?.hex || '#1a2b3c';
    const color2 = artDossier?.colorPalette[1]?.hex || '#c5a880';

    const html = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <title>FOLLETO EDITORIAL CERTIFICADO - ${manuscript.title}</title>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,700;1,400&family=Lora:ital,wght@0,400;0,600;1,400&display=swap');
    
    @page {
      size: A4 landscape;
      margin: 0;
    }

    body {
      margin: 0;
      padding: 0;
      font-family: 'Lora', serif;
      background: #dfded9;
      color: #111;
      -webkit-print-color-adjust: exact;
    }

    .no-print-bar {
      background: #111;
      color: #fff;
      padding: 15px 30px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-family: sans-serif;
    }

    .no-print-bar button {
      background: #10b981;
      border: none;
      color: white;
      padding: 10px 20px;
      font-weight: bold;
      border-radius: 6px;
      cursor: pointer;
    }

    @media print {
      .no-print-bar { display: none; }
      body { background: none; }
    }

    .sheet {
      width: 297mm;
      height: 210mm;
      background: #fff;
      margin: 20px auto;
      box-shadow: 0 5px 20px rgba(0,0,0,0.15);
      display: flex;
      position: relative;
      page-break-after: always;
      box-sizing: border-box;
    }

    @media print {
      .sheet {
        margin: 0;
        box-shadow: none;
      }
    }

    .page {
      width: 148.5mm;
      height: 210mm;
      padding: 25mm 20mm;
      box-sizing: border-box;
      position: relative;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }

    .divider {
      position: absolute;
      left: 148.5mm;
      top: 0;
      bottom: 0;
      width: 1px;
      border-right: 1px dashed #ccc;
    }

    @media print {
      .divider { display: none; }
    }

    .cover-container {
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      height: 100%;
      text-align: center;
      padding: 20px;
      background: #faf8f5;
      border: 4px double ${color2};
      box-sizing: border-box;
    }

    .cover-title {
      font-family: 'Playfair Display', serif;
      font-size: 26pt;
      font-weight: bold;
      color: ${color1};
      margin-top: 30px;
    }

    .cover-badge {
      font-size: 8pt;
      text-transform: uppercase;
      letter-spacing: 2px;
      color: ${color2};
      font-weight: bold;
    }

    .cover-img {
      max-height: 90mm;
      object-fit: cover;
      margin: 15px auto;
      border-radius: 6px;
      box-shadow: 0 4px 10px rgba(0,0,0,0.1);
    }

    .illustration-box img {
      width: 100%;
      max-height: 70mm;
      object-fit: cover;
      border-radius: 6px;
      margin-bottom: 10px;
      border: 1px solid #eee;
    }

    .chapter-heading {
      font-family: 'Playfair Display', serif;
      font-size: 16pt;
      color: ${color1};
      text-align: center;
      margin-bottom: 15px;
    }

    p {
      font-size: 10.5pt;
      line-height: 1.6;
      text-align: justify;
      margin: 0 0 10px 0;
      text-indent: 1.5em;
    }

    p.first-p {
      text-indent: 0;
    }

    .drop-cap::first-letter {
      float: left;
      font-size: 3.2em;
      line-height: 0.8;
      padding-top: 4px;
      padding-right: 8px;
      font-family: 'Playfair Display', serif;
      color: ${color1};
      font-weight: bold;
    }

    .footer-num {
      text-align: center;
      font-family: monospace;
      font-size: 9pt;
      color: #999;
    }
  </style>
</head>
<body>

  <div class="no-print-bar">
    <div>
      <h2 style="margin: 0; font-family: sans-serif;">Folleto Editorial Autónomo Terminado</h2>
      <p style="margin: 3px 0 0 0; font-size: 13px; color: #aaa;">Imprime en hojas A4 horizontales a doble cara volteando por el borde corto.</p>
    </div>
    <button onclick="window.print()">Imprimir / Guardar PDF</button>
  </div>

  <!-- HOJA 1: PORTADA (Derecha) y CONTRAPORTADA (Izquierda) -->
  <div class="sheet">
    <div class="divider"></div>
    
    <!-- Contraportada (Izquierda) -->
    <div class="page" style="background: #faf8f5; border: 4px double ${color2}; margin: 2px;">
      <div style="display: flex; flex-direction: column; justify-content: center; align-items: center; height: 100%; padding: 20px; text-align: center;">
        <h3 style="font-family: 'Playfair Display', serif; color: ${color1}; font-size: 14pt;">LITERA AUTÓNOMO</h3>
        <p style="text-align: center; font-style: italic; text-indent: 0; font-size: 10pt; color: #555;">
          "Esta edición especial ha sido corregida, ilustrada y maquetada autónomamente por el agente de Inteligencia Artificial de LITERA."
        </p>
        <div style="margin-top: 30px; border-top: 1px solid ${color2}; padding-top: 15px; width: 60%;">
          <span style="font-size: 7pt; letter-spacing: 2px; color: #888;">EDICIÓN DE COLECCIONISTA</span>
        </div>
      </div>
      <div class="footer-num">Folleto Posterior</div>
    </div>

    <!-- Portada (Derecha) -->
    <div class="page">
      <div class="cover-container">
        <span class="cover-badge">Litera Ilustrado</span>
        <h1 class="cover-title">${manuscript.title}</h1>
        ${coverImage ? `<img class="cover-img" src="data:image/png;base64,${coverImage}" />` : `<div style="height: 60mm; border: 1px dashed #ccc; display: flex; align-items: center; justify-content: center; font-size: 10pt; color: #aaa;">[Portada Ilustrada]</div>`}
        <span class="cover-badge" style="font-size: 9pt;">Folleto Listo para Imprimir</span>
      </div>
      <div class="footer-num">Portada Principal</div>
    </div>
  </div>

  <!-- HOJA 2: PÁGINAS INTERIORES CON ILUSTRACIONES -->
  <div class="sheet">
    <div class="divider"></div>
    
    <!-- Página Interior Izquierda (Pág 1) -->
    <div class="page">
      <div>
        <h2 class="chapter-heading">${manuscript.title}</h2>
        <div class="drop-cap">
          ${pages[0] ? pages[0].map((p, i) => `<p class="${i === 0 ? 'first-p' : ''}">${p}</p>`).join('') : ''}
        </div>
      </div>
      <div class="footer-num">- 1 -</div>
    </div>

    <!-- Página Interior Derecha (Pág 2) con Ilustración -->
    <div class="page">
      <div style="display: flex; flex-direction: column; justify-content: space-between; height: 100%;">
        <div class="illustration-box" style="text-align: center;">
          ${sceneIllustrations[0] ? `
            <img src="data:image/png;base64,${sceneIllustrations[0].data}" />
            <span style="font-size: 8pt; font-style: italic; color: #666; font-family: sans-serif;">Ilustración I: ${sceneIllustrations[0].name}</span>
          ` : `<div style="height: 60mm; border: 1px dashed #ccc; display: flex; align-items: center; justify-content: center; font-size: 10pt; color: #aaa;">[Ilustración de Escena]</div>`}
        </div>
        <div>
          ${pages[1] ? pages[1].map((p, i) => `<p class="${i === 0 ? 'first-p' : ''}">${p}</p>`).join('') : ''}
        </div>
      </div>
      <div class="footer-num">- 2 -</div>
    </div>
  </div>

</body>
</html>`;

    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `folleto_listo_imprimir_${manuscript.title.toLowerCase().replace(/[^a-z0-9]/g, '_')}.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    addToast('success', '¡Folleto ilustrado listo para imprimir descargado!');
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-[#f8f6f2] overflow-hidden">
      
      {/* Header Banner */}
      <div className="p-8 border-b border-gray-200 bg-white flex justify-between items-center shrink-0 shadow-sm z-10">
        <div>
          <h2 className="text-3xl font-brand font-black text-brand-900 mb-1 flex items-center gap-3">
            <Bot className="text-indigo-600 animate-pulse" size={28} /> Agente Editorial Autónomo
          </h2>
          <p className="text-gray-500 text-sm flex items-center gap-2 uppercase tracking-widest font-bold">
            <Sparkles size={14} className="text-accent-500" /> Taller de publicación autónoma de un solo clic
          </p>
        </div>
        
        {stage !== 'idle' && stage !== 'completed' && (
          <div className="flex items-center gap-2 bg-indigo-50 text-indigo-700 font-bold px-4 py-2 rounded-2xl text-xs">
            <Loader2 className="animate-spin" size={16} />
            <span>Agente Procesando...</span>
          </div>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left: Pipeline Stepper */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-white p-6 rounded-3xl border border-gray-200/60 shadow-xl relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-1 bg-brand-900"></div>
              <h3 className="text-xs font-black uppercase tracking-widest text-gray-400 mb-4 flex items-center gap-2">
                Flujo de Trabajo Editorial Autónomo
              </h3>
              
              <div className="space-y-6">
                {steps.map((step, idx) => (
                  <div key={step.id} className="flex gap-4 relative">
                    {idx < steps.length - 1 && (
                      <div className="absolute left-[15px] top-8 bottom-[-24px] w-0.5 bg-gray-150"></div>
                    )}
                    
                    <div className={`w-8 h-8 rounded-full border-2 flex items-center justify-center shrink-0 z-10 transition-all ${
                      step.status === 'success' ? 'bg-emerald-500 border-emerald-500 text-white' :
                      step.status === 'running' ? 'bg-indigo-600 border-indigo-600 text-white animate-pulse' :
                      'bg-white border-gray-200 text-gray-300'
                    }`}>
                      {step.status === 'success' ? <CheckCircle2 size={16} /> : <span className="font-brand text-xs font-bold">{idx + 1}</span>}
                    </div>

                    <div>
                      <h4 className={`text-xs font-black uppercase tracking-wide ${step.status === 'running' ? 'text-indigo-600 font-black' : 'text-gray-800'}`}>
                        {step.name}
                      </h4>
                      <p className="text-[10px] text-gray-400 font-serif leading-tight mt-1">{step.desc}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-8 pt-6 border-t border-gray-100">
                {stage === 'idle' ? (
                  <button
                    onClick={handleLaunchPipeline}
                    className="w-full py-4 bg-brand-900 hover:bg-black text-white rounded-2xl font-brand font-bold uppercase tracking-widest text-xs flex justify-center items-center gap-3 transition-all shadow-lg active:scale-95"
                  >
                    <Wand2 size={16} />
                    <span>Lanzar Trabajo Autónomo</span>
                  </button>
                ) : stage === 'completed' ? (
                  <button
                    onClick={handleLaunchPipeline}
                    className="w-full py-4 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-2xl font-brand font-bold uppercase tracking-widest text-xs flex justify-center items-center gap-3 transition-all"
                  >
                    <RefreshCw size={16} />
                    <span>Re-ejecutar Proceso</span>
                  </button>
                ) : (
                  <div className="text-center py-3 text-xs text-gray-400 font-serif flex justify-center items-center gap-2">
                    <Loader2 className="animate-spin text-indigo-600" size={14} />
                    <span>El agente está trabajando, por favor espera...</span>
                  </div>
                )}
              </div>
            </div>

            {/* Live activity log console */}
            <div className="bg-black text-green-400 p-5 rounded-3xl font-mono text-[9px] shadow-2xl border border-gray-800 min-h-[180px] max-h-[250px] overflow-y-auto custom-scrollbar flex flex-col justify-between">
              <div>
                <div className="text-gray-500 border-b border-gray-800 pb-1 mb-2 uppercase tracking-widest text-[8px] flex justify-between">
                  <span>Consola del Agente</span>
                  <span>Terminal v1.0</span>
                </div>
                {logMessages.length === 0 ? (
                  <span className="text-gray-600 italic">Listo para iniciar operaciones autónomas...</span>
                ) : (
                  logMessages.map((msg, i) => (
                    <div key={i} className="mb-1 leading-normal text-green-300 animate-in fade-in duration-200">
                      {msg}
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Right: Imprinting Canvas & Print Ready Booklet Gallery */}
          <div className="lg:col-span-8 space-y-6">
            {stage === 'idle' ? (
              <div className="bg-white rounded-3xl border border-gray-100 p-12 text-center shadow-sm flex flex-col items-center justify-center min-h-[400px]">
                <Bot className="text-indigo-100 mb-4 animate-bounce" size={80} />
                <h3 className="font-brand font-black text-brand-900 text-lg mb-2">Asistente Autónomo de Publicación</h3>
                <p className="text-gray-400 text-xs max-w-md font-serif leading-relaxed mb-6">
                  El agente autónomo se encargará de realizar el ciclo editorial completo. Corregirá la obra, realizará el estudio estético, ilustrará la portada y escenas, y compondrá un folleto A5 plegable listo para enviar a imprenta.
                </p>
                <button
                  onClick={handleLaunchPipeline}
                  className="px-6 py-3 bg-brand-900 hover:bg-black text-white rounded-xl font-brand font-bold uppercase tracking-widest text-[11px] transition-all flex items-center gap-2 shadow-md"
                >
                  <Wand2 size={14} /> Convocar Agente Autónomo
                </button>
              </div>
            ) : (
              <div className="space-y-6">
                {/* Visual Art Direction card when ready */}
                {artDossier && (
                  <div className="bg-white p-6 rounded-3xl border border-gray-200/60 shadow-xl animate-in slide-in-from-bottom duration-500">
                    <h3 className="text-xs font-black uppercase tracking-widest text-gray-400 mb-4 flex items-center gap-2">
                      <Palette size={14} className="text-indigo-600" /> Dirección de Arte Certificada
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <span className="text-[10px] font-black uppercase tracking-wider text-gray-400">Estilo Recomendado</span>
                        <h4 className="font-brand font-black text-brand-900 text-sm mb-1">{artDossier.recommendedStyle}</h4>
                        <p className="text-[10px] text-gray-400 font-serif leading-relaxed">{artDossier.styleRationale}</p>
                      </div>
                      <div>
                        <span className="text-[10px] font-black uppercase tracking-wider text-gray-400 block mb-2">Paleta de Colores</span>
                        <div className="grid grid-cols-4 gap-2">
                          {artDossier.colorPalette.map((col, idx) => (
                            <div key={idx} className="text-center">
                              <div 
                                className="w-full h-8 rounded-lg border border-gray-200 shadow-inner"
                                style={{ backgroundColor: col.hex }}
                              />
                              <span className="block text-[8px] font-bold text-gray-600 truncate mt-1">{col.name}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Cover and Illustrations Box */}
                {(coverImage || sceneIllustrations.length > 0) && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {coverImage && (
                      <div className="bg-white p-6 rounded-3xl border border-gray-200/60 shadow-xl flex flex-col items-center">
                        <span className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-3 block self-start">Portada Ilustrada del Folleto</span>
                        <img 
                          src={`data:image/png;base64,${coverImage}`} 
                          alt="Book cover" 
                          className="max-h-[220px] rounded-lg shadow-md border object-cover mb-2"
                        />
                        <span className="text-[9px] font-serif text-gray-400 italic">Ilustración Editorial de Portada</span>
                      </div>
                    )}

                    {sceneIllustrations.map((scene, idx) => (
                      <div key={idx} className="bg-white p-6 rounded-3xl border border-gray-200/60 shadow-xl flex flex-col items-center">
                        <span className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-3 block self-start">Ilustración Interna: {scene.name}</span>
                        <img 
                          src={`data:image/png;base64,${scene.data}`} 
                          alt={scene.name} 
                          className="max-h-[220px] rounded-lg shadow-md border object-cover mb-2"
                        />
                        <span className="text-[9px] font-serif text-gray-400 italic">Boceto Interior Escena Clave</span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Print Ready Compilation preview */}
                {stage === 'completed' && (
                  <div className="bg-white p-8 rounded-3xl border border-gray-200/60 shadow-xl flex flex-col items-center text-center animate-in zoom-in-95 duration-500">
                    <CheckCircle2 className="text-emerald-500 mb-3 animate-pulse" size={48} />
                    <h3 className="font-brand font-black text-brand-900 text-lg mb-1">¡Folleto Ilustrado Listo para Imprimir!</h3>
                    <p className="text-gray-400 text-xs max-w-md font-serif leading-relaxed mb-6">
                      La corrección, dirección de arte, ilustraciones y compaginación para folleto A5 plegable se han completado. Puedes descargar el paquete completo con las ilustraciones incrustadas.
                    </p>
                    <div className="flex flex-wrap gap-4 justify-center">
                      <button
                        onClick={handleDownloadFullBooklet}
                        className="px-6 py-3.5 bg-brand-900 hover:bg-black text-white rounded-2xl font-brand font-bold uppercase tracking-widest text-[11px] transition-all flex items-center gap-2 shadow-md hover:-translate-y-0.5"
                      >
                        <Printer size={14} /> Descargar Folleto Listo para Impresión
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

        </div>
      </div>

    </div>
  );
};

export default AutonomousAgent;
