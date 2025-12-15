import React, { useRef, useEffect, forwardRef } from 'react';

interface EditorProps {
  initialContent: string;
  onChange: (content: string) => void;
}

export const Editor = forwardRef<HTMLDivElement, EditorProps>(({ initialContent, onChange }, ref) => {
  const editorRef = (ref as React.RefObject<HTMLDivElement>) || useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (editorRef.current && editorRef.current.innerHTML !== initialContent) {
      if (editorRef.current.innerHTML === '') {
        editorRef.current.innerHTML = initialContent;
      }
    }
  }, []);

  const handleInput = () => {
    if (editorRef.current) {
      onChange(editorRef.current.innerHTML);
    }
  };

  return (
    <div
      ref={editorRef}
      className="w-full max-w-[850px] min-h-[1000px] bg-white p-[80px] outline-none prose prose-lg max-w-none print:shadow-none print:border-none transition-all relative"
      contentEditable
      onInput={handleInput}
      style={{
        outline: 'none',
        lineHeight: '1.9',
        fontSize: '11.5pt',
        color: '#2d3748',
        borderRadius: '40px',
        boxShadow: '0 0 0 6px white, 0 0 0 10px #FF6B6B, 0 20px 50px -10px rgba(0,0,0,0.1)' // Colorful border effect
      }}
    />
  );
});

Editor.displayName = 'Editor';