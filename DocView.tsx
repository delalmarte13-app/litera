
import React from 'react';
import { Target, Palette, Cpu, FileText, Layout, TrendingUp } from 'lucide-react';

const DocView: React.FC = () => {
  return (
    <div className="flex-1 bg-[#fdfcfb] overflow-y-auto p-6 md:p-16 selection:bg-accent-500/20">
      <div className="max-w-4xl mx-auto space-y-12 animate-in fade-in duration-1000">
        
        {/* Header Documento */}
        <header className="border-b-4 border-brand-900 pb-10 flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
          <div>
            <div className="flex items-center gap-4 mb-4">
               <div className="w-12 h-12 bg-brand-900 rounded-xl flex items-center justify-center text-white font-brand font-bold text-2xl shadow-2xl">L</div>
               <h1 className="text-6xl font-brand font-bold text-brand-900 tracking-tighter">LITERA</h1>
            </div>
            <p className="text-accent-600 font-bold tracking-[0.4em] uppercase text-sm">Protocolo Técnico Editorial v1.0</p>
          </div>
          <div className="text-left md:text-right text-[11px] text-gray-500 uppercase font-black leading-tight border-l-2 md:border-l-0 md:border-r-2 border-accent-500 px-4">
            Código: TALLER-MARKER-WC<br/>
            Estado: OPERATIVO<br/>
            Fecha: {new Date().toLocaleDateString('es-ES')}
          </div>
        </header>

        {/* Sección 1: Misión */}
        <section className="grid grid-cols-1 md:grid-cols-4 gap-10">
          <div className="md:col-span-1">
            <h2 className="flex items-center gap-3 text-brand-900 font-brand font-black uppercase text-xs tracking-widest mb-4">
              <Target size={18} className="text-accent-500" /> 01 / MISIÓN
            </h2>
          </div>
          <div className="md:col-span-3">
            <p className="text-2xl font-serif text-gray-900 leading-snug mb-6">
              "Democratizar la excelencia editorial integrando el diseño arquitectónico en la visualización literaria."
            </p>
            <p className="text-gray-600 leading-relaxed text-sm">
              LITERA es una suite de vanguardia para autores que no solo buscan escribir, sino construir un universo visual coherente. Nuestra IA actúa como un consultor senior que entiende el ritmo de la palabra y la precisión del trazo técnico.
            </p>
          </div>
        </section>

        {/* Sección 2: Parámetros del Artista */}
        <section className="bg-white p-10 rounded-3xl shadow-[0_20px_50px_rgba(0,0,0,0.05)] border border-gray-100 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-accent-500/5 rounded-full -mr-16 -mt-16"></div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-10 relative z-10">
            <div className="md:col-span-1">
              <h2 className="flex items-center gap-3 text-brand-900 font-brand font-black uppercase text-xs tracking-widest mb-4">
                <Palette size={18} className="text-accent-500" /> 02 / ESTÉTICA
              </h2>
            </div>
            <div className="md:col-span-3 space-y-8">
              <div>
                <h3 className="text-lg font-bold text-brand-900 mb-2 font-brand">Técnica: Realismo de Diseño</h3>
                <p className="text-gray-600 text-sm mb-4 italic">
                  Inspirado en los bocetos de interiorismo de alta gama.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <FeatureBox title="Rotulador Copic" detail="Trazos fluidos, degradados suaves y contornos técnicos definidos." />
                  <FeatureBox title="Acuarela Capilar" detail="Texturas orgánicas y transparencias que aportan alma a la estructura." />
                  <FeatureBox title="Luz Técnica" detail="Sombras a 45º y puntos de fuga arquitectónicos precisos." />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Sección 3: Capas de Servicio */}
        <section className="grid grid-cols-1 md:grid-cols-4 gap-10">
          <div className="md:col-span-1">
            <h2 className="flex items-center gap-3 text-brand-900 font-brand font-black uppercase text-xs tracking-widest mb-4">
              <Cpu size={18} className="text-accent-500" /> 03 / CAPAS
            </h2>
          </div>
          <div className="md:col-span-3 grid grid-cols-1 sm:grid-cols-2 gap-6">
             <LayerCard icon={<FileText />} title="Análisis de Estilo" desc="Gemini 3 Pro evalúa sintaxis, tono y viabilidad comercial." />
             <LayerCard icon={<Layout />} title="Formatos Pro" desc="Maquetación automática para Novela, Ensayo y Poesía." />
             <LayerCard icon={<TrendingUp />} title="Match de Mercado" desc="Localización de concursos literarios nacionales e internacionales." />
             <LayerCard icon={<Palette />} title="Visual Studio" desc="Generación de arte conceptual sincronizado con el texto." />
          </div>
        </section>

        {/* Footer */}
        <footer className="pt-20 pb-10 border-t border-gray-100 flex flex-col md:flex-row justify-between items-center gap-4">
          <span className="text-[10px] font-black uppercase tracking-[0.3em] text-gray-400">© 2024 LITERA • Taller de Edición Inteligente</span>
          <div className="flex gap-6">
             <div className="w-3 h-3 rounded-full bg-brand-900"></div>
             <div className="w-3 h-3 rounded-full bg-accent-500"></div>
             <div className="w-3 h-3 rounded-full bg-gray-200"></div>
          </div>
        </footer>
      </div>
    </div>
  );
};

const FeatureBox = ({ title, detail }: { title: string; detail: string }) => (
  <div className="p-4 bg-gray-50 rounded-xl border border-gray-100">
    <h4 className="text-xs font-black text-brand-900 mb-1 uppercase tracking-tighter">{title}</h4>
    <p className="text-[10px] text-gray-500 leading-tight">{detail}</p>
  </div>
);

const LayerCard = ({ icon, title, desc }: { icon: React.ReactNode; title: string; desc: string }) => (
  <div className="p-6 border border-gray-200 rounded-2xl hover:border-accent-500 transition-all hover:bg-white group cursor-default">
    <div className="text-brand-900 mb-4 group-hover:scale-110 transition-transform origin-left">{icon}</div>
    <h4 className="font-brand font-bold text-sm text-brand-900 mb-2 uppercase">{title}</h4>
    <p className="text-xs text-gray-500 leading-relaxed">{desc}</p>
  </div>
);

export default DocView;
