
import React from 'react';
import { BookOpen, PenTool, Layout, Image as ImageIcon, TrendingUp, Plus, Trash2, Settings, Info, Languages, History, Wand2, MessageSquare, Sparkles, Volume2, Bot } from 'lucide-react';
import { Manuscript, AppView } from '../types';

interface SidebarProps {
  manuscripts: Manuscript[];
  currentId: string | null;
  currentView: AppView;
  onSelectManuscript: (id: string) => void;
  onChangeView: (view: AppView) => void;
  onCreate: () => void;
  onDelete: (id: string, e: React.MouseEvent) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ 
  manuscripts, currentId, currentView, 
  onSelectManuscript, onChangeView, onCreate, onDelete 
}) => {
  return (
    <div className="w-20 lg:w-64 bg-brand-900 text-gray-400 flex flex-col h-full border-r border-brand-800 flex-shrink-0 z-30 transition-all duration-300">
      
      {/* Brand */}
      <div className="h-20 flex items-center justify-center lg:justify-start lg:px-6 border-b border-brand-800">
        <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center text-brand-900 font-serif font-bold text-xl shadow-[0_0_15px_rgba(255,255,255,0.2)]">
          L
        </div>
        <span className="ml-3 text-white font-brand font-semibold tracking-widest text-lg hidden lg:block">LITERA</span>
      </div>

      {/* Main Navigation (Modes) */}
      <div className="flex flex-col py-6 gap-1 border-b border-brand-800">
        <NavButton 
            active={currentView === 'EDITOR'} 
            icon={<PenTool size={18} />} 
            label="Escribir" 
            onClick={() => onChangeView('EDITOR')} 
        />
        <NavButton 
            active={currentView === 'REWRITE'} 
            icon={<Wand2 size={18} />} 
            label="Reescritura PRO" 
            onClick={() => onChangeView('REWRITE')} 
        />
        <NavButton 
            active={currentView === 'DIRECTOR'} 
            icon={<MessageSquare size={18} />} 
            label="Director Editorial" 
            onClick={() => onChangeView('DIRECTOR')} 
        />
        <NavButton 
            active={currentView === 'CREATIVE'} 
            icon={<Sparkles size={18} />} 
            label="Dpto. Creativo" 
            onClick={() => onChangeView('CREATIVE')} 
        />
        <NavButton 
            active={currentView === 'ART'} 
            icon={<ImageIcon size={18} />} 
            label="Arte / Ilustrar" 
            onClick={() => onChangeView('ART')} 
        />
        <NavButton 
            active={currentView === 'LAYOUT'} 
            icon={<Layout size={18} />} 
            label="Maquetar KDP" 
            onClick={() => onChangeView('LAYOUT')} 
        />
        <NavButton 
            active={currentView === 'TRANSLATE'} 
            icon={<Languages size={18} />} 
            label="Traductor PRO" 
            onClick={() => onChangeView('TRANSLATE')} 
        />
        <NavButton 
            active={currentView === 'AUTONOMOUS'} 
            icon={<Bot size={18} />} 
            label="Agente Autónomo" 
            onClick={() => onChangeView('AUTONOMOUS')} 
        />
        <NavButton 
            active={currentView === 'AUDIO'} 
            icon={<Volume2 size={18} />} 
            label="Narrador de Audio" 
            onClick={() => onChangeView('AUDIO')} 
        />
        <NavButton 
            active={currentView === 'HISTORY'} 
            icon={<History size={18} />} 
            label="Historial" 
            onClick={() => onChangeView('HISTORY')} 
        />
        <NavButton 
            active={currentView === 'DOCS'} 
            icon={<Info size={18} />} 
            label="Misión" 
            onClick={() => onChangeView('DOCS')} 
        />
      </div>
      
      {/* Manuscript List */}
      <div className="flex-1 overflow-y-auto p-3 space-y-1 custom-scrollbar">
        <div className="px-2 mb-2 flex items-center justify-between">
           <span className="text-xs font-bold uppercase tracking-wider text-gray-600 hidden lg:block">Borradores</span>
           <button onClick={onCreate} className="p-1 hover:bg-brand-800 rounded text-gray-300 hover:text-white transition-colors">
             <Plus size={16} />
           </button>
        </div>

        {manuscripts.map((m) => (
          <div
            key={m.id}
            onClick={() => onSelectManuscript(m.id)}
            className={`group flex items-center justify-between p-2 rounded-lg cursor-pointer transition-all ${
              currentId === m.id 
                ? 'bg-brand-800 text-white shadow-md' 
                : 'hover:bg-brand-800/50 hover:text-gray-200'
            }`}
          >
            <div className="flex items-center gap-3 overflow-hidden">
                <div className={`shrink-0 w-1 h-8 rounded-full ${currentId === m.id ? 'bg-accent-500' : 'bg-transparent group-hover:bg-gray-700'}`}></div>
                <span className="truncate text-sm font-medium hidden lg:block">{m.title || 'Sin Título'}</span>
            </div>
            
            <button
              onClick={(e) => onDelete(m.id, e)}
              className="hidden lg:block p-1.5 opacity-0 group-hover:opacity-100 hover:text-red-400 transition-opacity"
            >
              <Trash2 size={14} />
            </button>
          </div>
        ))}
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-brand-800 flex flex-col gap-2">
        <div className="flex items-center gap-3 p-2 rounded-lg hover:bg-brand-800 cursor-pointer text-gray-500 hover:text-white transition-colors">
            <Settings size={20} />
            <span className="text-sm hidden lg:block">Configuración</span>
        </div>
      </div>
    </div>
  );
};

const NavButton: React.FC<{ active: boolean; icon: React.ReactNode; label: string; onClick: () => void }> = ({ active, icon, label, onClick }) => (
    <button 
        onClick={onClick}
        className={`w-full flex items-center gap-4 px-4 py-3 border-l-4 transition-all ${
            active 
            ? 'border-accent-500 bg-brand-800 text-white' 
            : 'border-transparent text-gray-500 hover:text-gray-300 hover:bg-brand-800/30'
        }`}
    >
        <div className="shrink-0">{icon}</div>
        <span className="font-medium text-sm hidden lg:block">{label}</span>
    </button>
);

export default Sidebar;
