
import React, { useState } from 'react';
import { Category } from '../types';
import { Settings, Plus, X, Trash2 } from 'lucide-react';
import EmojiPicker from './EmojiPicker';

interface CategoryModalProps {
  categories: Category[];
  onClose: () => void;
  onUpdate: (categories: Category[]) => void;
}

const CategoryModal: React.FC<CategoryModalProps> = ({ categories, onClose, onUpdate }) => {
  const [newCatName, setNewCatName] = useState('');
  const [newCatEmoji, setNewCatEmoji] = useState('🏆');
  const [showEmojiPicker, setShowEmojiPicker] = useState<number | 'new' | null>(null);
  const [pickerPos, setPickerPos] = useState({ top: 0, left: 0 });

  const handleAdd = () => {
    if (!newCatName.trim()) return;
    onUpdate([...categories, { name: newCatName, emoji: newCatEmoji }]);
    setNewCatName('');
  };

  const handleRemove = (index: number) => {
    const updated = categories.filter((_, i) => i !== index);
    onUpdate(updated);
  };

  const updateName = (index: number, name: string) => {
    const updated = [...categories];
    updated[index].name = name;
    onUpdate(updated);
  };

  const triggerEmojiPicker = (e: React.MouseEvent, type: number | 'new') => {
    e.stopPropagation();
    setPickerPos({ top: e.clientY, left: e.clientX });
    setShowEmojiPicker(type);
  };

  return (
    <div className="fixed inset-0 bg-black/90 backdrop-blur-xl z-[5000] flex items-center justify-center p-4">
      <div className="bg-[#111] w-full max-w-[480px] p-8 rounded-3xl border-2 border-[var(--primary)] relative">
        <button onClick={onClose} className="absolute top-6 right-6 text-gray-400 hover:text-white">
          <X size={24} />
        </button>
        
        <h2 className="text-2xl font-extrabold mb-6 flex items-center gap-2">
          <Settings className="text-[var(--primary)]" />
          Gestionar Secciones
        </h2>

        <div className="max-height-[300px] overflow-y-auto mb-8 space-y-3 pr-2">
          {categories.map((cat, i) => (
            <div key={i} className="flex gap-3 items-center">
              <button 
                className="w-12 h-12 rounded-xl bg-white/5 border border-white/10 text-xl flex items-center justify-center hover:bg-[var(--primary)] transition-colors"
                onClick={(e) => triggerEmojiPicker(e, i)}
              >
                {cat.emoji}
              </button>
              <input 
                type="text" 
                value={cat.name}
                onChange={(e) => updateName(i, e.target.value)}
                className="flex-1 bg-[#222] border border-[#444] text-white p-3 rounded-xl font-bold"
              />
              <button 
                onClick={() => handleRemove(i)}
                className="text-red-500 p-2 hover:bg-red-500/10 rounded-lg"
              >
                <X size={20} />
              </button>
            </div>
          ))}
        </div>

        <div className="flex gap-3">
          <button 
            className="w-12 h-12 rounded-xl bg-white/5 border border-white/10 text-xl flex items-center justify-center hover:bg-[var(--primary)] transition-colors shrink-0"
            onClick={(e) => triggerEmojiPicker(e, 'new')}
          >
            {newCatEmoji}
          </button>
          <input 
            type="text" 
            placeholder="Nueva sección..."
            value={newCatName}
            onChange={(e) => setNewCatName(e.target.value)}
            className="flex-1 bg-[#222] border border-[#444] text-white p-3 rounded-xl"
          />
          <button 
            onClick={handleAdd}
            className="bg-[var(--primary)] px-4 rounded-xl font-bold flex items-center gap-2"
          >
            <Plus size={18} />
          </button>
        </div>

        <button 
          onClick={onClose}
          className="w-full mt-8 py-3 bg-[var(--primary)] text-white font-extrabold rounded-xl shadow-lg hover:opacity-90 transition-opacity"
        >
          Guardar Cambios
        </button>
      </div>

      {showEmojiPicker !== null && (
        <EmojiPicker 
          position={pickerPos}
          onClose={() => setShowEmojiPicker(null)}
          onSelect={(emoji) => {
            if (showEmojiPicker === 'new') {
              setNewCatEmoji(emoji);
            } else {
              const updated = [...categories];
              updated[showEmojiPicker].emoji = emoji;
              onUpdate(updated);
            }
            setShowEmojiPicker(null);
          }}
        />
      )}
    </div>
  );
};

export default CategoryModal;
