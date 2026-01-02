
import React, { useState, useEffect, useMemo } from 'react';
import { Menu, Search, Plus, Save, Upload, FileText, Settings, Rocket, Trash2, X } from 'lucide-react';
import { THEMES, INITIAL_CATEGORIES } from './constants';
import { Note, Category, Theme, ViewType } from './types';
import NoteCard from './components/NoteCard';
import CategoryModal from './components/CategoryModal';
import EmojiPicker from './components/EmojiPicker';

const App: React.FC = () => {
  // State
  const [notes, setNotes] = useState<Note[]>(() => JSON.parse(localStorage.getItem('sp_notes') || '[]'));
  const [trash, setTrash] = useState<Note[]>(() => JSON.parse(localStorage.getItem('sp_trash') || '[]'));
  const [categories, setCategories] = useState<Category[]>(() => JSON.parse(localStorage.getItem('sp_categories') || JSON.stringify(INITIAL_CATEGORIES)));
  const [theme, setTheme] = useState(() => localStorage.getItem('sp_theme') || 'crimson');
  const [activeView, setActiveView] = useState<ViewType>('TODOS');
  const [searchTerm, setSearchTerm] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [showCatModal, setShowCatModal] = useState(false);
  const [emojiTarget, setEmojiTarget] = useState<number | null>(null);
  const [emojiPickerPos, setEmojiPickerPos] = useState({ top: 0, left: 0 });
  const [toast, setToast] = useState<string | null>(null);

  // Auto-purge trash (> 10 days)
  useEffect(() => {
    const tenDaysAgo = Date.now() - (10 * 24 * 60 * 60 * 1000);
    setTrash(prev => prev.filter(n => (n.deletedAt || 0) > tenDaysAgo));
  }, []);

  // Save to storage
  useEffect(() => {
    localStorage.setItem('sp_notes', JSON.stringify(notes));
    localStorage.setItem('sp_trash', JSON.stringify(trash));
    localStorage.setItem('sp_categories', JSON.stringify(categories));
    localStorage.setItem('sp_theme', theme);
  }, [notes, trash, categories, theme]);

  // Apply Theme
  useEffect(() => {
    const t = THEMES.find(th => th.id === theme) || THEMES[0];
    document.documentElement.style.setProperty('--primary', t.primary);
    document.documentElement.style.setProperty('--bg', t.bg);
    document.documentElement.style.setProperty('--card-bg', t.cardBg);
  }, [theme]);

  // Toast handler
  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2500);
  };

  // Actions
  const addNewNote = () => {
    const newNote: Note = {
      id: Date.now(),
      title: '',
      content: '',
      emoji: '🚀',
      category: categories[0]?.name || 'General',
      locked: false,
      fav: false
    };
    setNotes(prev => [newNote, ...prev]);
    setActiveView('TODOS');
    setSidebarOpen(true);
  };

  const updateNote = (id: number, field: keyof Note, value: any) => {
    setNotes(prev => prev.map(n => n.id === id ? { ...n, [field]: value } : n));
  };

  const toggleLock = (id: number) => {
    setNotes(prev => prev.map(n => {
      if (n.id === id) return { ...n, locked: !n.locked };
      // Optional: Auto-lock others when editing one? 
      // return { ...n, locked: true };
      return n;
    }));
  };

  const toggleFav = (id: number) => {
    setNotes(prev => prev.map(n => n.id === id ? { ...n, fav: !n.fav } : n));
  };

  const moveToTrash = (id: number) => {
    const note = notes.find(n => n.id === id);
    if (!note) return;
    setNotes(prev => prev.filter(n => n.id !== id));
    setTrash(prev => [{ ...note, deletedAt: Date.now(), locked: true }, ...prev]);
    showToast("Enviado a papelera");
  };

  const restoreNote = (id: number) => {
    const note = trash.find(n => n.id === id);
    if (!note) return;
    setTrash(prev => prev.filter(n => n.id !== id));
    setNotes(prev => [...prev, { ...note, deletedAt: undefined }]);
    showToast("Restaurado");
  };

  const permDelete = (id: number) => {
    if (window.confirm("¿Eliminar definitivamente?")) {
      setTrash(prev => prev.filter(n => n.id !== id));
    }
  };

  const copyNoteContent = (note: Note) => {
    let text = note.content;
    const variables = text.match(/{{(.*?)}}/g);
    
    if (variables) {
      const uniqueVars = Array.from(new Set(variables));
      let canceled = false;
      for (const v of uniqueVars) {
        const cleaned = v.replace(/[{}]/g, '');
        const val = window.prompt(`Valor para ${cleaned}:`, "");
        if (val === null) {
          canceled = true;
          break;
        }
        text = text.split(v).join(val);
      }
      if (canceled) return;
    }

    navigator.clipboard.writeText(text).then(() => {
      showToast("¡Copiado con éxito! ✨");
    });
  };

  const handleExportJSON = () => {
    const data = { notes, categories, trash, theme };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Speech_Respaldo.json';
    a.click();
  };

  const handleImportJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target?.result as string);
        if (data.notes) setNotes(data.notes);
        if (data.categories) setCategories(data.categories);
        if (data.trash) setTrash(data.trash);
        if (data.theme) setTheme(data.theme);
        showToast("Respaldo cargado correctamente");
      } catch (err) {
        showToast("Error al cargar archivo");
      }
    };
    reader.readAsText(file);
  };

  const handleExportWord = () => {
    let html = `<html><head><meta charset="utf-8"></head><body><h1>Mis Speeches Master</h1>`;
    notes.forEach(n => {
      html += `<div><h3>${n.emoji} ${n.title}</h3><p>${n.content.replace(/\n/g, '<br>')}</p><hr></div>`;
    });
    html += `</body></html>`;
    const blob = new Blob(['\ufeff', html], { type: 'application/msword' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Speeches.doc';
    a.click();
  };

  // Filtered Logic
  const filteredData = useMemo(() => {
    const source = activeView === 'PAPELERA' ? trash : notes;
    const term = searchTerm.toLowerCase();
    
    let result = source.filter(n => {
      const matchesSearch = n.title.toLowerCase().includes(term) || n.content.toLowerCase().includes(term);
      const matchesCat = activeView === 'TODOS' || activeView === 'PAPELERA' || n.category === activeView;
      return matchesSearch && matchesCat;
    });

    if (activeView !== 'PAPELERA') {
      result = [...result].sort((a, b) => Number(b.fav) - Number(a.fav));
    }

    return result;
  }, [notes, trash, activeView, searchTerm]);

  return (
    <div className="flex h-screen w-full overflow-hidden">
      {/* Toast */}
      {toast && (
        <div className="fixed bottom-10 left-1/2 -translate-x-1/2 bg-white text-black px-10 py-3 rounded-full font-extrabold shadow-2xl z-[9999] animate-bounce">
          {toast}
        </div>
      )}

      {/* Floating Menu Button (Mobile/Collapsed) */}
      {!sidebarOpen && (
        <button 
          onClick={() => setSidebarOpen(true)}
          className="fixed left-6 bottom-6 w-14 h-14 bg-[var(--primary)] rounded-2xl flex items-center justify-center shadow-xl z-50 hover:scale-110 transition-transform"
        >
          <Menu size={28} />
        </button>
      )}

      {/* Credits */}
      <div className="fixed bottom-4 right-4 text-[10px] uppercase tracking-widest bg-[var(--primary)] text-white font-black px-4 py-2 rounded-full z-[1001] shadow-lg pointer-events-none opacity-80 backdrop-blur-sm">
        🚀 Jackson Morillo & Kleverson Ramos
      </div>

      {/* Sidebar */}
      <aside className={`h-full bg-black/80 backdrop-blur-2xl border-r border-white/5 transition-all duration-500 overflow-hidden flex flex-col z-[400] ${sidebarOpen ? 'w-72 p-6' : 'w-0 p-0 opacity-0'}`}>
        <div className="flex items-center gap-3 mb-10 shrink-0">
          <Rocket className="text-[var(--primary)]" size={32} />
          <h1 className="font-black leading-tight text-sm">
            GENERA TU SPEECH<br/><span className="text-[var(--primary)]">SACA LA POSITIVA</span>
          </h1>
        </div>

        <nav className="flex-1 overflow-y-auto space-y-1 mb-6">
          <button 
            onClick={() => setActiveView('TODOS')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold transition-all ${activeView === 'TODOS' ? 'bg-[var(--primary)] text-white shadow-lg' : 'text-gray-400 hover:bg-white/5 hover:text-white'}`}
          >
            <Rocket size={18} /> Todo el contenido
          </button>
          
          {categories.map(cat => (
            <button 
              key={cat.name}
              onClick={() => setActiveView(cat.name)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold transition-all ${activeView === cat.name ? 'bg-[var(--primary)] text-white shadow-lg' : 'text-gray-400 hover:bg-white/5 hover:text-white'}`}
            >
              <span className="text-lg">{cat.emoji}</span> {cat.name}
            </button>
          ))}

          <div className="pt-6">
            <button 
              onClick={() => setActiveView('PAPELERA')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold transition-all opacity-50 ${activeView === 'PAPELERA' ? 'bg-gray-700 text-white' : 'text-gray-400 hover:bg-white/5'}`}
            >
              <Trash2 size={18} /> Papelera
            </button>
          </div>
        </nav>

        <div className="shrink-0 space-y-2 pt-4 border-t border-white/10">
          <div className="grid grid-cols-2 gap-2">
            <button 
              onClick={() => setShowCatModal(true)}
              className="flex items-center justify-center gap-2 bg-white/5 border border-white/10 p-2 rounded-xl text-[10px] font-black hover:bg-white hover:text-black transition-all"
            >
              <Settings size={14} /> SECCIONES
            </button>
            <button 
              onClick={handleExportWord}
              className="flex items-center justify-center gap-2 bg-white/5 border border-white/10 p-2 rounded-xl text-[10px] font-black hover:bg-white hover:text-black transition-all"
            >
              <FileText size={14} /> WORD
            </button>
            <button 
              onClick={handleExportJSON}
              className="flex items-center justify-center gap-2 bg-white/5 border border-white/10 p-2 rounded-xl text-[10px] font-black hover:bg-white hover:text-black transition-all"
            >
              <Save size={14} /> RESPALDO
            </button>
            <label className="flex items-center justify-center gap-2 bg-white/5 border border-white/10 p-2 rounded-xl text-[10px] font-black hover:bg-white hover:text-black transition-all cursor-pointer">
              <Upload size={14} /> CARGAR
              <input type="file" hidden accept=".json" onChange={handleImportJSON} />
            </label>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 h-full relative">
        <header className="h-20 flex items-center px-8 gap-6 border-b border-white/5 bg-black/10 backdrop-blur-lg shrink-0 z-10">
          <button 
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="text-[var(--primary)] hover:scale-110 transition-transform"
          >
            <Menu size={32} />
          </button>

          <div className="flex gap-1.5 p-2 bg-white/5 rounded-full items-center">
            {THEMES.map(t => (
              <button 
                key={t.id}
                onClick={() => setTheme(t.id)}
                className={`w-4 h-4 rounded-full border border-white/20 transition-all ${theme === t.id ? 'scale-125 border-white ring-2 ring-[var(--primary)]/50' : 'hover:scale-110'}`}
                style={{ backgroundColor: t.primary }}
              />
            ))}
          </div>

          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
            <input 
              type="text" 
              placeholder="Buscar mi frase positiva..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-full py-3 pl-12 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--primary)]/30 focus:border-[var(--primary)] transition-all"
            />
          </div>

          <button 
            onClick={addNewNote}
            className="bg-[var(--primary)] px-6 py-3 rounded-full font-black flex items-center gap-2 shadow-lg shadow-[var(--primary)]/20 hover:opacity-90 active:scale-95 transition-all whitespace-nowrap"
          >
            <Plus size={20} /> NUEVA NOTA
          </button>
        </header>

        <section className="flex-1 overflow-y-auto p-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 items-start">
            {filteredData.map(note => (
              <NoteCard 
                key={note.id}
                note={note}
                isTrash={activeView === 'PAPELERA'}
                categories={categories.map(c => c.name)}
                onToggleFav={toggleFav}
                onToggleLock={toggleLock}
                onUpdate={updateNote}
                onMoveToTrash={moveToTrash}
                onRestore={restoreNote}
                onPermDelete={permDelete}
                onCopy={copyNoteContent}
                onEmojiClick={(e, id) => {
                  setEmojiPickerPos({ top: e.clientY, left: e.clientX });
                  setEmojiTarget(id);
                }}
              />
            ))}
            {filteredData.length === 0 && (
              <div className="col-span-full h-64 flex flex-col items-center justify-center text-gray-600 opacity-50">
                <Search size={48} className="mb-4" />
                <p className="font-bold">No se encontraron resultados</p>
              </div>
            )}
          </div>
        </section>
      </main>

      {/* Modals */}
      {showCatModal && (
        <CategoryModal 
          categories={categories}
          onClose={() => setShowCatModal(false)}
          onUpdate={setCategories}
        />
      )}

      {emojiTarget !== null && (
        <EmojiPicker 
          position={emojiPickerPos}
          onClose={() => setEmojiTarget(null)}
          onSelect={(emoji) => {
            updateNote(emojiTarget, 'emoji', emoji);
            setEmojiTarget(null);
          }}
        />
      )}
    </div>
  );
};

export default App;
