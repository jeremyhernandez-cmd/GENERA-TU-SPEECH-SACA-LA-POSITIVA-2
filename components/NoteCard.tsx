
import React from 'react';
import { Note, ViewType } from '../types';
import { Star, Lock, Unlock, History, XCircle, Trash2 } from 'lucide-react';

interface NoteCardProps {
  note: Note;
  isTrash: boolean;
  categories: string[];
  onToggleFav: (id: number) => void;
  onToggleLock: (id: number) => void;
  onUpdate: (id: number, field: keyof Note, value: any) => void;
  onMoveToTrash: (id: number) => void;
  onRestore: (id: number) => void;
  onPermDelete: (id: number) => void;
  onCopy: (note: Note) => void;
  onEmojiClick: (e: React.MouseEvent, id: number) => void;
}

const NoteCard: React.FC<NoteCardProps> = ({ 
  note, isTrash, categories, 
  onToggleFav, onToggleLock, onUpdate, 
  onMoveToTrash, onRestore, onPermDelete,
  onCopy, onEmojiClick
}) => {
  return (
    <div 
      className={`group relative flex flex-col p-5 rounded-[20px] bg-[var(--card-bg)] border-l-4 border-l-[var(--primary)] border border-white/10 transition-all duration-300 hover:border-[var(--primary)] hover:-translate-y-1 hover:shadow-2xl cursor-pointer ${note.fav ? 'border-l-8 border-l-yellow-400' : ''} ${isTrash ? 'opacity-60 grayscale' : ''}`}
      onClick={() => note.locked && !isTrash && onCopy(note)}
    >
      <div className="flex justify-between items-start gap-4 mb-2">
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <span 
            className={`text-2xl select-none transition-transform ${!note.locked && !isTrash ? 'hover:scale-125 cursor-pointer' : ''}`}
            onClick={(e) => !note.locked && !isTrash && onEmojiClick(e, note.id)}
          >
            {note.emoji}
          </span>
          <input
            type="text"
            value={note.title}
            disabled={note.locked}
            onChange={(e) => onUpdate(note.id, 'title', e.target.value)}
            placeholder="Título de la nota..."
            className="bg-transparent border-none text-white font-extrabold text-lg w-full focus:outline-none placeholder:text-gray-600 disabled:cursor-pointer truncate"
          />
        </div>
        
        <div className="flex gap-1 shrink-0">
          {!isTrash ? (
            <>
              <button 
                onClick={(e) => { e.stopPropagation(); onToggleFav(note.id); }}
                className={`p-2 rounded-lg transition-colors ${note.fav ? 'bg-yellow-400/10 text-yellow-400' : 'bg-white/5 text-gray-400 hover:bg-[var(--primary)] hover:text-white'}`}
              >
                <Star size={16} fill={note.fav ? 'currentColor' : 'none'} />
              </button>
              <button 
                onClick={(e) => { e.stopPropagation(); onToggleLock(note.id); }}
                className="p-2 bg-white/5 text-gray-400 rounded-lg hover:bg-[var(--primary)] hover:text-white transition-colors"
              >
                {note.locked ? <Lock size={16} /> : <Unlock size={16} className="text-[var(--primary)]" />}
              </button>
            </>
          ) : (
            <>
              <button 
                onClick={(e) => { e.stopPropagation(); onRestore(note.id); }}
                className="p-2 bg-white/5 text-gray-400 rounded-lg hover:bg-emerald-500 hover:text-white transition-colors"
              >
                <History size={16} />
              </button>
              <button 
                onClick={(e) => { e.stopPropagation(); onPermDelete(note.id); }}
                className="p-2 bg-white/5 text-red-500 rounded-lg hover:bg-red-500 hover:text-white transition-colors"
              >
                <XCircle size={16} />
              </button>
            </>
          )}
        </div>
      </div>

      <div className={`text-sm text-gray-400 leading-relaxed mb-4 ${note.locked ? 'line-clamp-2' : ''}`}>
        {note.content.replace(/<[^>]*>/g, '').substring(0, 100)}
        {note.content.length > 100 && '...'}
      </div>

      {!note.locked && !isTrash && (
        <div className="mt-auto space-y-3 pt-4 border-t border-white/5">
          <select 
            value={note.category}
            onChange={(e) => onUpdate(note.id, 'category', e.target.value)}
            className="w-full bg-white/5 border border-white/10 rounded-lg px-2 py-1 text-xs font-bold text-[var(--primary)] uppercase focus:outline-none"
          >
            {categories.map(cat => (
              <option key={cat} value={cat} className="bg-[#111]">{cat}</option>
            ))}
          </select>
          <textarea
            value={note.content}
            onChange={(e) => onUpdate(note.id, 'content', e.target.value)}
            className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-sm min-h-[120px] focus:outline-none focus:border-[var(--primary)]"
            placeholder="Escribe tu contenido aquí... Usa {{variable}} para campos rápidos."
          />
          <button 
            onClick={(e) => { e.stopPropagation(); onMoveToTrash(note.id); }}
            className="w-full flex items-center justify-center gap-2 py-2 bg-red-500/10 text-red-500 rounded-xl text-xs font-bold hover:bg-red-500 hover:text-white transition-all"
          >
            <Trash2 size={14} />
            Enviar a Papelera
          </button>
        </div>
      )}
    </div>
  );
};

export default NoteCard;
