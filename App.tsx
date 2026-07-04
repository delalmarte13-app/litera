
import React, { useState, useEffect } from 'react';
// Added missing import for PenTool from lucide-react
import { PenTool } from 'lucide-react';
import Sidebar from './components/Sidebar';
import Editor from './components/Editor';
import AnalysisView from './components/AnalysisView';
import IllustrationStudio from './components/IllustrationStudio';
import LayoutWizard from './components/LayoutWizard';
import ProfessionalTranslator from './components/ProfessionalTranslator';
import JobHistory from './components/JobHistory';
import DocView from './components/DocView';
import ToastContainer from './components/Toast';
import HelpModal from './components/HelpModal';
import RewriterDepartment from './components/RewriterDepartment';
import DirectorChat from './components/DirectorChat';
import CreativeDepartment from './components/CreativeDepartment';
import ApiKeyModal from './components/ApiKeyModal';
import AutonomousAgent from './components/AutonomousAgent';
import AudioNarrator from './components/AudioNarrator';
import { AppView, Manuscript, AnalysisResult, ToastMessage } from './types';
import * as storage from './services/storageService';
import { GeminiService, analyzeManuscriptEditorial, hasApiKey } from './services/geminiService';

const App: React.FC = () => {
  const [view, setView] = useState<AppView>('EDITOR');
  const [manuscripts, setManuscripts] = useState<Manuscript[]>([]);
  const [currentId, setCurrentId] = useState<string | null>(null);
  const [isAnalysisOpen, setIsAnalysisOpen] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | undefined>();
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [showHelp, setShowHelp] = useState(false);
  const [apiKeyConfigured, setApiKeyConfigured] = useState<boolean>(hasApiKey());

  const handleSaveApiKey = (key: string) => {
    localStorage.setItem('litera_api_key', key);
    setApiKeyConfigured(true);
    addToast('success', '¡Clave de API configurada con éxito!');
  };

  useEffect(() => {
    const loaded = storage.loadManuscripts();
    if (loaded.length === 0) {
      const newM = storage.createNewManuscript();
      storage.saveManuscript(newM);
      setManuscripts([newM]);
      setCurrentId(newM.id);
      setShowHelp(true);
    } else {
      setManuscripts(loaded);
      setCurrentId(loaded[0].id);
    }
  }, []);

  const currentManuscript = manuscripts.find(m => m.id === currentId);

  const addToast = (type: 'success' | 'error' | 'info', message: string) => {
    const id = crypto.randomUUID();
    setToasts(prev => [...prev, { id, type, message }]);
  };

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  const handleUpdateManuscript = (updated: Manuscript) => {
    const newList = manuscripts.map(m => m.id === updated.id ? { ...updated, lastModified: Date.now() } : m);
    setManuscripts(newList);
    storage.saveManuscript(updated);
  };

  const handleCreateNew = () => {
    const newM = storage.createNewManuscript();
    storage.saveManuscript(newM);
    setManuscripts(prev => [newM, ...prev]);
    setCurrentId(newM.id);
    setView('EDITOR');
    addToast('success', 'Nuevo borrador creado');
  };

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm('¿Eliminar este borrador permanentemente?')) {
      storage.deleteManuscript(id);
      const filtered = manuscripts.filter(m => m.id !== id);
      setManuscripts(filtered);
      if (currentId === id) setCurrentId(filtered.length > 0 ? filtered[0].id : null);
      addToast('info', 'Borrador eliminado');
    }
  };

  const handleAnalyze = async () => {
    if (!currentManuscript || currentManuscript.content.length < 50) {
      addToast('error', 'Texto insuficiente para análisis.');
      return;
    }

    setIsAnalyzing(true);
    setIsAnalysisOpen(true);

    try {
      const result = await analyzeManuscriptEditorial(currentManuscript.content);
      setAnalysisResult(result);

      // Save to global Job History
      storage.saveJobHistoryItem({
        id: crypto.randomUUID(),
        manuscriptId: currentManuscript.id,
        manuscriptTitle: currentManuscript.title,
        type: 'EDITORIAL_ANALYSIS',
        title: `Informe Editorial - ${currentManuscript.title}`,
        summary: `Diagnóstico de prosa, ritmo, formato y viabilidad de mercado. Puntuación: ${result.overallScore}/100`,
        data: result,
        createdAt: Date.now()
      });

      addToast('success', 'Diagnóstico editorial completado');
    } catch (e) {
      console.error(e);
      addToast('error', 'Error en la conexión con el editor de IA');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleShare = async () => {
    if (!currentManuscript) return;

    const title = currentManuscript.title || 'Manuscrito Litera';
    const text = `*${title}*\n\n${currentManuscript.content.substring(0, 500)}${currentManuscript.content.length > 500 ? '...' : ''}\n\n_Generado en Litera IA_`;
    
    // Convert base64 illustrations to File objects for Web Share API
    const illustrationFiles: File[] = [];
    if (currentManuscript.illustrations && currentManuscript.illustrations.length > 0) {
      for (let i = 0; i < currentManuscript.illustrations.length; i++) {
        const ill = currentManuscript.illustrations[i];
        try {
          const res = await fetch(`data:image/png;base64,${ill.imageBase64}`);
          const blob = await res.blob();
          const file = new File([blob], `ilustracion_${i + 1}.png`, { type: 'image/png' });
          illustrationFiles.push(file);
        } catch (err) {
          console.error('Error converting illustration to file:', err);
        }
      }
    }

    // Try Web Share API (Best for mobile, handles files)
    if (navigator.share) {
      try {
        const shareData: ShareData = {
          title: title,
          text: text,
        };
        
        // Only add files if browser supports sharing them
        if (illustrationFiles.length > 0 && navigator.canShare && navigator.canShare({ files: illustrationFiles })) {
          shareData.files = illustrationFiles;
        }

        await navigator.share(shareData);
        addToast('success', 'Compartido con éxito');
      } catch (err) {
        if (err instanceof Error && err.name !== 'AbortError') {
          addToast('error', 'No se pudo compartir');
        }
      }
    } else {
      // Fallback for Desktop: WhatsApp Web Link (Text only)
      const encodedText = encodeURIComponent(text);
      window.open(`https://wa.me/?text=${encodedText}`, '_blank');
      if (illustrationFiles.length > 0) {
        addToast('info', 'Imágenes: Debes descargarlas y compartirlas manualmente en escritorio.');
      } else {
        addToast('success', 'Abriendo WhatsApp...');
      }
    }
  };

  const renderView = () => {
    if (view === 'DOCS') return <DocView />;
    
    if (!currentManuscript) return (
      <div className="flex-1 flex flex-col items-center justify-center bg-[#faf9f6] text-gray-300">
        <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-6">
           <PenTool size={40} />
        </div>
        <p className="font-brand font-bold uppercase tracking-widest text-sm">Selecciona o crea un proyecto</p>
      </div>
    );

    switch (view) {
      case 'ART':
        return <IllustrationStudio manuscript={currentManuscript} onUpdate={handleUpdateManuscript} addToast={addToast} />;
      case 'LAYOUT':
        return <LayoutWizard manuscript={currentManuscript} onUpdate={handleUpdateManuscript} addToast={addToast} />;
      case 'TRANSLATE':
        return <ProfessionalTranslator manuscript={currentManuscript} onUpdate={handleUpdateManuscript} addToast={addToast} />;
      case 'REWRITE':
        return <RewriterDepartment manuscript={currentManuscript} onUpdate={handleUpdateManuscript} addToast={addToast} />;
      case 'DIRECTOR':
        return <DirectorChat manuscript={currentManuscript} addToast={addToast} />;
      case 'CREATIVE':
        return <CreativeDepartment manuscript={currentManuscript} onUpdate={handleUpdateManuscript} addToast={addToast} />;
      case 'AUTONOMOUS':
        return <AutonomousAgent manuscript={currentManuscript} onUpdate={handleUpdateManuscript} addToast={addToast} />;
      case 'AUDIO':
        return <AudioNarrator manuscript={currentManuscript} onUpdate={handleUpdateManuscript} addToast={addToast} />;
      case 'HISTORY':
        return <JobHistory onSelectManuscript={setCurrentId} onChangeView={setView} />;
      case 'EDITOR':
      default:
        return (
          <div className="flex-1 flex overflow-hidden relative">
            <Editor 
              title={currentManuscript.title}
              content={currentManuscript.content}
              onTitleChange={(title) => handleUpdateManuscript({ ...currentManuscript, title })}
              onContentChange={(content) => handleUpdateManuscript({ ...currentManuscript, content })}
              onSave={() => addToast('success', 'Borrador guardado localmente')}
              onAnalyze={handleAnalyze}
              onShare={handleShare}
              onImport={(file) => {
                const reader = new FileReader();
                reader.onload = (e) => handleUpdateManuscript({ ...currentManuscript, content: e.target?.result as string });
                reader.readAsText(file);
                addToast('info', 'Archivo importado');
              }}
              isAnalyzing={isAnalyzing}
              toggleAnalysisPanel={() => setIsAnalysisOpen(!isAnalysisOpen)}
            />
            <AnalysisView 
              analysis={analysisResult}
              isLoading={isAnalyzing}
              isOpen={isAnalysisOpen}
              onClose={() => setIsAnalysisOpen(false)}
            />
          </div>
        );
    }
  };

  return (
    <div className="flex h-screen w-full bg-white overflow-hidden font-sans selection:bg-accent-500/30">
      <Sidebar 
        manuscripts={manuscripts}
        currentId={currentId}
        currentView={view}
        onSelectManuscript={setCurrentId}
        onChangeView={setView}
        onCreate={handleCreateNew}
        onDelete={handleDelete}
      />
      
      <main className="flex-1 flex flex-col min-w-0">
        {renderView()}
      </main>

      <HelpModal isOpen={showHelp} onClose={() => setShowHelp(false)} />
      <ToastContainer toasts={toasts} onRemove={removeToast} />
      {!apiKeyConfigured && <ApiKeyModal onSave={handleSaveApiKey} />}
    </div>
  );
};

export default App;
