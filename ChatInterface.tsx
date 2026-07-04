
import React, { useState, useRef, useEffect } from 'react';
import { Send, Paperclip, Loader2, Sparkles, Book, Image as ImageIcon } from 'lucide-react';
import { Message } from '../types';
import MessageBubble from './MessageBubble';
import { GeminiService } from '../services/geminiService';

const ChatInterface: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      role: 'model',
      type: 'text',
      content: 'Bienvenido a Litera. Soy tu consultor editorial y artístico.\n\nPuedo analizar tus borradores con ojo crítico o ilustrar tus escenas con un estilo realista de acuarela y rotulador. ¿Qué tienes en mente?',
      timestamp: Date.now()
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const geminiRef = useRef<GeminiService | null>(null);

  useEffect(() => {
    geminiRef.current = new GeminiService();
  }, []);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSend = async () => {
    if (!input.trim() || isLoading || !geminiRef.current) return;

    const userMsg: Message = {
      id: crypto.randomUUID(),
      role: 'user',
      type: 'text',
      content: input,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, userMsg]);
    const currentInput = input;
    setInput('');
    setIsLoading(true);

    try {
      const responses = await geminiRef.current.sendMessage(currentInput);
      
      const newMessages: Message[] = responses.map(res => ({
        id: crypto.randomUUID(),
        role: 'model',
        type: res.type,
        content: res.content || res.prompt || '',
        imageData: res.type === 'image' ? res.data : undefined,
        analysisData: res.type === 'analysis' ? res.data : undefined,
        timestamp: Date.now()
      }));

      setMessages(prev => [...prev, ...newMessages]);
    } catch (e) {
      console.error(e);
      setMessages(prev => [...prev, {
        id: crypto.randomUUID(),
        role: 'model',
        type: 'text',
        content: 'Perdona, ha habido un error al procesar tu mensaje. ¿Podrías intentarlo de nuevo?',
        timestamp: Date.now()
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex flex-col h-screen bg-gray-100 max-w-4xl mx-auto shadow-2xl overflow-hidden">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between shrink-0 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-brand-900 rounded-xl flex items-center justify-center text-white font-serif font-bold text-xl shadow-lg">L</div>
          <div>
            <h1 className="font-brand font-bold text-brand-900 text-lg tracking-wider">LITERA</h1>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
              <span className="text-[10px] text-emerald-600 font-bold uppercase tracking-widest">IA Activa</span>
            </div>
          </div>
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 md:p-8 space-y-4 custom-scrollbar bg-[url('https://www.transparenttextures.com/patterns/natural-paper.png')]">
        {messages.map((msg) => (
          <MessageBubble key={msg.id} message={msg} />
        ))}
        {isLoading && (
          <div className="flex items-center gap-3 text-gray-400 text-sm italic ml-14 animate-in fade-in slide-in-from-left-2">
            <div className="flex gap-1">
              <span className="w-1.5 h-1.5 bg-gray-300 rounded-full animate-bounce"></span>
              <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:0.2s]"></span>
              <span className="w-1.5 h-1.5 bg-gray-300 rounded-full animate-bounce [animation-delay:0.4s]"></span>
            </div>
            <span>Litera está pensando...</span>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 bg-white border-t border-gray-200 shadow-[0_-10px_20px_rgba(0,0,0,0.02)]">
        <div className="max-w-3xl mx-auto">
          <div className="flex items-end gap-3 bg-gray-50 p-2 rounded-2xl border border-gray-200 focus-within:border-brand-900 focus-within:ring-2 focus-within:ring-brand-900/5 focus-within:bg-white transition-all">
            <textarea 
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Escribe tu idea o pega tu texto aquí..."
              className="flex-1 bg-transparent border-none outline-none resize-none max-h-48 py-3 px-3 text-gray-800 placeholder-gray-400 font-sans leading-relaxed"
              rows={1}
              style={{ minHeight: '48px' }}
            />
            <button 
              onClick={handleSend}
              disabled={!input.trim() || isLoading}
              className="mb-1 mr-1 p-3 bg-brand-900 text-white rounded-xl hover:bg-black transition-all disabled:opacity-30 disabled:grayscale shadow-md hover:shadow-xl active:scale-95"
            >
              {isLoading ? <Loader2 className="animate-spin" size={20} /> : <Send size={20} />}
            </button>
          </div>
          
          <div className="flex gap-2 mt-3 px-1 overflow-x-auto pb-1 no-scrollbar">
            <QuickAction icon={<Book size={12}/>} label="Analizar" onClick={() => setInput("Analiza este fragmento literario:")} />
            <QuickAction icon={<ImageIcon size={12}/>} label="Ilustrar escena" onClick={() => setInput("Genera una ilustración realista con rotuladores y acuarela de esta escena:")} />
            <QuickAction icon={<Sparkles size={12}/>} label="Crítica comercial" onClick={() => setInput("¿Qué potencial comercial tiene este texto?")} />
          </div>
        </div>
      </div>
    </div>
  );
};

const QuickAction: React.FC<{icon: React.ReactNode, label: string, onClick: () => void}> = ({icon, label, onClick}) => (
  <button 
    onClick={onClick}
    className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-gray-500 bg-white border border-gray-200 px-3 py-1.5 rounded-full hover:border-brand-900 hover:text-brand-900 transition-all shadow-sm whitespace-nowrap"
  >
    {icon} {label}
  </button>
);

export default ChatInterface;
