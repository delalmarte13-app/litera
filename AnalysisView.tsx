import React from 'react';
import { AnalysisResult } from '../types';
import { Download, X, AlertCircle, PenTool, Layout, Book, TrendingUp } from 'lucide-react';

interface AnalysisViewProps {
  analysis: AnalysisResult | undefined;
  isLoading: boolean;
  isOpen: boolean;
  onClose: () => void;
}

const AnalysisView: React.FC<AnalysisViewProps> = ({ analysis, isLoading, isOpen, onClose }) => {
  if (!isOpen) return null;

  const downloadAnalysis = () => {
    if (!analysis) return;
    const blob = new Blob([JSON.stringify(analysis, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `analisis_editorial_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="w-96 bg-white border-l border-gray-200 h-full flex flex-col shadow-xl absolute right-0 top-0 z-20">
      <div className="p-4 border-b border-gray-200 flex items-center justify-between bg-gray-50">
        <h3 className="font-semibold text-gray-800 flex items-center gap-2">
          <Book size={18} className="text-purple-600" />
          Análisis Editorial
        </h3>
        <div className="flex gap-2">
          {analysis && !isLoading && (
            <button 
              onClick={downloadAnalysis}
              className="p-1.5 hover:bg-gray-200 rounded text-gray-600"
              title="Descargar JSON"
            >
              <Download size={18} />
            </button>
          )}
          <button 
            onClick={onClose}
            className="p-1.5 hover:bg-gray-200 rounded text-gray-600"
          >
            <X size={18} />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center h-64 text-center space-y-4">
            <div className="w-10 h-10 border-4 border-purple-200 border-t-purple-600 rounded-full animate-spin"></div>
            <p className="text-gray-500 text-sm">
              Gemini está leyendo tu manuscrito...<br/>
              Analizando estructura, tono y diseño.
            </p>
          </div>
        ) : analysis ? (
          <>
            <div className="flex items-center justify-between bg-purple-50 p-4 rounded-xl border border-purple-100">
              <span className="text-sm font-medium text-purple-900">Puntuación General</span>
              <span className="text-2xl font-bold text-purple-700">{analysis.overallScore}/100</span>
            </div>

            <section>
              <h4 className="flex items-center gap-2 text-sm font-bold text-gray-900 uppercase tracking-wider mb-3">
                <PenTool size={16} className="text-blue-500" /> Crítica Literaria
              </h4>
              <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-line bg-gray-50 p-3 rounded border border-gray-100">
                {analysis.literaryCritique}
              </p>
            </section>

            <section>
              <h4 className="flex items-center gap-2 text-sm font-bold text-gray-900 uppercase tracking-wider mb-3">
                <Layout size={16} className="text-green-500" /> Diseño y Maquetación
              </h4>
              <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-line bg-gray-50 p-3 rounded border border-gray-100">
                {analysis.layoutAdvice}
              </p>
            </section>

            <section>
              <h4 className="flex items-center gap-2 text-sm font-bold text-gray-900 uppercase tracking-wider mb-3">
                <AlertCircle size={16} className="text-orange-500" /> Ilustración
              </h4>
              <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-line bg-gray-50 p-3 rounded border border-gray-100">
                {analysis.illustrationSuggestions}
              </p>
            </section>
            
            <section>
              <h4 className="flex items-center gap-2 text-sm font-bold text-gray-900 uppercase tracking-wider mb-3">
                 <TrendingUp size={16} className="text-teal-500" /> Potencial Comercial
              </h4>
              <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-line bg-gray-50 p-3 rounded border border-gray-100">
                {analysis.commercialPotential}
              </p>
            </section>
            
            <div className="text-xs text-gray-400 pt-4 border-t border-gray-100 text-center">
              Análisis generado el {new Date(analysis.analyzedAt).toLocaleString()}
            </div>
          </>
        ) : (
          <div className="text-center text-gray-500 py-12">
            <p>Haz clic en "Analizar con IA" para recibir feedback profesional sobre tu obra.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AnalysisView;