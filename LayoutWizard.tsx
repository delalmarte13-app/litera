import React, { useState, useEffect } from 'react';
import { 
  Layout, Type, AlignJustify, AlignLeft, Check, Download, Layers, Eye, 
  FileText, Sparkles, BookOpen, Compass, Sliders, Printer, ArrowRight, HelpCircle
} from 'lucide-react';
import { Manuscript } from '../types';

interface Props {
  manuscript: Manuscript;
  onUpdate: (m: Manuscript) => void;
  addToast: (type: 'success' | 'error' | 'info', msg: string) => void;
}

interface TrimFormat {
  id: string;
  name: string;
  width: string; // standard display width
  height: string;
  physicalSize: string;
  gutter: string;
  margins: string;
  desc: string;
}

const TRIM_FORMATS: TrimFormat[] = [
  { id: '6x9', name: 'KDP Estándar (6" x 9")', width: '15.24cm', height: '22.86cm', physicalSize: '152.4 x 228.6 mm', gutter: '1.9cm', margins: '1.8cm', desc: 'Novela de ficción estándar y biografías.' },
  { id: '5.5x8.5', name: 'KDP Compacto (5.5" x 8.5")', width: '13.97cm', height: '21.59cm', physicalSize: '139.7 x 215.9 mm', gutter: '1.6cm', margins: '1.5cm', desc: 'Poesía, relatos cortos o ediciones de bolsillo.' },
  { id: '5x8', name: 'KDP Bolsillo (5" x 8")', width: '12.7cm', height: '20.32cm', physicalSize: '127.0 x 203.2 mm', gutter: '1.5cm', margins: '1.4cm', desc: 'Libros económicos densos y literatura de viaje.' },
  { id: 'a5_booklet', name: 'Folleto A5 (A4 Horizontal Plegado)', width: '21cm', height: '14.85cm', physicalSize: 'A4 horizontal plegado (210 x 148.5 mm)', gutter: '1.2cm', margins: '1.2cm', desc: 'Imposición de folleto para impresión a doble cara. Se dobla por la mitad.' }
];

const FONTS = [
  { id: 'EB Garamond, serif', name: 'EB Garamond Premium', googleFont: 'EB+Garamond:ital,wght@0,400;0,600;1,400&display=swap', style: { fontFamily: '"EB Garamond", serif' }, desc: 'Clásica para novelas de ficción histórica y fantasía.' },
  { id: 'Playfair Display, serif', name: 'Playfair Display Elegant', googleFont: 'Playfair+Display:ital,wght@0,400;0,700;1,400&display=swap', style: { fontFamily: '"Playfair Display", serif' }, desc: 'Elegante y sublime para encabezados y colecciones.' },
  { id: 'Lora, serif', name: 'Lora Editorial', googleFont: 'Lora:ital,wght@0,400;0,600;1,400&display=swap', style: { fontFamily: '"Lora", serif' }, desc: 'Excelente contraste y legibilidad para narrativa contemporánea.' },
  { id: 'system-ui, sans-serif', name: 'Inter Moderno', googleFont: null, style: { fontFamily: 'system-ui, sans-serif' }, desc: 'Estilo racional y limpio para manuales técnicos y poesía contemporánea.' }
];

