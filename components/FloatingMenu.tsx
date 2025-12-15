import React from 'react';
import { MagicActionType } from '../types';

interface FloatingMenuProps {
  position: { top: number; left: number } | null;
  onAction: (action: MagicActionType) => void;
  isLoading: boolean;
}

export const FloatingMenu: React.FC<FloatingMenuProps> = ({ position, onAction, isLoading }) => {
  if (!position) return null;

  const buttons: { label: string; action: MagicActionType; icon: string }[] = [
    { label: 'Düzelt', action: 'fix_grammar', icon: '✨' },
    { label: 'Pro Yap', action: 'make_professional', icon: '👔' },
    { label: 'Kısalt', action: 'make_shorter', icon: '✂️' },
    { label: 'English', action: 'translate_en', icon: '🇺🇸' },
  ];

  return (
    <div 
      className="absolute z-50 bg-[#2D3748] text-white rounded-2xl shadow-[0_10px_40px_-10px_rgba(45,55,72,0.5)] flex items-center p-2 gap-2 animate-pop transform -translate-x-1/2 border-4 border-white"
      style={{ top: position.top, left: position.left }}
    >
      {isLoading ? (
        <div className="px-4 py-2 text-xs font-bold flex items-center gap-2 text-[#4ECDC4]">
           <div className="w-3 h-3 border-2 border-[#4ECDC4] border-t-transparent rounded-full animate-spin"></div>
           Sihir Yapılıyor...
        </div>
      ) : (
        <>
          {buttons.map((btn) => (
            <button
              key={btn.action}
              onMouseDown={(e) => {
                e.preventDefault(); 
                onAction(btn.action);
              }}
              className="px-3 py-2 hover:bg-white/10 rounded-xl text-xs font-bold transition-colors flex flex-col items-center gap-1 min-w-[50px]"
              title={btn.label}
            >
              <span className="text-xl leading-none">{btn.icon}</span>
              <span className="text-[9px] uppercase tracking-wider opacity-80">{btn.label}</span>
            </button>
          ))}
        </>
      )}
      
      {/* Decorative Arrow */}
      <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-4 h-4 bg-[#2D3748] rotate-45 border-b-4 border-r-4 border-white box-border rounded-br-sm"></div>
    </div>
  );
};