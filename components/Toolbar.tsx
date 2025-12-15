import React, { useState } from 'react';

interface ToolbarProps {
  editorRef: React.RefObject<HTMLDivElement>;
  selectedText: string;
  onInsertHtml: (html: string) => void;
  onExportMarkdown?: () => void;
}

export const Toolbar: React.FC<ToolbarProps> = ({ editorRef, selectedText }) => {
  const [isListening, setIsListening] = useState(false);

  const format = (command: string, value: string | undefined = undefined) => {
    document.execCommand(command, false, value);
    editorRef.current?.focus();
  };

  const addLink = () => {
    const url = prompt('URL:', 'https://');
    if (url) format('createLink', url);
  };

  const startDictation = () => {
    if (!('webkitSpeechRecognition' in window)) {
      alert("Lütfen Chrome kullanın.");
      return;
    }
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const recognition = new (window as any).webkitSpeechRecognition();
    recognition.continuous = false;
    recognition.lang = 'tr-TR'; 
    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      document.execCommand('insertText', false, transcript + ' ');
    };
    recognition.start();
  };

  const Btn = ({ cmd, arg, icon, label, color }: { cmd?: string, arg?: string, icon: React.ReactNode, label?: string, color: string }) => (
    <button
      onClick={() => cmd && format(cmd, arg)}
      className={`w-11 h-11 rounded-2xl flex items-center justify-center group relative transition-all duration-200 hover:scale-110 hover:-rotate-6 shadow-sm border-2 border-transparent ${color}`}
    >
      {icon}
      <span className="absolute left-full ml-4 px-3 py-1 bg-gray-900 text-white text-[10px] font-bold rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-50">
        {label || cmd}
      </span>
    </button>
  );

  return (
    <div className="flex flex-col items-center gap-3 p-3 bg-white/90 backdrop-blur-xl border-2 border-white rounded-[2rem] shadow-[0_10px_40px_-10px_rgba(78,205,196,0.3)]">
      
      <Btn cmd="undo" label="Geri" color="bg-gray-100 text-gray-600 hover:bg-gray-200" icon={<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 7v6h6"/><path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13"/></svg>} />
      
      <div className="w-8 h-1 bg-gray-100 rounded-full"></div>

      {/* Font Styles Group */}
      <Btn cmd="bold" label="Kalın" color="bg-pink-100 text-pink-600 hover:bg-pink-200 hover:border-pink-300" icon={<b className="font-serif text-xl">B</b>} />
      <Btn cmd="italic" label="İtalik" color="bg-purple-100 text-purple-600 hover:bg-purple-200 hover:border-purple-300" icon={<i className="font-serif text-xl">I</i>} />
      <Btn cmd="underline" label="Altı Çizili" color="bg-indigo-100 text-indigo-600 hover:bg-indigo-200 hover:border-indigo-300" icon={<u className="font-serif text-xl no-underline border-b-2 border-current">U</u>} />

      <div className="w-8 h-1 bg-gray-100 rounded-full"></div>

      {/* Sizing & Heading Group */}
      <Btn cmd="formatBlock" arg="H1" label="Başlık" color="bg-orange-100 text-orange-600 hover:bg-orange-200 hover:border-orange-300" icon={<span className="font-bold text-sm">H1</span>} />
      <Btn cmd="fontSize" arg="5" label="Büyüt" color="bg-emerald-100 text-emerald-600 hover:bg-emerald-200 hover:border-emerald-300" icon={<span className="font-bold text-lg">A+</span>} />
      <Btn cmd="fontSize" arg="3" label="Normal" color="bg-teal-100 text-teal-600 hover:bg-teal-200 hover:border-teal-300" icon={<span className="font-bold text-xs">A-</span>} />

      <div className="w-8 h-1 bg-gray-100 rounded-full"></div>

      {/* Alignment & Layout Group */}
      <Btn cmd="justifyLeft" label="Sola" color="bg-cyan-100 text-cyan-600 hover:bg-cyan-200 hover:border-cyan-300" icon={<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="17" y1="10" x2="3" y2="10"/><line x1="21" y1="6" x2="3" y2="6"/><line x1="21" y1="14" x2="3" y2="14"/><line x1="17" y1="18" x2="3" y2="18"/></svg>} />
      <Btn cmd="insertUnorderedList" label="Liste" color="bg-lime-100 text-lime-600 hover:bg-lime-200 hover:border-lime-300" icon={<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>} />

      <div className="flex-1"></div>

      {/* Action Group */}
      <button
          onClick={addLink}
          className="w-12 h-12 rounded-full bg-blue-100 text-blue-600 hover:bg-blue-400 hover:text-white transition-all flex items-center justify-center shadow-sm"
          title="Link Ekle"
        >
           <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>
      </button>

      <button
        onClick={startDictation}
        className={`w-14 h-14 rounded-full flex items-center justify-center transition-all shadow-lg transform hover:scale-105 border-4 border-white ${isListening ? 'bg-red-500 animate-pulse' : 'bg-gradient-to-tr from-[#FF6B6B] to-[#FF8E53]'}`}
        title="Konuşarak Yaz"
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"></path><path d="M19 10v2a7 7 0 0 1-14 0v-2"></path><line x1="12" y1="19" x2="12" y2="23"></line></svg>
      </button>

    </div>
  );
};