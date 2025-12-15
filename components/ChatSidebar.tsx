import React, { useState, useEffect, useRef } from 'react';
import { GeminiService } from '../services/geminiService';
import { ChatMessage, MessageRole, ChartData, DocAnalysis } from '../types';

interface ChatSidebarProps {
  selectedText: string;
  fullDocContent: string;
  onInsert: (content: string, type: 'text' | 'image' | 'html') => void;
}

export const ChatSidebar: React.FC<ChatSidebarProps> = ({ selectedText, fullDocContent, onInsert }) => {
  const [activeTab, setActiveTab] = useState<'chat' | 'analyze'>('chat');
  
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: MessageRole.MODEL,
      text: "Merhaba! İlham periniz geldi. Ne üretelim?",
      timestamp: Date.now()
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [analysis, setAnalysis] = useState<DocAnalysis | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (manualText?: string) => {
    const textToSend = manualText || input;
    if (!textToSend.trim()) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: MessageRole.USER,
      text: textToSend,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const lowerInput = userMsg.text.toLowerCase();
      let newMsg: ChatMessage;

      if (lowerInput.includes('grafik') || lowerInput.includes('chart')) {
         const textToAnalyze = selectedText || userMsg.text;
         const chartData = await GeminiService.generateChartData(textToAnalyze);
         newMsg = {
           id: (Date.now() + 1).toString(),
           role: MessageRole.MODEL,
           text: `İşte grafiğin: ${chartData.title}`,
           type: 'chart',
           chartData: chartData,
           timestamp: Date.now()
         };
      } else if (lowerInput.includes('resim') || lowerInput.includes('görsel') || lowerInput.includes('image')) {
         const base64Image = await GeminiService.generateImage(userMsg.text);
         newMsg = {
           id: (Date.now() + 1).toString(),
           role: MessageRole.MODEL,
           text: "Harika bir görsel oluşturdum! 🎨",
           type: 'image',
           imageData: base64Image,
           timestamp: Date.now()
         };
      } else {
         const response = await GeminiService.generateChatResponse(
           messages.map(m => ({ role: m.role, text: m.text })),
           userMsg.text,
           selectedText,
           false
         );
         newMsg = {
           id: (Date.now() + 1).toString(),
           role: MessageRole.MODEL,
           text: response.text,
           type: 'text',
           timestamp: Date.now(),
           sources: response.sources
         };
      }
      setMessages(prev => [...prev, newMsg]);
    } catch (error) {
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        role: MessageRole.MODEL,
        text: "Küçük bir hata oldu, tekrar dener misin?",
        isError: true,
        timestamp: Date.now()
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const runAnalysis = async () => {
    if (!fullDocContent || fullDocContent.length < 50) return;
    setIsAnalyzing(true);
    try {
      const plainText = fullDocContent.replace(/<[^>]+>/g, ' ');
      const result = await GeminiService.analyzeDocument(plainText);
      setAnalysis(result);
    } catch (e) {
      console.error(e);
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="h-full flex flex-col bg-white/60 backdrop-blur-2xl border-2 border-white rounded-[2.5rem] shadow-[0_20px_50px_-12px_rgba(0,0,0,0.1)] overflow-hidden">
      
      {/* Tab Switcher */}
      <div className="flex p-3 gap-2">
        <button onClick={() => setActiveTab('chat')} className={`flex-1 py-3 rounded-2xl text-xs font-bold transition-all ${activeTab === 'chat' ? 'bg-[#4ECDC4] text-white shadow-lg shadow-teal-100' : 'text-gray-400 hover:bg-white/50'}`}>SOHBET</button>
        <button onClick={() => setActiveTab('analyze')} className={`flex-1 py-3 rounded-2xl text-xs font-bold transition-all ${activeTab === 'analyze' ? 'bg-[#FF6B6B] text-white shadow-lg shadow-red-100' : 'text-gray-400 hover:bg-white/50'}`}>ANALİZ</button>
      </div>

      <div className="flex-1 overflow-y-auto p-5 space-y-6 no-scrollbar">
      {activeTab === 'chat' ? (
        <>
            {messages.map((msg) => (
              <div key={msg.id} className={`flex flex-col ${msg.role === MessageRole.USER ? 'items-end' : 'items-start'}`}>
                <div className={`max-w-[90%] p-4 text-sm font-medium shadow-sm ${
                  msg.role === MessageRole.USER 
                    ? 'bg-[#FFE66D] text-gray-800 rounded-[20px] rounded-tr-none' 
                    : 'bg-white text-gray-700 rounded-[20px] rounded-tl-none border border-gray-100'
                }`}>
                  {msg.text}
                  {msg.type === 'image' && msg.imageData && (
                    <div className="mt-3 rounded-xl overflow-hidden relative group border-2 border-white shadow-sm">
                      <img src={msg.imageData} className="w-full h-auto" alt="Generated" />
                      <button onClick={() => onInsert(msg.imageData!, 'image')} className="absolute bottom-3 right-3 bg-black text-white text-xs font-bold px-4 py-2 rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-opacity transform hover:scale-105">KULLAN</button>
                    </div>
                  )}
                  {msg.role === MessageRole.MODEL && msg.type === 'text' && msg.id !== 'welcome' && (
                     <button onClick={() => onInsert(msg.text, 'text')} className="mt-3 text-[10px] font-bold uppercase text-[#FF6B6B] hover:bg-[#FFF0F5] px-2 py-1 rounded-lg transition-colors">Metne Ekle</button>
                   )}
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex gap-1 ml-4">
                <div className="w-2 h-2 bg-[#4ECDC4] rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-[#FFE66D] rounded-full animate-bounce delay-75"></div>
                <div className="w-2 h-2 bg-[#FF6B6B] rounded-full animate-bounce delay-150"></div>
              </div>
            )}
            <div ref={messagesEndRef} />
        </>
      ) : (
        <div className="h-full flex flex-col items-center justify-center p-2">
            {!analysis ? (
                <div className="text-center">
                   <div className="text-4xl mb-4">🧐</div>
                   <p className="text-gray-500 text-sm mb-6">Yazını inceleyip sana fikir verebilirim.</p>
                   <button onClick={runAnalysis} disabled={isAnalyzing} className="px-8 py-4 bg-gradient-to-r from-[#FF6B6B] to-[#FF8E53] text-white rounded-2xl font-bold shadow-lg hover:shadow-orange-200 hover:scale-105 transition-all">
                      {isAnalyzing ? 'İnceleniyor...' : 'İncelemeyi Başlat'}
                   </button>
                </div>
            ) : (
                <div className="w-full space-y-4 animate-pop">
                    <div className="bg-white/80 p-5 rounded-2xl border-2 border-white shadow-sm">
                        <h4 className="text-[10px] font-bold text-[#4ECDC4] uppercase tracking-wider mb-2">Özet</h4>
                        <p className="text-sm text-gray-700 leading-relaxed">{analysis.summary}</p>
                    </div>
                    <div className="flex gap-3">
                        <div className="flex-1 bg-white/80 p-4 rounded-2xl text-center border-2 border-white shadow-sm">
                             <div className="text-3xl mb-1">{analysis.sentiment === 'Positive' ? '😄' : analysis.sentiment === 'Negative' ? '😟' : '😐'}</div>
                             <div className="text-[10px] font-bold text-gray-400 uppercase">Mod</div>
                        </div>
                        <div className="flex-1 bg-white/80 p-4 rounded-2xl text-center border-2 border-white shadow-sm">
                             <div className="text-lg font-bold text-[#FF6B6B] mb-1">{analysis.readingTime}</div>
                             <div className="text-[10px] font-bold text-gray-400 uppercase">Süre</div>
                        </div>
                    </div>
                    <div className="bg-white/80 p-5 rounded-2xl border-2 border-white shadow-sm">
                        <h4 className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">Anahtar Kelimeler</h4>
                        <div className="flex flex-wrap gap-2">
                          {analysis.keywords.map((kw, i) => (
                            <span key={i} className="px-2 py-1 bg-[#FFF0F5] text-[#FF6B6B] text-xs font-bold rounded-lg">{kw}</span>
                          ))}
                        </div>
                    </div>
                    <button onClick={() => setAnalysis(null)} className="w-full py-2 text-xs font-bold text-gray-400 hover:text-[#FF6B6B]">SONUÇLARI TEMİZLE</button>
                </div>
            )}
        </div>
      )}
      </div>

      {activeTab === 'chat' && (
        <div className="p-4 bg-white/40 border-t border-white">
          <div className="relative">
            <input 
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder="Bir komut gir..." 
                className="w-full pl-5 pr-12 py-4 bg-white/80 border-2 border-transparent focus:border-[#4ECDC4] rounded-2xl outline-none text-sm font-medium placeholder:text-gray-400 shadow-sm transition-all"
            />
            <button onClick={() => handleSend()} className="absolute right-2 top-2 bottom-2 w-10 bg-[#4ECDC4] hover:bg-[#3dbdb4] rounded-xl flex items-center justify-center text-white shadow-md transition-all transform active:scale-95">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};