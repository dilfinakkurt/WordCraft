import React, { useState, useRef, useEffect } from 'react';
import { Editor } from './components/Editor';
import { ChatSidebar } from './components/ChatSidebar';
import { Toolbar } from './components/Toolbar';
import { FloatingMenu } from './components/FloatingMenu';
import { MagicActionType } from './types';
import { GeminiService } from './services/geminiService';

export default function App() {
  const [docContent, setDocContent] = useState<string>('<h1>Yaratıcı Fikirler</h1><p>Sıradan editörleri unutun. Burası sizin renkli dünyanız...</p>');
  const [selectedText, setSelectedText] = useState<string>('');
  const [menuPosition, setMenuPosition] = useState<{ top: number; left: number } | null>(null);
  const [isMagicLoading, setIsMagicLoading] = useState(false);
  
  const editorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleSelection = () => {
      const selection = window.getSelection();
      if (!selection || selection.rangeCount === 0 || selection.isCollapsed) {
        setMenuPosition(null);
        setSelectedText('');
        return;
      }
      const text = selection.toString().trim();
      if (!text) {
        setMenuPosition(null);
        return;
      }
      setSelectedText(text);
      const range = selection.getRangeAt(0);
      const rect = range.getBoundingClientRect();
      
      // Calculate position relative to viewport
      setMenuPosition({
        top: rect.top - 70, 
        left: rect.left + (rect.width / 2)
      });
    };
    
    // Listen to selection changes
    document.addEventListener('selectionchange', handleSelection);
    
    // Hide menu when scrolling the main editor area
    const mainElement = document.getElementById('main-editor-area');
    const handleScroll = () => setMenuPosition(null);
    
    if (mainElement) {
        mainElement.addEventListener('scroll', handleScroll);
    }

    return () => {
        document.removeEventListener('selectionchange', handleSelection);
        if (mainElement) mainElement.removeEventListener('scroll', handleScroll);
    };
  }, []);

  const handleMagicAction = async (action: MagicActionType) => {
    if (!selectedText) return;
    setIsMagicLoading(true);
    try {
      const result = await GeminiService.magicEdit(selectedText, action);
      if (editorRef.current) {
        document.execCommand('insertText', false, result);
      }
      setMenuPosition(null);
    } catch (e) {
      console.error(e);
      alert("Sihir yapılırken bir hata oluştu ✨");
    } finally {
      setIsMagicLoading(false);
    }
  };

  const handleInsert = (content: string, type: 'text' | 'image' | 'html' = 'html') => {
    if (editorRef.current) {
      editorRef.current.focus();
      if (type === 'image') {
        document.execCommand('insertImage', false, content);
      } else {
        document.execCommand('insertHTML', false, content);
      }
    }
  };

  const handleExportMarkdown = () => {
    const element = document.createElement('a');
    const file = new Blob([editorRef.current?.innerText || ""], {type: 'text/markdown'});
    element.href = URL.createObjectURL(file);
    element.download = "wordcraft-color.md";
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  return (
    <div className="flex flex-col h-[100dvh] w-screen overflow-hidden bg-[#FFF0F5] font-sans selection:bg-yellow-300 selection:text-black">
      {/* Dynamic Background Blobs */}
      <div className="fixed top-0 left-0 w-full h-full pointer-events-none overflow-hidden z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-yellow-200 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-pulse"></div>
        <div className="absolute top-[10%] right-[-10%] w-[400px] h-[400px] bg-pink-200 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-pulse delay-700"></div>
        <div className="absolute bottom-[-10%] left-[20%] w-[600px] h-[600px] bg-cyan-200 rounded-full mix-blend-multiply filter blur-3xl opacity-70 animate-pulse delay-1000"></div>
      </div>

      <FloatingMenu position={menuPosition} onAction={handleMagicAction} isLoading={isMagicLoading} />

      {/* Funky Floating Header */}
      <div className="absolute top-6 left-0 right-0 flex justify-center z-50 pointer-events-none">
        <header className="pointer-events-auto bg-white/80 backdrop-blur-md border-2 border-white px-8 py-3 rounded-full shadow-[0_10px_30px_-5px_rgba(236,72,153,0.2)] flex items-center gap-6 transform hover:scale-105 transition-transform duration-300">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#FF6B6B] rounded-xl rotate-3 flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-red-200">W</div>
            <span className="font-['Space_Grotesk'] font-bold text-2xl text-gray-800 tracking-tight">Word<span className="text-[#4ECDC4]">Craft</span></span>
          </div>
          
          <button onClick={() => window.print()} className="w-10 h-10 bg-yellow-100 hover:bg-yellow-300 rounded-full text-yellow-700 flex items-center justify-center transition-colors" title="Print">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="6 9 12 15 18 9"></polyline><path d="M6 18h12"></path><path d="M12 3v12"></path></svg>
          </button>
        </header>
      </div>

      {/* Main Workspace */}
      <div className="flex flex-1 pt-24 pb-6 px-4 md:px-8 gap-8 relative z-10 overflow-hidden">
        
        {/* Left Toolbar (Floating Palette) */}
        <div className="flex-shrink-0 z-40 hidden md:flex flex-col justify-center">
           <Toolbar 
             editorRef={editorRef} 
             selectedText={selectedText}
             onInsertHtml={(html) => handleInsert(html, 'html')}
             onExportMarkdown={handleExportMarkdown}
           />
        </div>

        {/* Center Editor Stage */}
        <main 
            id="main-editor-area"
            className="flex-1 flex justify-center overflow-y-auto relative h-full w-full" 
            onClick={() => editorRef.current?.focus()}
        >
          <div className="mt-2 pb-20 w-full flex justify-center">
             <Editor 
               ref={editorRef} 
               initialContent={docContent}
               onChange={setDocContent}
             />
          </div>
        </main>

        {/* Right Floating Chat Panel */}
        <div className="w-[380px] flex-shrink-0 z-40 hidden lg:flex flex-col justify-center h-full max-h-[85vh] self-center">
          <ChatSidebar 
            selectedText={selectedText} 
            onInsert={handleInsert}
            fullDocContent={docContent}
          />
        </div>
      </div>
    </div>
  );
}