const LayoutWizard: React.FC<Props> = ({ manuscript, onUpdate, addToast }) => {
  const [selectedFormatId, setSelectedFormatId] = useState<string>(manuscript.customMargins || '6x9');
  const [fontFamily, setFontFamily] = useState<string>(manuscript.customFontFamily || 'EB Garamond, serif');
  const [fontSize, setFontSize] = useState<string>(manuscript.customFontSize || '11pt');
  const [lineHeight, setLineHeight] = useState<string>(manuscript.customLineHeight || '1.5');
  const [alignment, setAlignment] = useState<'justified' | 'left'>('justified');
  const [dropCap, setDropCap] = useState<boolean>(manuscript.customBleed || true);
  const [showMarginsGuide, setShowMarginsGuide] = useState<boolean>(true);
  const [letterSpacing, setLetterSpacing] = useState<string>('normal'); // normal, wide, wider
  const [wordsPerPage, setWordsPerPage] = useState<number>(180); // adjustable words per page for imposition booklet
  
  const [bookletSheetIndex, setBookletSheetIndex] = useState<number>(0);
  const [bookletSide, setBookletSide] = useState<'front' | 'back'>('front');

  const format = TRIM_FORMATS.find(f => f.id === selectedFormatId) || TRIM_FORMATS[0];

  // Dynamic Google Font Injection
  useEffect(() => {
    const activeFont = FONTS.find(f => f.id === fontFamily);
    if (activeFont && activeFont.googleFont) {
      const linkId = 'layout-google-font';
      let linkElement = document.getElementById(linkId) as HTMLLinkElement;
      if (!linkElement) {
        linkElement = document.createElement('link');
        linkElement.id = linkId;
        linkElement.rel = 'stylesheet';
        document.head.appendChild(linkElement);
      }
      linkElement.href = `https://fonts.googleapis.com/css2?family=${activeFont.googleFont}`;
    }
  }, [fontFamily]);

  const handleSaveConfig = () => {
    onUpdate({
      ...manuscript,
      customMargins: selectedFormatId,
      customFontFamily: fontFamily,
      customFontSize: fontSize,
      customLineHeight: lineHeight,
      customBleed: dropCap,
    });
    addToast('success', 'Ajustes de maquetación guardados en el borrador');
  };

  // Pagination for Booklet Imposition
  const getPaginatedBooklet = () => {
    if (!manuscript.content) return [];
    
    // Split into paragraphs
    const paragraphs = manuscript.content.split(/\n+/).filter(Boolean);
    const pages: string[][] = [];
    let currentPage: string[] = [];
    let currentWordCount = 0;

    paragraphs.forEach((p) => {
      currentPage.push(p);
      currentWordCount += p.split(/\s+/).length;
      if (currentWordCount >= wordsPerPage) {
        pages.push(currentPage);
        currentPage = [];
        currentWordCount = 0;
      }
    });

    if (currentPage.length > 0) {
      pages.push(currentPage);
    }

    // Force total pages to be a multiple of 4
    while (pages.length === 0 || pages.length % 4 !== 0) {
      pages.push(["(Página vacía para mantener el pliego de encuadernación)"]);
    }

    return pages;
  };

  const paginatedPages = getPaginatedBooklet();
  const totalSheets = paginatedPages.length / 4;

  // Imposition mapping calculation
  const getImpositionPagesForSheet = (sheetIdx: number, side: 'front' | 'back') => {
    const N = paginatedPages.length;
    let leftPageIdx = 0;
    let rightPageIdx = 0;

    if (side === 'front') {
      leftPageIdx = N - (2 * sheetIdx) - 1;
      rightPageIdx = 2 * sheetIdx;
    } else {
      leftPageIdx = (2 * sheetIdx) + 1;
      rightPageIdx = N - (2 * sheetIdx) - 2;
    }

    return {
      leftPage: paginatedPages[leftPageIdx] || [],
      rightPage: paginatedPages[rightPageIdx] || [],
      leftPageNumber: leftPageIdx + 1,
      rightPageNumber: rightPageIdx + 1,
      isCoverSheet: sheetIdx === 0 && side === 'front'
    };
  };

  const currentBookletData = getImpositionPagesForSheet(bookletSheetIndex, bookletSide);

  // Generate downloadable HTML printing package supporting both standard KDP and Booklet
  const handleExportHTMLPackage = () => {
    const rawParagraphs = manuscript.content.split(/\n+/).filter(Boolean);
    
    let htmlContent = '';
    
    if (selectedFormatId === 'a5_booklet') {
      // Booklet Imposition Export
      const N = paginatedPages.length;
      let sheetsHTML = '';

      for (let s = 0; s < totalSheets; s++) {
        const front = getImpositionPagesForSheet(s, 'front');
        const back = getImpositionPagesForSheet(s, 'back');

        // Front Side
        sheetsHTML += `
        <div class="sheet-container print-page">
          <div class="page-half border-right">
            <span class="page-num">${front.leftPageNumber}</span>
            <div class="page-inner">
              ${front.leftPage.map((p, idx) => `<p class="${idx === 0 && dropCap ? 'first-paragraph' : 'body-paragraph'}">${p}</p>`).join('')}
            </div>
          </div>
          <div class="page-half">
            <span class="page-num">${front.rightPageNumber}</span>
            <div class="page-inner">
              ${front.rightPage.map((p, idx) => `<p class="${idx === 0 && dropCap ? 'first-paragraph' : 'body-paragraph'}">${p}</p>`).join('')}
            </div>
          </div>
        </div>
        `;

        // Back Side
        sheetsHTML += `
        <div class="sheet-container print-page">
          <div class="page-half border-right">
            <span class="page-num">${back.leftPageNumber}</span>
            <div class="page-inner">
              ${back.leftPage.map((p, idx) => `<p class="${idx === 0 && dropCap ? 'first-paragraph' : 'body-paragraph'}">${p}</p>`).join('')}
            </div>
          </div>
          <div class="page-half">
            <span class="page-num">${back.rightPageNumber}</span>
            <div class="page-inner">
              ${back.rightPage.map((p, idx) => `<p class="${idx === 0 && dropCap ? 'first-paragraph' : 'body-paragraph'}">${p}</p>`).join('')}
            </div>
          </div>
        </div>
        `;
      }

      htmlContent = `
      <!DOCTYPE html>
      <html lang="es">
      <head>
        <meta charset="UTF-8">
        <title>FOLLETO A5 IMPRIMIBLE - ${manuscript.title}</title>
        <style>
          @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,700;1,400&family=Lora:ital,wght@0,400;0,600;1,400&display=swap');
          @page {
            size: A4 landscape;
            margin: 0;
          }
          body {
            margin: 0;
            padding: 0;
            font-family: ${fontFamily === 'system-ui, sans-serif' ? 'sans-serif' : '"Lora", serif'};
            font-size: ${fontSize};
            line-height: ${lineHeight};
            text-rendering: optimizeLegibility;
            background: #e0e0e0;
          }
          .sheet-container {
            width: 297mm;
            height: 210mm;
            background: white;
            box-sizing: border-box;
            display: flex;
            position: relative;
            page-break-after: always;
            margin: 20px auto;
            box-shadow: 0 4px 10px rgba(0,0,0,0.15);
          }
          @media print {
            body { background: none; }
            .sheet-container {
              margin: 0;
              box-shadow: none;
              page-break-after: always;
            }
          }
          .page-half {
            width: 148.5mm;
            height: 210mm;
            box-sizing: border-box;
            padding: 25mm 20mm;
            position: relative;
            display: flex;
            flex-direction: column;
            justify-content: space-between;
          }
          .border-right {
            border-right: 1px dashed #ddd;
          }
          @media print {
            .border-right { border-right: none; }
          }
          .page-inner {
            flex-1;
            overflow: hidden;
          }
          p {
            margin: 0;
            text-align: justify;
            text-justify: inter-word;
            margin-bottom: 0.5em;
          }
          p.body-paragraph {
            text-indent: 1.5em;
          }
          p.first-paragraph {
            text-indent: 0;
          }
          .page-num {
            position: absolute;
            bottom: 12mm;
            left: 50%;
            transform: translateX(-50%);
            font-family: monospace;
            font-size: 10pt;
            color: #777;
          }
        </style>
      </head>
      <body>
        <div style="background: #222; color: #fff; padding: 15px; text-align: center; font-family: sans-serif;" class="no-print">
          <h2 style="margin: 0 0 5px 0;">Maquetación de Folleto A5 Listo para Impresión Doble Cara</h2>
          <p style="margin: 0; font-size: 13px;">Imprime en hojas <strong>A4 en horizontal a doble cara (volteando en el borde corto)</strong>, luego dobla las hojas juntas para armar el cuadernillo.</p>
          <button onclick="window.print()" style="margin-top: 10px; background: #10b981; border: none; color: white; padding: 8px 16px; font-weight: bold; border-radius: 5px; cursor: pointer;">Imprimir/Guardar PDF</button>
        </div>
        ${sheetsHTML}
      </body>
      </html>
      `;
    } else {
      // Standard KDP Print Page Export
      const processedContentHTML = rawParagraphs.map((p, idx) => {
        const isFirst = idx === 0 || p.startsWith('Capítulo') || p.startsWith('CAPÍTULO');
        let pText = p;
        if (isFirst && dropCap && p.length > 5 && !p.startsWith('Capítulo') && !p.startsWith('CAPÍTULO')) {
          const firstLetter = pText.charAt(0);
          const restOfText = pText.slice(1);
          pText = `<span class="drop-cap">${firstLetter}</span>${restOfText}`;
        }
        const classList = [
          alignment === 'justified' ? 'justified' : 'left',
          isFirst ? 'first-paragraph' : 'body-paragraph'
        ].join(' ');

        return `<p class="${classList}">${pText}</p>`;
      }).join('\n');

      htmlContent = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <title>LITERA KDP - ${manuscript.title}</title>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,700;1,400&family=Lora:ital,wght@0,400;0,600;1,400&display=swap');
    
    @page {
      size: ${format.id === '6x9' ? '6in 9in' : format.id === '5.5x8.5' ? '5.5in 8.5in' : '5in 8in'};
      margin-top: 20mm;
      margin-bottom: 20mm;
      margin-inside: ${format.gutter};
      margin-outside: ${format.margins};
    }

    body {
      margin: 0;
      padding: 40px;
      font-family: ${fontFamily === 'system-ui, sans-serif' ? 'sans-serif' : '"Lora", serif'};
      font-size: ${fontSize};
      line-height: ${lineHeight};
      text-rendering: optimizeLegibility;
      background: #fafaf9;
    }

    .book-container {
      max-width: 600px;
      margin: 0 auto;
      background: white;
      padding: 50px;
      box-shadow: 0 4px 15px rgba(0,0,0,0.05);
      border-radius: 8px;
    }

    h1.book-title {
      font-family: "Playfair Display", serif;
      text-align: center;
      font-size: 2.2em;
      margin-top: 40px;
      margin-bottom: 60px;
    }

    p {
      margin: 0;
      text-align: ${alignment === 'justified' ? 'justify' : 'left'};
      text-justify: inter-word;
      margin-bottom: 0.5em;
    }

    p.body-paragraph {
      text-indent: 1.5em;
    }

    p.first-paragraph {
      text-indent: 0;
      margin-top: 1.5em;
    }

    .drop-cap {
      float: left;
      font-family: "Playfair Display", serif;
      font-size: 3.5em;
      line-height: 0.8em;
      margin-top: 0.1em;
      margin-right: 0.1em;
      font-weight: bold;
    }
  </style>
</head>
<body>
  <div class="book-container">
    <h1 class="book-title">${manuscript.title}</h1>
    <div class="book-content">
      ${processedContentHTML}
    </div>
  </div>
</body>
</html>`;
    }

    const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `maquetacion_${selectedFormatId}_${manuscript.title.toLowerCase().replace(/[^a-z0-9]/g, '_')}.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    addToast('success', '¡Archivo de maquetación editable descargado!');
  };

  // Live render paragraphs in mockup KDP view
  const renderParagraphsWithTypography = () => {
    if (!manuscript.content) {
      return (
        <p className="text-gray-400 italic text-center py-20">
          El contenido está vacío. Agrega texto en el editor para visualizar.
        </p>
      );
    }

    const paragraphs = manuscript.content.split(/\n+/).filter(Boolean);
    return paragraphs.map((p, idx) => {
      const isFirst = idx === 0 || p.startsWith('Capítulo') || p.startsWith('CAPÍTULO');
      
      if (idx === 0 && dropCap && p.length > 5) {
        const firstLetter = p.charAt(0);
        const restOfText = p.slice(1);
        return (
          <p
            key={idx}
            className={`leading-relaxed mb-2 ${alignment === 'justified' ? 'text-justify' : 'text-left'}`}
            style={{ fontSize, lineHeight, letterSpacing }}
          >
            <span className="float-left text-4xl font-extrabold font-serif mr-2 mt-1 leading-[0.8] text-brand-900 bg-gray-50 border border-gray-150 p-1 rounded">
              {firstLetter}
            </span>
            {restOfText}
          </p>
        );
      }

      return (
        <p
          key={idx}
          className={`mb-2 leading-relaxed ${alignment === 'justified' ? 'text-justify' : 'text-left'}`}
          style={{
            fontSize,
            lineHeight,
            letterSpacing,
            textIndent: isFirst ? '0px' : '1.5em',
            textAlignLast: alignment === 'justified' ? 'left' : 'auto'
          }}
        >
          {p}
        </p>
      );
    });
  };

  return (
    <div className="flex h-full bg-[#f4f3ef] overflow-hidden">
      
      {/* Sidebar Controls Panel */}
      <div className="w-80 bg-white border-r border-gray-200 flex flex-col shrink-0 z-10">
        <div className="p-6 border-b border-gray-200 bg-gray-50/50">
          <h2 className="text-2xl font-brand font-black text-brand-900 mb-1 flex items-center gap-2">
            <Layout size={20} className="text-indigo-600" /> Editorial Layout
          </h2>
          <p className="text-xs text-gray-400">Taller de Maquetación de Precisión Editorial</p>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-6 custom-scrollbar">
          
          {/* Trim Formats Selector */}
          <div className="space-y-3">
            <label className="block text-xs font-black text-gray-400 uppercase tracking-widest flex items-center gap-1">
              <Compass size={12} /> 1. Formato de Destino
            </label>
            <div className="space-y-2">
              {TRIM_FORMATS.map((tf) => (
                <div
                  key={tf.id}
                  onClick={() => {
                    setSelectedFormatId(tf.id);
                    if (tf.id === 'a5_booklet') {
                      addToast('info', 'Formato Folleto Impresivo A5 activado con cálculo de imposición.');
                    }
                  }}
                  className={`p-3 rounded-xl border-2 cursor-pointer transition-all ${
                    selectedFormatId === tf.id
                      ? 'border-brand-900 bg-brand-50/10 shadow-sm'
                      : 'border-gray-100 hover:border-gray-200'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-xs text-brand-950">{tf.name}</span>
                    {selectedFormatId === tf.id && <Check size={14} className="text-brand-900 font-bold" />}
                  </div>
                  <div className="flex justify-between text-[9px] text-gray-400 font-mono mb-1">
                    <span>Tamaño: {tf.physicalSize}</span>
                  </div>
                  <p className="text-[10px] text-gray-400 leading-tight font-serif">{tf.desc}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Booklet Word Slider (Only shows when booklet format is active) */}
          {selectedFormatId === 'a5_booklet' && (
            <div className="bg-brand-50/30 p-4 rounded-xl border border-brand-100/50 space-y-3">
              <label className="block text-[10px] font-black text-brand-900 uppercase tracking-wide">Densidad del Folleto (A5)</label>
              <div className="flex justify-between text-xs font-semibold">
                <span>Palabras por Página</span>
                <span className="font-mono">{wordsPerPage}</span>
              </div>
              <input
                type="range"
                min="100"
                max="300"
                step="10"
                value={wordsPerPage}
                onChange={(e) => setWordsPerPage(parseInt(e.target.value))}
                className="w-full accent-brand-900 h-1.5 bg-gray-100 rounded-lg"
              />
              <p className="text-[9px] text-gray-400 leading-normal font-serif">
                Ajusta la cantidad de palabras que caben por página de folleto para estructurar los pliegos de 4 páginas.
              </p>
            </div>
          )}

          {/* Font Typography selection */}
          <div className="space-y-3">
            <label className="block text-xs font-black text-gray-400 uppercase tracking-widest flex items-center gap-1">
              <Type size={12} /> 2. Estilo Tipográfico
            </label>
            <div className="space-y-2">
              {FONTS.map((font) => (
                <div
                  key={font.id}
                  onClick={() => setFontFamily(font.id)}
                  className={`p-3 rounded-xl border-2 cursor-pointer transition-all ${
                    fontFamily === font.id
                      ? 'border-brand-900 bg-gray-50/50'
                      : 'border-gray-100 hover:border-gray-200'
                  }`}
                >
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-xs font-bold text-gray-800" style={font.style}>{font.name}</span>
                    {fontFamily === font.id && <Check size={13} className="text-brand-900" />}
                  </div>
                  <p className="text-[10px] text-gray-400 leading-tight font-serif">{font.desc}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Professional Layout adjustments */}
          <div className="space-y-4">
            <label className="block text-xs font-black text-gray-400 uppercase tracking-widest flex items-center gap-1">
              <Sliders size={12} /> 3. Formato del Texto
            </label>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Tamaño Letra</label>
                <select
                  value={fontSize}
                  onChange={(e) => setFontSize(e.target.value)}
                  className="w-full p-2.5 bg-gray-50 rounded-xl text-xs font-bold text-gray-700 border-none outline-none focus:ring-1 focus:ring-brand-900"
                >
                  <option value="10pt">10pt (Compacto)</option>
                  <option value="11pt">11pt (Estándar)</option>
                  <option value="12pt">12pt (Tradicional)</option>
                  <option value="13pt">13pt (Poesía/Grande)</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Interlineado</label>
                <select
                  value={lineHeight}
                  onChange={(e) => setLineHeight(e.target.value)}
                  className="w-full p-2.5 bg-gray-50 rounded-xl text-xs font-bold text-gray-700 border-none outline-none focus:ring-1 focus:ring-brand-900"
                >
                  <option value="1.3">1.3 (Compacto)</option>
                  <option value="1.5">1.5 (Estándar)</option>
                  <option value="1.7">1.7 (Aireado)</option>
                </select>
              </div>
            </div>

            {/* Letter spacing tracking */}
            <div>
              <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Espaciado de Letras (Tracking)</label>
              <select
                value={letterSpacing}
                onChange={(e) => setLetterSpacing(e.target.value)}
                className="w-full p-2.5 bg-gray-50 rounded-xl text-xs font-bold text-gray-700 border-none outline-none focus:ring-1 focus:ring-brand-900"
              >
                <option value="normal">Normal</option>
                <option value="0.025em">Estilo Clásico (+1%)</option>
                <option value="0.05em">Estilo Lírico (+2%)</option>
              </select>
            </div>

            {/* Alignment button switches */}
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
              <span className="text-xs font-bold text-gray-600">Alineación</span>
              <div className="flex gap-1 bg-white p-1 rounded-lg border border-gray-150">
                <button
                  onClick={() => setAlignment('justified')}
                  className={`p-1.5 rounded transition-all ${alignment === 'justified' ? 'bg-brand-900 text-white' : 'text-gray-400 hover:bg-gray-100'}`}
                  title="Justificado Editorial de Alta Precisión"
                >
                  <AlignJustify size={14} />
                </button>
                <button
                  onClick={() => setAlignment('left')}
                  className={`p-1.5 rounded transition-all ${alignment === 'left' ? 'bg-brand-900 text-white' : 'text-gray-400 hover:bg-gray-100'}`}
                  title="Alineado a la Izquierda"
                >
                  <AlignLeft size={14} />
                </button>
              </div>
            </div>

            {/* DropCap toggle */}
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
              <span className="text-xs font-bold text-gray-600">Letra Capital</span>
              <button
                onClick={() => setDropCap(!dropCap)}
                className={`w-10 h-6 rounded-full p-1 transition-all ${dropCap ? 'bg-brand-900 flex justify-end' : 'bg-gray-200 flex justify-start'}`}
              >
                <span className="w-4 h-4 rounded-full bg-white shadow-md"></span>
              </button>
            </div>

            {/* Margin visual guides */}
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
              <span className="text-xs font-bold text-gray-600">Guías de Imprenta</span>
              <button
                onClick={() => setShowMarginsGuide(!showMarginsGuide)}
                className={`w-10 h-6 rounded-full p-1 transition-all ${showMarginsGuide ? 'bg-brand-900 flex justify-end' : 'bg-gray-200 flex justify-start'}`}
              >
                <span className="w-4 h-4 rounded-full bg-white shadow-md"></span>
              </button>
            </div>

          </div>

        </div>

        {/* Primary Action Buttons */}
        <div className="p-4 border-t border-gray-200 bg-gray-50 space-y-2 shrink-0">
          <button
            onClick={handleExportHTMLPackage}
            className="w-full py-3.5 bg-brand-900 hover:bg-black text-white rounded-2xl font-brand font-black uppercase tracking-widest text-[11px] flex justify-center items-center gap-2 transition-all shadow-md active:scale-95"
          >
            <Download size={14} />
            <span>Descargar Archivo Editable</span>
          </button>

          <button
            onClick={handleSaveConfig}
            className="w-full py-2 bg-white hover:bg-gray-50 text-gray-700 rounded-xl font-bold uppercase tracking-widest text-[9px] border border-gray-200 transition-colors"
          >
            Guardar Configuración
          </button>
        </div>
      </div>

      {/* Main Dynamic Workspace Preview Stage */}
      <div className="flex-1 overflow-y-auto p-8 flex flex-col items-center custom-scrollbar">
        
        {selectedFormatId === 'a5_booklet' ? (
          /* BOOKLET IMPOSITION GRAPHICAL INTERACTIVE VIEW */
          <div className="w-full max-w-4xl space-y-6">
            
            {/* Header info bar */}
            <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl">
                  <Printer size={20} />
                </div>
                <div>
                  <h3 className="font-brand font-black text-brand-900 text-sm">Visualizador de Pliegos de Imposición (A5 Booklet)</h3>
                  <p className="text-[10px] text-gray-400 font-serif">Simulación del pliego horizontal A4 que se doblará por la mitad. Total: {paginatedPages.length} páginas en {totalSheets} hojas.</p>
                </div>
              </div>

              {/* Page Side / Sheet selection */}
              <div className="flex items-center gap-2">
                <div>
                  <label className="block text-[8px] font-black text-gray-400 uppercase tracking-widest mb-1">Hojas A4</label>
                  <select
                    value={bookletSheetIndex}
                    onChange={(e) => setBookletSheetIndex(parseInt(e.target.value))}
                    className="p-1.5 bg-gray-100 rounded-lg text-xs font-bold border-none"
                  >
                    {Array.from({ length: totalSheets }).map((_, idx) => (
                      <option key={idx} value={idx}>Pliego {idx + 1} (Hojas {idx * 2 + 1}-{idx * 2 + 2})</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[8px] font-black text-gray-400 uppercase tracking-widest mb-1">Cara de Impresión</label>
                  <div className="flex bg-gray-100 p-1 rounded-lg">
                    <button
                      onClick={() => setBookletSide('front')}
                      className={`px-2 py-1 text-xs font-bold rounded ${bookletSide === 'front' ? 'bg-white text-indigo-600 shadow-sm' : 'text-gray-500'}`}
                    >
                      Anverso (Fronte)
                    </button>
                    <button
                      onClick={() => setBookletSide('back')}
                      className={`px-2 py-1 text-xs font-bold rounded ${bookletSide === 'back' ? 'bg-white text-indigo-600 shadow-sm' : 'text-gray-500'}`}
                    >
                      Reverso (Dorso)
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Impose diagram sheet container */}
            <div 
              className="bg-white shadow-2xl transition-all duration-500 ease-in-out relative border-2 border-dashed border-gray-300 rounded-lg flex justify-between overflow-hidden"
              style={{
                width: format.width, // A4 aspect-ratio landscape
                height: format.height,
                fontFamily: fontFamily,
                padding: '1.2cm'
              }}
            >
              
              {/* Dynamic bleed line helper */}
              {showMarginsGuide && (
                <>
                  <div className="absolute inset-2 border border-red-200 pointer-events-none select-none rounded">
                    <span className="absolute -top-3 left-1 text-[7px] text-red-400 font-mono">Línea de Corte (Bleed Line)</span>
                  </div>
                  {/* Spine Fold dash line in the center */}
                  <div className="absolute top-0 bottom-0 left-1/2 -translate-x-1/2 border-l-2 border-dashed border-indigo-400/50 flex flex-col justify-between items-center py-4 pointer-events-none select-none">
                    <span className="bg-indigo-50 text-indigo-600 text-[8px] font-black uppercase px-2 py-0.5 rounded shadow-sm">Doblar Aquí (Eje de Plegado)</span>
                    <span className="bg-indigo-50 text-indigo-600 text-[8px] font-black uppercase px-2 py-0.5 rounded shadow-sm">Grapa Central</span>
                  </div>
                </>
              )}

              {/* LEFT HALF OF A4 SHEET */}
              <div className="w-[48%] flex flex-col justify-between h-full relative p-3">
                <span className="absolute top-0 left-0 bg-gray-100 text-[9px] font-bold font-mono px-2 py-0.5 rounded">Pág. {currentBookletData.leftPageNumber}</span>
                
                {/* Content body left */}
                <div className="flex-1 mt-6 overflow-hidden text-gray-800 text-xs text-justify font-serif leading-relaxed select-text">
                  {currentBookletData.leftPage.map((p, idx) => (
                    <p key={idx} className="mb-1 text-[11px]" style={{ textIndent: idx === 0 ? '0px' : '1em' }}>{p}</p>
                  ))}
                </div>

                <div className="text-center text-[10px] font-mono text-gray-400 select-none">
                  - {currentBookletData.leftPageNumber} -
                </div>
              </div>

              {/* RIGHT HALF OF A4 SHEET */}
              <div className="w-[48%] flex flex-col justify-between h-full relative p-3 border-l border-gray-100">
                <span className="absolute top-0 left-0 bg-gray-100 text-[9px] font-bold font-mono px-2 py-0.5 rounded">Pág. {currentBookletData.rightPageNumber}</span>
                
                {/* Content body right */}
                <div className="flex-1 mt-6 overflow-hidden text-gray-800 text-xs text-justify font-serif leading-relaxed select-text">
                  {currentBookletData.rightPage.map((p, idx) => (
                    <p key={idx} className="mb-1 text-[11px]" style={{ textIndent: idx === 0 ? '0px' : '1em' }}>{p}</p>
                  ))}
                </div>

                <div className="text-center text-[10px] font-mono text-gray-400 select-none">
                  - {currentBookletData.rightPageNumber} -
                </div>
              </div>

            </div>

            {/* Explanatory notes about Booklet */}
            <div className="p-4 bg-brand-50 border border-brand-100 rounded-2xl text-xs text-brand-900 font-serif leading-relaxed flex gap-3">
              <HelpCircle size={20} className="shrink-0 text-brand-800 mt-0.5" />
              <div>
                <strong className="font-sans font-black uppercase text-[10px] tracking-wide block mb-1">Métrica de Imposición Folleto (Libreta A5)</strong>
                El algoritmo mapea automáticamente los folios para que, al imprimir a doble cara por el borde corto de la hoja A4 y plegarlas juntas por la mitad, las páginas queden ordenadas correlativamente 1, 2, 3... con la portada en la hoja inicial y la contraportada al reverso de la misma.
              </div>
            </div>

          </div>
        ) : (
          /* STANDARD AMAZON KDP PREVIEW CANVAS */
          <>
            <div className="mb-4 bg-white px-4 py-2 rounded-xl shadow-sm border border-gray-200 flex items-center gap-3 text-xs text-gray-500 font-bold uppercase tracking-widest select-none">
              <Layers size={14} className="text-amber-500" />
              <span>Plantilla KDP: {format.name}</span>
              <span className="text-gray-300">|</span>
              <span>Corte real: {format.physicalSize}</span>
            </div>

            <div 
              className="bg-white shadow-2xl transition-all duration-500 ease-in-out relative border border-gray-200 flex flex-col justify-between"
              style={{
                width: format.width,
                height: format.height,
                fontFamily: fontFamily,
                paddingTop: '2.2cm',
                paddingBottom: '2.2cm',
                paddingLeft: showMarginsGuide ? `calc(${format.gutter} + 0.3cm)` : format.gutter,
                paddingRight: format.margins,
              }}
            >
              
              {/* Running Header */}
              <div className="text-center text-[8px] uppercase tracking-widest text-gray-400 font-bold border-b pb-1.5 select-none flex justify-between items-center px-4 font-sans">
                <span>{manuscript.title || "Sin título"}</span>
                <span>CAPÍTULO I</span>
              </div>

              {/* Margins indicators overlays */}
              {showMarginsGuide && (
                <>
                  <div className="absolute inset-2 border border-red-200/40 pointer-events-none select-none rounded-sm">
                    <span className="absolute -top-3 left-1 text-[7px] text-red-400 font-mono">Sangrado de Guillotina (Bleed Line)</span>
                  </div>
                  
                  <div 
                    className="absolute left-0 top-0 bottom-0 bg-amber-500/5 border-r border-dashed border-amber-300/30 pointer-events-none"
                    style={{ width: format.gutter }}
                  >
                    <span className="absolute bottom-6 left-1 text-[7px] text-amber-600 font-bold uppercase tracking-widest writing-mode-vertical pointer-events-none select-none font-sans">
                      Margen Interno (Gutter)
                    </span>
                  </div>
                </>
              )}

              {/* Page text area */}
              <div className="flex-1 mt-4 overflow-hidden text-gray-900 select-text">
                {renderParagraphsWithTypography()}
              </div>

              {/* Centered Page numbering footer */}
              <div className="text-center text-[10px] font-mono text-gray-400 select-none">
                - 17 -
              </div>

            </div>

            <p className="text-[10px] text-gray-400 mt-4 max-w-sm text-center leading-normal italic font-serif">
              * El visualizador simula las proporciones exactas del papel. El paquete descargable incluye el código HTML editable estructurado con @page y estilos de impresión automáticos para guardar en PDF.
            </p>
          </>
        )}

      </div>

    </div>
  );
};

export default LayoutWizard;
