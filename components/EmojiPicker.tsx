
import React from 'react';
import { EMOJI_LIST } from '../constants';

interface EmojiPickerProps {
  onSelect: (emoji: string) => void;
  onClose: () => void;
  position: { top: number; left: number };
}

const EmojiPicker: React.FC<EmojiPickerProps> = ({ onSelect, onClose, position }) => {
  return (
    <>
      <div 
        className="fixed inset-0 z-[100]" 
        onClick={onClose} 
      />
      <div 
        className="fixed z-[101] bg-[#111] border-2 border-[var(--primary)] p-4 rounded-2xl grid grid-cols-6 gap-2 shadow-2xl overflow-hidden"
        style={{ 
          top: Math.min(position.top, window.innerHeight - 250), 
          left: Math.min(position.left, window.innerWidth - 300) 
        }}
      >
        {EMOJI_LIST.map((emoji) => (
          <span
            key={emoji}
            className="cursor-pointer text-2xl p-2 text-center rounded-lg hover:bg-[var(--primary)] transition-colors"
            onClick={(e) => {
              e.stopPropagation();
              onSelect(emoji);
            }}
          >
            {emoji}
          </span>
        ))}
      </div>
    </>
  );
};

export default EmojiPicker;
