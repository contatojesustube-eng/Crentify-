
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { 
  Heart, MessageCircle, Share2, Book, Send, ShoppingBag, 
  User as UserIcon, Settings, Shield, Upload, DollarSign, 
  Search, Bell, PlusCircle, CheckCircle, Clock, Loader2, FileText, AlertCircle,
  ChevronDown, X, ChevronRight, ChevronLeft, Image as ImageIcon, Copy, Bookmark, Edit3, Download, Check, CheckSquare, Square, LogOut,
  MoreVertical, ThumbsUp, MapPin, ListChecks, ArrowLeft, Trash2, Calendar as CalendarIcon, Video, Mic, Paperclip, MessageSquare, Users, Eye, EyeOff, UserPlus, UserCheck, Lock, HandHeart, Camera, Link as LinkIcon, Database, HardDriveDownload, HardDriveUpload, Menu, Globe, BookOpen, Highlighter, PenTool, Hash, Layout, Plus, Save, Sparkles, Wand2, RefreshCw, Home, XCircle, Mail, FileWarning, Scale,
  Bold, Italic, Underline, List, ListOrdered, AlignLeft, AlignCenter, AlignRight, Heading1, Heading2, Heading3, Code, Type, Quote, Filter, CheckCheck, Share, ExternalLink, CalendarPlus,
  Trophy, BookmarkCheck, Star
} from 'lucide-react';
import { toPng } from 'html-to-image';
import { GoogleGenAI } from "@google/genai";
import { AppView, Post, Product, User, BibleUploadFormat, UserBibleData, Community, PrivacyLevel, Comment, Article, StaticPage, PostCategory, Task, RecurrenceType } from '../types';
import { INITIAL_POSTS, INITIAL_PRODUCTS, INITIAL_PRAYERS, GENESIS_SAMPLE, ADMIN_EMAILS, INITIAL_ARTICLES, INITIAL_STATIC_PAGES } from '../mockData';

// ============================================================================
// COMPONENTES COMPARTILHADOS (UI KITS)
// ============================================================================

const Card: React.FC<React.HTMLAttributes<HTMLDivElement> & { children?: React.ReactNode; className?: string }> = ({ children, className = "", ...props }) => (
  <div className={`bg-crentify-card rounded-2xl shadow-lg border border-white/5 overflow-hidden ${className}`} {...props}>
    {children}
  </div>
);

export const Button = ({ onClick, children, variant = 'primary', className = "", disabled = false }: any) => {
  const baseStyle = "px-4 py-2.5 rounded-xl font-bold transition-all active:scale-95 flex items-center justify-center gap-2 text-sm tracking-wide";
  const variants = {
    primary: "bg-gradient-to-r from-crentify-primary to-crentify-accent text-white hover:brightness-110 shadow-lg shadow-crentify-primary/30",
    secondary: "bg-white/10 text-white border border-white/10 hover:bg-white/20 backdrop-blur-sm",
    outline: "border-2 border-crentify-gold text-crentify-gold hover:bg-crentify-gold/10",
    ghost: "text-white/60 hover:text-white hover:bg-white/5",
    danger: "bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20",
    success: "bg-emerald-600 text-white hover:bg-emerald-500 shadow-md shadow-emerald-900/20",
    prayer: "bg-gradient-to-r from-pink-600 to-purple-600 text-white hover:brightness-110 shadow-lg shadow-pink-900/20"
  };
  return (
    <button 
      onClick={onClick} 
      disabled={disabled}
      className={`${baseStyle} ${variants[variant as keyof typeof variants]} ${disabled ? 'opacity-50 cursor-not-allowed grayscale' : ''} ${className}`}
    >
      {children}
    </button>
  );
};

const FeedMedia: React.FC<{ type: 'image' | 'video' | 'audio' | 'document', url: string, fileName?: string }> = ({ type, url, fileName }) => {
  const mediaRef = useRef<any>(null);
  
  return (
    <div className="mt-2 mb-3 rounded-xl overflow-hidden border border-white/10 bg-black/40">
      {type === 'image' && <img src={url} alt="Post media" className="w-full h-auto max-h-[500px] object-contain bg-crentify-bg" />}
      {type === 'video' && (
        <video 
          ref={mediaRef} 
          src={url} 
          controls 
          playsInline
          className="w-full h-auto max-h-[500px] block" 
        />
      )}
      {type === 'audio' && (
          <div className="p-4 flex flex-col gap-2 bg-crentify-card/80">
            <div className="flex items-center gap-3 mb-1">
                <div className="w-10 h-10 bg-gradient-to-r from-crentify-primary to-crentify-accent rounded-lg flex items-center justify-center"><Mic className="w-5 h-5 text-white" /></div>
                <span className="text-xs text-white/60 font-mono truncate">{fileName || 'Áudio MP3'}</span>
            </div>
            <audio ref={mediaRef} src={url} controls className="w-full h-8 block" />
          </div>
      )}
      {type === 'document' && (
        <div className="p-4 flex flex-col gap-3 bg-crentify-card/80 min-h-[150px] justify-center items-center">
            <FileText className="w-12 h-12 text-crentify-gold opacity-50" />
            <div className="text-center">
                <p className="text-sm font-bold text-white mb-1 line-clamp-1">{fileName || 'Documento PDF'}</p>
                <p className="text-[10px] text-white/40 uppercase tracking-widest">Visualização de Documento</p>
            </div>
            <div className="flex gap-2 w-full max-w-xs">
                <a href={url} target="_blank" rel="noopener noreferrer" className="flex-1 bg-white/5 hover:bg-white/10 py-2 rounded-lg text-[10px] font-bold uppercase flex items-center justify-center gap-2 border border-white/10 transition-colors">
                    <Eye className="w-3 h-3" /> Ver PDF
                </a>
                <a href={url} download={fileName || 'documento.pdf'} className="flex-1 bg-crentify-gold/10 hover:bg-crentify-gold/20 text-crentify-gold py-2 rounded-lg text-[10px] font-bold uppercase flex items-center justify-center gap-2 border border-crentify-gold/20 transition-colors">
                    <Download className="w-3 h-3" /> Baixar
                </a>
            </div>
        </div>
      )}
    </div>
  );
};

// ============================================================================
// BÍBLIA READER (LOGGED IN) - RESTAURAÇÃO COMPLETA
// ============================================================================

const BIBLE_ORDER = [
  "Gênesis", "Êxodo", "Levítico", "Números", "Deuteronômio", "Josué", "Juízes", "Rute", "1 Samuel", "2 Samuel", "1 Reis", "2 Reis", "1 Crônicas", "2 Crônicas", "Esdras", "Neemias", "Ester", "Jó", "Salmos", "Provérbios", "Eclesiastes", "Cânticos", "Isaías", "Jeremias", "Lamentações", "Ezequiel", "Daniel", "Oseias", "Joel", "Amós", "Obadias", "Jonas", "Miqueias", "Naum", "Habacuque", "Sofonias", "Ageu", "Zacarias", "Malaquias",
  "Mateus", "Marcos", "Lucas", "João", "Atos", "Romanos", "1 Coríntios", "2 Coríntios", "Gálatas", "Efésios", "Filipenses", "Colossenses", "1 Tessalonicenses", "2 Tessalonicenses", "1 Timóoteo", "2 Timóteo", "Tito", "Filemom", "Hebreus", "Tiago", "1 Pedro", "2 Pedro", "1 João", "2 João", "3 João", "Judas", "Apocalipse"
];

export const BibleReader: React.FC<{
  data: BibleUploadFormat;
  isLoading: boolean;
  user: User;
  onUpdateUser: (u: User) => void;
  onShareToFeed: (content: string, imageUrl?: string) => void;
}> = ({ data, isLoading, user, onUpdateUser, onShareToFeed }) => {
  const [viewState, setViewState] = useState<'LIST' | 'READ'>('LIST');
  const [selectedBookIndex, setSelectedBookIndex] = useState(0);
  const [selectedChapterIndex, setSelectedChapterIndex] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeVerse, setActiveVerse] = useState<{number: number, text: string} | null>(null);
  const [verseNote, setVerseNote] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const shareRef = useRef<HTMLDivElement>(null);

  const bibleData = user.bibleData || { favorites: [], notes: {}, readChapters: [] };
  const readChapters = bibleData.readChapters || [];
  const favorites = bibleData.favorites || [];
  const notes = bibleData.notes || {};

  const getChapterKey = (bookName: string, chapterNum: number) => `${bookName}_${chapterNum}`;
  const getVerseKey = (bookName: string, chapterNum: number, verseNum: number) => `${bookName}_${chapterNum}_${verseNum}`;

  const currentBook = data?.books[selectedBookIndex];
  const currentChapter = currentBook?.chapters[selectedChapterIndex];

  // Organizar Livros por Testamento
  const booksByTestament = useMemo(() => {
    if (!data?.books) return { ot: [], nt: [] };
    const filtered = data.books.filter(b => b.name.toLowerCase().includes(searchTerm.toLowerCase()));
    
    // Simplificação para protótipo: Livros após Mateus são NT
    const ntStartIdx = BIBLE_ORDER.indexOf("Mateus");
    const ot = filtered.filter(b => BIBLE_ORDER.indexOf(b.name) < ntStartIdx);
    const nt = filtered.filter(b => BIBLE_ORDER.indexOf(b.name) >= ntStartIdx);
    return { ot, nt };
  }, [data, searchTerm]);

  const toggleRead = (bookName: string, chapNum: number) => {
    const key = getChapterKey(bookName, chapNum);
    let newRead = [...readChapters];
    if (newRead.includes(key)) newRead = newRead.filter(k => k !== key);
    else newRead.push(key);
    onUpdateUser({ ...user, bibleData: { ...bibleData, readChapters: newRead } });
  };

  const toggleFavorite = (vKey: string) => {
    let newFavs = [...favorites];
    if (newFavs.includes(vKey)) newFavs = newFavs.filter(k => k !== vKey);
    else newFavs.push(vKey);
    onUpdateUser({ ...user, bibleData: { ...bibleData, favorites: newFavs } });
  };

  const saveNote = () => {
    if (!activeVerse) return;
    const vKey = getVerseKey(currentBook.name, currentChapter.number, activeVerse.number);
    onUpdateUser({ ...user, bibleData: { ...bibleData, notes: { ...notes, [vKey]: verseNote } } });
    setActiveVerse(null);
  };

  const nextChapter = () => {
    if (selectedChapterIndex < currentBook.chapters.length - 1) {
      setSelectedChapterIndex(prev => prev + 1);
    } else if (selectedBookIndex < data.books.length - 1) {
      setSelectedBookIndex(prev => prev + 1);
      setSelectedChapterIndex(0);
    }
  };

  const prevChapter = () => {
    if (selectedChapterIndex > 0) {
      setSelectedChapterIndex(prev => prev - 1);
    } else if (selectedBookIndex > 0) {
      setSelectedBookIndex(prev => prev - 1);
      setSelectedChapterIndex(data.books[selectedBookIndex - 1].chapters.length - 1);
    }
  };

  const shareExternally = async () => {
    if (!shareRef.current) return;
    setIsGenerating(true);
    try {
      const dataUrl = await toPng(shareRef.current, { pixelRatio: 2 });
      const blob = await (await fetch(dataUrl)).blob();
      const file = new File([blob], 'versiculo.png', { type: 'image/png' });
      
      if (navigator.share) {
        await navigator.share({
          files: [file],
          title: 'Crentify - Versículo',
          text: `"${activeVerse?.text}" - ${currentBook.name} ${currentChapter.number}:${activeVerse?.number}`
        });
      } else {
        const link = document.createElement('a');
        link.download = 'crentify_versiculo.png';
        link.href = dataUrl;
        link.click();
      }
    } catch (err) { console.error(err); }
    setIsGenerating(false);
  };

  const getBookProgress = (book: any) => {
    const total = book.chapters.length;
    const read = book.chapters.filter((c: any) => readChapters.includes(getChapterKey(book.name, c.number))).length;
    return Math.round((read / total) * 100);
  };

  if (isLoading) return <div className="p-20 text-center"><Loader2 className="animate-spin mx-auto text-crentify-gold"/></div>;

  return (
    <div className="h-full flex flex-col bg-crentify-bg pb-24">
      {viewState === 'LIST' ? (
        <div className="p-6 overflow-y-auto no-scrollbar">
          <div className="flex flex-col gap-6 mb-8">
            <h2 className="text-3xl font-serif font-bold text-crentify-gold">Bíblia Sagrada</h2>
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30 w-4 h-4" />
              <input 
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                placeholder="Pesquisar livro..." 
                className="w-full bg-black/30 border border-white/10 rounded-2xl py-4 pl-12 pr-4 text-sm outline-none focus:border-crentify-gold transition-all"
              />
            </div>
          </div>

          <div className="space-y-10">
            {/* Antigo Testamento */}
            {booksByTestament.ot.length > 0 && (
              <section>
                <h3 className="text-xs font-bold text-crentify-gold uppercase tracking-[.3em] mb-4 flex items-center gap-2">
                   <div className="h-px bg-crentify-gold/20 flex-1" /> Antigo Testamento
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {booksByTestament.ot.map(book => {
                    const prog = getBookProgress(book);
                    return (
                      <button key={book.name} onClick={() => { setSelectedBookIndex(data.books.indexOf(book)); setViewState('READ'); }} className="bg-crentify-card/50 border border-white/5 p-4 rounded-2xl hover:bg-white/5 transition-all text-left flex justify-between items-center group">
                        <div>
                          <p className="font-bold text-sm mb-1">{book.name}</p>
                          <div className="flex items-center gap-2">
                            <div className="w-20 h-1 bg-white/5 rounded-full overflow-hidden">
                              <div className="h-full bg-crentify-gold" style={{ width: `${prog}%` }} />
                            </div>
                            <span className="text-[9px] font-bold text-white/30">{prog}%</span>
                          </div>
                        </div>
                        <ChevronRight className="w-4 h-4 text-white/20 group-hover:text-crentify-gold transition-colors" />
                      </button>
                    );
                  })}
                </div>
              </section>
            )}

            {/* Novo Testamento */}
            {booksByTestament.nt.length > 0 && (
              <section>
                <h3 className="text-xs font-bold text-crentify-accent uppercase tracking-[.3em] mb-4 flex items-center gap-2">
                   <div className="h-px bg-crentify-accent/20 flex-1" /> Novo Testamento
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {booksByTestament.nt.map(book => {
                    const prog = getBookProgress(book);
                    return (
                      <button key={book.name} onClick={() => { setSelectedBookIndex(data.books.indexOf(book)); setViewState('READ'); }} className="bg-crentify-card/50 border border-white/5 p-4 rounded-2xl hover:bg-white/5 transition-all text-left flex justify-between items-center group">
                        <div>
                          <p className="font-bold text-sm mb-1">{book.name}</p>
                          <div className="flex items-center gap-2">
                            <div className="w-20 h-1 bg-white/5 rounded-full overflow-hidden">
                              <div className="h-full bg-crentify-accent" style={{ width: `${prog}%` }} />
                            </div>
                            <span className="text-[9px] font-bold text-white/30">{prog}%</span>
                          </div>
                        </div>
                        <ChevronRight className="w-4 h-4 text-white/20 group-hover:text-crentify-accent transition-colors" />
                      </button>
                    );
                  })}
                </div>
              </section>
            )}
          </div>
        </div>
      ) : (
        <div className="flex flex-col h-full">
          {/* Header de Leitura */}
          <div className="p-4 border-b border-white/10 bg-crentify-card/80 backdrop-blur sticky top-0 z-30 flex items-center gap-4">
            <button onClick={() => setViewState('LIST')} className="p-2 hover:bg-white/5 rounded-lg"><ChevronLeft /></button>
            <div className="flex-1">
              <h2 className="font-serif font-bold text-crentify-gold truncate">{currentBook.name} {currentChapter.number}</h2>
            </div>
            <select 
              value={selectedChapterIndex} 
              onChange={e => setSelectedChapterIndex(Number(e.target.value))}
              className="bg-black/40 border border-white/10 p-2 rounded-lg text-xs outline-none"
            >
              {currentBook.chapters.map((c, i) => (
                <option key={i} value={i}>
                  Cap. {c.number} {readChapters.includes(getChapterKey(currentBook.name, c.number)) ? '✓' : ''}
                </option>
              ))}
            </select>
          </div>

          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            <h1 className="text-3xl font-serif font-bold text-center mb-10 text-crentify-gold">{currentBook.name} {currentChapter.number}</h1>
            {currentChapter.verses.map(v => {
              const vKey = getVerseKey(currentBook.name, currentChapter.number, v.number);
              const isFav = favorites.includes(vKey);
              const hasNote = !!notes[vKey];
              return (
                <div 
                  key={v.number} 
                  className={`group relative leading-relaxed p-4 rounded-2xl transition-all cursor-pointer ${hasNote ? 'bg-crentify-gold/5 border-l-2 border-crentify-gold' : 'hover:bg-white/5'}`}
                  onClick={() => { setActiveVerse(v); setVerseNote(notes[vKey] || ''); }}
                >
                  <div className="flex justify-between items-start gap-4">
                    <p className="text-lg">
                       <span className="text-crentify-gold/40 text-[10px] font-bold mr-3">{v.number}</span>
                       <span className="text-white/90">{v.text}</span>
                    </p>
                    <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                       {isFav && <Star className="w-3 h-3 text-crentify-gold fill-current" />}
                       {hasNote && <Edit3 className="w-3 h-3 text-crentify-gold" />}
                    </div>
                  </div>
                </div>
              );
            })}

            {/* Navegação Linear */}
            <div className="flex items-center justify-between pt-10 pb-20">
               <button onClick={prevChapter} className="flex items-center gap-2 p-4 rounded-2xl bg-white/5 hover:bg-white/10 transition-all font-bold text-xs uppercase"><ChevronLeft className="w-4 h-4"/> Anterior</button>
               <button onClick={() => toggleRead(currentBook.name, currentChapter.number)} className={`px-6 py-4 rounded-2xl font-bold text-xs uppercase transition-all ${readChapters.includes(getChapterKey(currentBook.name, currentChapter.number)) ? 'bg-emerald-500 text-white' : 'bg-crentify-gold/10 text-crentify-gold border border-crentify-gold/20'}`}>
                 {readChapters.includes(getChapterKey(currentBook.name, currentChapter.number)) ? '✓ Lido' : 'Marcar Lido'}
               </button>
               <button onClick={nextChapter} className="flex items-center gap-2 p-4 rounded-2xl bg-white/5 hover:bg-white/10 transition-all font-bold text-xs uppercase">Próximo <ChevronRight className="w-4 h-4"/></button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Ações do Versículo */}
      {activeVerse && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/90 backdrop-blur-sm">
           <div className="bg-crentify-card w-full max-w-xl rounded-[2.5rem] border border-white/10 overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
              <div className="p-6 border-b border-white/10 flex justify-between items-center">
                 <h3 className="font-serif font-bold text-crentify-gold">{currentBook.name} {currentChapter.number}:{activeVerse.number}</h3>
                 <button onClick={() => setActiveVerse(null)}><X/></button>
              </div>
              <div className="p-6 overflow-y-auto no-scrollbar space-y-6">
                 {/* Visualização de Card */}
                 <div ref={shareRef} className="aspect-square bg-gradient-to-br from-crentify-bg to-crentify-primary p-12 flex flex-col justify-center items-center text-center rounded-3xl relative overflow-hidden">
                    <Sparkles className="absolute top-4 right-4 text-crentify-gold/20 w-12 h-12" />
                    <p className="text-xl md:text-2xl font-serif italic mb-8 leading-relaxed">"{activeVerse.text}"</p>
                    <div className="font-bold text-crentify-gold uppercase tracking-[.3em] text-[10px]">{currentBook.name} {currentChapter.number}:{activeVerse.number}</div>
                    <div className="mt-8 text-[8px] opacity-30 font-bold uppercase tracking-[.4em]">Crentify App</div>
                 </div>

                 <div className="flex gap-2">
                    <button onClick={() => toggleFavorite(getVerseKey(currentBook.name, currentChapter.number, activeVerse.number))} className={`flex-1 p-4 rounded-2xl flex items-center justify-center gap-2 font-bold text-xs uppercase border transition-all ${favorites.includes(getVerseKey(currentBook.name, currentChapter.number, activeVerse.number)) ? 'bg-crentify-gold/10 border-crentify-gold/30 text-crentify-gold' : 'bg-white/5 border-white/10 text-white/50'}`}>
                      <Star className={`w-4 h-4 ${favorites.includes(getVerseKey(currentBook.name, currentChapter.number, activeVerse.number)) ? 'fill-current' : ''}`} /> Favoritar
                    </button>
                    <button onClick={shareExternally} disabled={isGenerating} className="flex-1 p-4 rounded-2xl bg-white/5 border border-white/10 hover:bg-white/10 flex items-center justify-center gap-2 font-bold text-xs uppercase transition-all">
                      <Share2 className="w-4 h-4" /> Externo
                    </button>
                    <button onClick={() => { onShareToFeed(`${currentBook.name} ${currentChapter.number}:${activeVerse.number}\n\n"${activeVerse.text}"`, ''); setActiveVerse(null); }} className="flex-1 p-4 rounded-2xl bg-crentify-primary text-white flex items-center justify-center gap-2 font-bold text-xs uppercase transition-all">
                      <PlusCircle className="w-4 h-4" /> Feed
                    </button>
                 </div>

                 <div className="space-y-3">
                    <label className="text-[10px] font-bold uppercase text-white/30 tracking-widest block">Minhas Anotações Espirituais</label>
                    <textarea 
                      value={verseNote}
                      onChange={e => setVerseNote(e.target.value)}
                      placeholder="No que este versículo falou ao seu coração hoje?"
                      className="w-full bg-black/40 border border-white/10 rounded-2xl p-4 text-sm outline-none focus:border-crentify-gold min-h-[120px] resize-none"
                    />
                    <Button onClick={saveNote} className="w-full">Salvar Anotação</Button>
                 </div>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

// ============================================================================
// PERFIL DO USUÁRIO - COM ABAS RESTAURADAS
// ============================================================================

export const Profile: React.FC<{
  user: User;
  posts: Post[];
  onLogout: () => void;
  isMe: boolean;
  onUpdateUser: (u: User) => void;
  onViewChange: (view: AppView) => void;
  onSaveToCalendar: (post: Post) => void;
}> = ({ user, posts, onLogout, isMe, onUpdateUser, onViewChange, onSaveToCalendar }) => {
  const [activeTab, setActiveTab] = useState<'POSTS' | 'FAVORITES' | 'NOTES'>('POSTS');
  const myPosts = posts.filter(p => p.author.id === user.id);
  const bibleData = user.bibleData || { favorites: [], notes: {}, readChapters: [] };

  return (
    <div className="pb-24">
      {/* Header do Perfil */}
      <div className="h-48 bg-gradient-to-br from-crentify-primary/40 to-crentify-accent/40 relative">
        <div className="absolute inset-0 bg-black/20" />
        <div className="absolute -bottom-16 left-6 flex items-end gap-6">
          <div className="relative group">
            <img src={user.avatar} className="w-32 h-32 rounded-[2.5rem] border-4 border-crentify-bg object-cover shadow-2xl" alt={user.name} />
          </div>
          <div className="mb-4 hidden md:block">
            <h2 className="text-3xl font-serif font-bold text-white">{user.name}</h2>
            <p className="text-white/40 font-bold uppercase tracking-widest text-[10px]">Membro desde 2024</p>
          </div>
        </div>
      </div>

      <div className="mt-20 px-6">
        <div className="md:hidden mb-6">
           <h2 className="text-3xl font-serif font-bold text-white">{user.name}</h2>
           <p className="text-white/40 font-bold uppercase tracking-widest text-[10px]">Membro desde 2024</p>
        </div>

        <div className="flex gap-2 mb-8 border-b border-white/5 pb-8">
           <Button variant="secondary" onClick={() => onViewChange(AppView.ADMIN_EDITORIAL)}><Settings className="w-4 h-4"/> Configs</Button>
           <Button variant="danger" onClick={onLogout}><LogOut className="w-4 h-4"/> Sair</Button>
        </div>

        {/* Abas de Navegação */}
        <div className="flex border-b border-white/5 mb-8">
           <button onClick={() => setActiveTab('POSTS')} className={`flex-1 py-4 text-[10px] font-bold uppercase tracking-widest transition-all ${activeTab === 'POSTS' ? 'text-crentify-gold border-b-2 border-crentify-gold' : 'text-white/30'}`}>Posts</button>
           <button onClick={() => setActiveTab('FAVORITES')} className={`flex-1 py-4 text-[10px] font-bold uppercase tracking-widest transition-all ${activeTab === 'FAVORITES' ? 'text-crentify-gold border-b-2 border-crentify-gold' : 'text-white/30'}`}>Favoritos</button>
           <button onClick={() => setActiveTab('NOTES')} className={`flex-1 py-4 text-[10px] font-bold uppercase tracking-widest transition-all ${activeTab === 'NOTES' ? 'text-crentify-gold border-b-2 border-crentify-gold' : 'text-white/30'}`}>Anotações</button>
        </div>

        <div className="space-y-6">
           {activeTab === 'POSTS' && (
             <>
               {myPosts.length === 0 ? <p className="text-center opacity-20 py-10 italic">Nenhum post ainda.</p> : myPosts.map(p => <PostCard key={p.id} post={p} onUserClick={()=>{}} onSaveToCalendar={onSaveToCalendar} />)}
             </>
           )}
           {activeTab === 'FAVORITES' && (
             <div className="space-y-4">
                {bibleData.favorites.length === 0 ? <p className="text-center opacity-20 py-10 italic">Nenhum versículo favorito.</p> : bibleData.favorites.map(fav => (
                  <Card key={fav} className="p-5 bg-white/5 border-white/5">
                     <div className="flex justify-between items-start mb-2">
                        <span className="text-crentify-gold text-[10px] font-bold uppercase tracking-widest">{fav.replace(/_/g, ' ')}</span>
                        <Star className="w-4 h-4 text-crentify-gold fill-current" />
                     </div>
                     <p className="text-sm italic opacity-70">Toque para ver na Bíblia</p>
                  </Card>
                ))}
             </div>
           )}
           {activeTab === 'NOTES' && (
             <div className="space-y-4">
                {Object.keys(bibleData.notes).length === 0 ? <p className="text-center opacity-20 py-10 italic">Nenhuma anotação espiritual.</p> : Object.entries(bibleData.notes).map(([key, val]) => (
                  <Card key={key} className="p-6 bg-crentify-gold/5 border-crentify-gold/20">
                     <p className="text-[10px] font-bold text-crentify-gold uppercase mb-3">{key.replace(/_/g, ' ')}</p>
                     <p className="text-white font-serif leading-relaxed italic">"{val}"</p>
                  </Card>
                ))}
             </div>
           )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// OUTROS COMPONENTES MANTIDOS CONFORME SOLICITADO
// ============================================================================

export const PostCard: React.FC<{ 
  post: Post; 
  onUserClick: (u: User) => void;
  onSaveToCalendar: (post: Post) => void;
}> = ({ post, onUserClick, onSaveToCalendar }) => {
  const [isAmended, setIsAmended] = useState(false);
  const [showComments, setShowComments] = useState(false);

  return (
    <Card className={`p-5 border border-white/5 ${post.category === 'ORACAO' ? 'bg-pink-500/5 border-l-4 border-l-pink-500' : 'bg-crentify-card/50'}`}>
        <div className="flex gap-3 mb-4 cursor-pointer" onClick={() => onUserClick(post.author)}>
            <img src={post.author.avatar} className="w-10 h-10 rounded-full bg-white/10 object-cover border border-white/10" />
            <div><p className="font-bold text-sm text-white">{post.author.name}</p><div className="flex items-center gap-2 text-[10px] text-white/40 uppercase tracking-widest"><span>{post.timestamp}</span>{post.category && (<><span className="mx-1">•</span><span className="text-crentify-gold font-bold">{post.category}</span></>)}</div></div>
        </div>
        <p className="mb-4 text-sm leading-relaxed text-white/90 whitespace-pre-wrap">{post.content}</p>
        {post.mediaUrl && post.mediaType && (<FeedMedia type={post.mediaType} url={post.mediaUrl} fileName={post.fileName} />)}
        <div className="flex items-center gap-4 text-white/60 text-xs mt-4 pt-4 border-t border-white/5">
            <button onClick={() => setIsAmended(!isAmended)} className={`flex items-center gap-2 px-3 py-2 rounded-xl transition-all ${isAmended ? 'bg-crentify-gold/20 text-crentify-gold' : 'hover:bg-white/5'}`}><HandHeart className={`w-4 h-4 ${isAmended ? 'fill-current' : ''}`} /><span className="font-bold">Amém</span><span className="opacity-50">{post.likes + (isAmended ? 1 : 0)}</span></button>
            <button onClick={() => setShowComments(!showComments)} className="flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-white/5 transition-all"><MessageCircle className="w-4 h-4" /><span className="font-bold">Comentar</span><span className="opacity-50">{post.comments}</span></button>
            <button onClick={() => onSaveToCalendar(post)} className="flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-crentify-gold/10 hover:text-crentify-gold transition-all"><CalendarPlus className="w-4 h-4" /><span className="font-bold">Agendar</span></button>
            <button className="flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-white/5 transition-all ml-auto"><Share2 className="w-4 h-4" /></button>
        </div>
    </Card>
  );
};

export const CrentifyHome: React.FC<{ 
  onViewChange: (view: AppView) => void; 
  posts: Post[]; 
  onUserClick: (user: User) => void; 
  onPostCreateTrigger: () => void; 
  appLogo: string | null; 
  onSaveToCalendar: (post: Post) => void;
}> = ({ onViewChange, posts, onUserClick, onPostCreateTrigger, appLogo, onSaveToCalendar }) => {
  return (
    <div className="pb-24 max-w-2xl mx-auto">
      <div className="p-4 md:p-6 flex items-center gap-3">
         {appLogo && <img src={appLogo} alt="Logo" className="h-10 w-auto object-contain" />}
         <h1 className="text-2xl font-serif font-bold text-crentify-gold">Crentify</h1>
      </div>
      <div className="bg-gradient-to-br from-purple-900 via-crentify-bg to-crentify-primary p-8 text-white relative overflow-hidden rounded-b-[2.5rem] md:rounded-[2.5rem] md:mx-4 shadow-2xl mb-8 border border-white/5">
         <BookOpen className="absolute -top-10 -right-10 p-4 opacity-5 w-64 h-64 rotate-12" />
         <div className="relative z-10">
            <div className="flex items-center gap-2 mb-4"><span className="bg-crentify-gold text-crentify-bg px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-[.2em]">Versículo do Dia</span></div>
            <h2 className="text-2xl md:text-3xl font-serif font-bold italic mb-4 leading-snug">"Tudo posso naquele que me fortalece."</h2>
            <div className="text-right text-crentify-gold/80 font-bold text-xs uppercase tracking-[.3em]">Filipenses 4:13</div>
         </div>
      </div>
      <div className="grid grid-cols-4 gap-3 px-4 md:px-6 mb-10">
         <button onClick={() => onViewChange(AppView.BIBLE)} className="flex flex-col items-center gap-2 group"><div className="w-14 h-14 rounded-2xl bg-crentify-card border border-white/5 flex items-center justify-center text-crentify-gold shadow-lg group-active:scale-95 transition-all"><BookOpen className="w-6 h-6" /></div><span className="text-[9px] font-bold text-white/50 uppercase tracking-widest">Bíblia</span></button>
         <button onClick={() => onViewChange(AppView.PRAYER)} className="flex flex-col items-center gap-2 group"><div className="w-14 h-14 rounded-2xl bg-crentify-card border border-white/5 flex items-center justify-center text-pink-400 shadow-lg group-active:scale-95 transition-all"><Heart className="w-6 h-6" /></div><span className="text-[9px] font-bold text-white/50 uppercase tracking-widest">Oração</span></button>
         <button onClick={() => onViewChange(AppView.TASKS)} className="flex flex-col items-center gap-2 group"><div className="w-14 h-14 rounded-2xl bg-crentify-card border border-white/5 flex items-center justify-center text-emerald-400 shadow-lg group-active:scale-95 transition-all"><ListChecks className="w-6 h-6" /></div><span className="text-[9px] font-bold text-white/50 uppercase tracking-widest">Tarefas</span></button>
         <button onClick={onPostCreateTrigger} className="flex flex-col items-center gap-2 group"><div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-crentify-primary to-crentify-accent flex items-center justify-center text-white shadow-lg group-active:scale-95 transition-all"><Plus className="w-7 h-7" /></div><span className="text-[9px] font-bold text-white/50 uppercase tracking-widest">Postar</span></button>
      </div>
      <div className="px-4 md:px-6 space-y-6">{posts.map(post => (<PostCard key={post.id} post={post} onUserClick={onUserClick} onSaveToCalendar={onSaveToCalendar} />))}</div>
    </div>
  );
};

export const Marketplace: React.FC = () => (
  <div className="p-10 text-center">
    <ShoppingBag className="w-16 h-16 mx-auto mb-4 text-crentify-gold opacity-20" /><h2 className="text-2xl font-bold mb-2">Marketplace</h2><p className="text-white/50">Em breve: Produtos e serviços para a comunidade cristã.</p>
  </div>
);

export const AdminPanel: React.FC<any> = ({ currentUser }) => (
  <div className="p-10"><h2 className="text-2xl font-bold mb-6">Painel Administrativo</h2><div className="bg-crentify-card p-6 rounded-2xl border border-white/10"><p className="mb-4">Bem-vindo, {currentUser.name}.</p><div className="grid grid-cols-1 md:grid-cols-2 gap-4"><div className="p-4 bg-white/5 rounded-xl border border-white/5"><Database className="w-8 h-8 text-crentify-gold mb-2" /><h4 className="font-bold">Dados</h4><p className="text-xs text-white/40">Gerencie a Bíblia e usuários.</p></div><div className="p-4 bg-white/5 rounded-xl border border-white/5"><Shield className="w-8 h-8 text-blue-400 mb-2" /><h4 className="font-bold">Segurança</h4><p className="text-xs text-white/40">Moderadores e acessos.</p></div></div></div></div>
);

export const EditorialPanel: React.FC<any> = ({ articles, staticPages }) => (
  <div className="p-10"><h2 className="text-2xl font-bold mb-6">Editorial & Páginas</h2><div className="space-y-6"><Card className="p-6"><h3 className="font-bold mb-4 flex items-center gap-2"><FileText className="text-crentify-gold"/> Artigos ({articles.length})</h3><p className="text-sm text-white/50">Gerencie o blog e devocionais da plataforma.</p></Card><Card className="p-6"><h3 className="font-bold mb-4 flex items-center gap-2"><Layout className="text-crentify-gold"/> Páginas ({staticPages.length})</h3><p className="text-sm text-white/50">Edite os termos, política de privacidade e sobre.</p></Card></div></div>
);

export const PrayerRoom: React.FC<{
  posts: Post[];
  user: User;
  onPostCreate: (content: string, category: PostCategory) => void;
  onPostUpdate: (postId: string, data: Partial<Post>) => void;
}> = ({ posts, user, onPostCreate, onPostUpdate }) => {
  const [newRequest, setNewRequest] = useState('');
  const prayerPosts = posts.filter(p => p.category === 'ORACAO');

  const handleSubmit = () => {
    if (!newRequest.trim()) return;
    onPostCreate(newRequest, 'ORACAO');
    setNewRequest('');
  };

  return (
    <div className="p-4 md:p-6 pb-24 max-w-2xl mx-auto">
      <div className="mb-8">
        <h2 className="text-2xl font-bold font-serif text-white">Sala de Oração</h2>
        <p className="text-xs text-white/40 uppercase tracking-widest">Intercessão e Clamor</p>
      </div>
      
      <Card className="p-5 mb-8 bg-pink-500/5 border-pink-500/20">
        <textarea 
          value={newRequest}
          onChange={e => setNewRequest(e.target.value)}
          className="w-full bg-black/30 border border-white/10 rounded-2xl p-4 text-sm min-h-[120px] outline-none focus:border-pink-500 transition-all text-white placeholder:text-white/20 resize-none"
          placeholder="No que podemos orar por você hoje?"
        />
        <div className="flex justify-end mt-4">
          <Button variant="prayer" onClick={handleSubmit}>
            <Heart className="w-4 h-4" /> Enviar Pedido
          </Button>
        </div>
      </Card>

      <div className="space-y-6">
        {prayerPosts.length === 0 ? (
          <div className="text-center py-20 bg-white/5 rounded-3xl border border-dashed border-white/10">
            <Heart className="w-10 h-10 text-white/10 mx-auto mb-3" />
            <p className="text-sm text-white/30 italic">Nenhum pedido de oração recente.</p>
          </div>
        ) : (
          prayerPosts.map(post => (
            <PostCard 
              key={post.id} 
              post={post} 
              onUserClick={() => {}} 
              onSaveToCalendar={() => {}} 
            />
          ))
        )}
      </div>
    </div>
  );
};

export const CreatePostModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  onPostCreate: (post: Partial<Post>) => void;
  user: User;
}> = ({ isOpen, onClose, onPostCreate, user }) => {
  const [content, setContent] = useState('');
  const [mediaFile, setMediaFile] = useState<File | null>(null);
  const [mediaPreview, setMediaPreview] = useState<string | null>(null);
  const [mediaType, setMediaType] = useState<'image' | 'video' | 'audio' | 'document' | undefined>(undefined);
  const [category, setCategory] = useState<PostCategory>('GERAL');
  const [isUploading, setIsUploading] = useState(false);

  if (!isOpen) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, type: 'image' | 'video' | 'audio' | 'document') => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 800 * 1024) {
      alert("Arquivo muito grande (Máx 800KB).");
      return;
    }
    setMediaFile(file);
    setMediaType(type);
    setMediaPreview(URL.createObjectURL(file));
  };

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = error => reject(error);
    });
  };

  const handleSubmit = async () => {
    if (!content.trim() && !mediaFile) return;
    setIsUploading(true);
    let finalMediaUrl = undefined;
    if (mediaFile) {
        try { finalMediaUrl = await fileToBase64(mediaFile); } catch (err) { console.error(err); }
    }
    onPostCreate({ author: user, content, mediaUrl: finalMediaUrl, mediaType, category });
    setIsUploading(false);
    onClose();
    setContent('');
    setMediaPreview(null);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="bg-crentify-card w-full max-w-xl rounded-3xl border border-white/10 overflow-hidden flex flex-col max-h-[90vh]">
        <div className="p-5 border-b border-white/10 flex justify-between items-center">
          <h3 className="font-bold">Nova Publicação</h3>
          <button onClick={onClose}><X/></button>
        </div>
        <div className="p-6 overflow-y-auto">
          <textarea className="w-full bg-transparent text-lg outline-none min-h-[150px]" placeholder="O que Deus tem feito em sua vida?" value={content} onChange={e => setContent(e.target.value)} />
          {mediaPreview && <FeedMedia type={mediaType!} url={mediaPreview} />}
        </div>
        <div className="p-5 border-t border-white/10 flex gap-2">
           <label className="p-3 bg-white/5 rounded-xl cursor-pointer"><ImageIcon className="w-5 h-5 text-green-400"/><input type="file" className="hidden" accept="image/*" onChange={e => handleFileChange(e, 'image')} /></label>
           <label className="p-3 bg-white/5 rounded-xl cursor-pointer"><Video className="w-5 h-5 text-blue-400"/><input type="file" className="hidden" accept="video/*" onChange={e => handleFileChange(e, 'video')} /></label>
           <Button onClick={handleSubmit} disabled={isUploading} className="flex-1">Publicar</Button>
        </div>
      </div>
    </div>
  );
};

export const TasksView: React.FC<{
  user: User;
  tasks: Task[];
  onAddTask: (task: Partial<Task>) => void;
  onToggleTask: (taskId: string) => void;
  onDeleteTask: (taskId: string) => void;
}> = ({ user, tasks, onAddTask, onToggleTask, onDeleteTask }) => {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [isAdding, setIsAdding] = useState(false);
  const [newTask, setNewTask] = useState({ title: '', description: '', recurrence: 'NONE' as RecurrenceType });

  const filteredTasks = tasks.filter(t => t.date.split('T')[0] === selectedDate);

  const handleSubmit = () => {
    if (!newTask.title.trim()) return;
    onAddTask({ ...newTask, date: selectedDate, isDone: false, userId: user.id });
    setNewTask({ title: '', description: '', recurrence: 'NONE' });
    setIsAdding(false);
  };

  return (
    <div className="p-6 max-w-4xl mx-auto pb-24">
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-2xl font-serif font-bold">Agenda Espiritual</h2>
        <Button onClick={() => setIsAdding(true)}><Plus className="w-4 h-4"/> Novo</Button>
      </div>
      <input type="date" value={selectedDate} onChange={e => setSelectedDate(e.target.value)} className="w-full bg-white/5 border border-white/10 p-4 rounded-2xl mb-6 outline-none" />
      <div className="space-y-4">
        {filteredTasks.map(t => (
          <div key={t.id} className="flex items-center gap-4 p-4 bg-crentify-card rounded-2xl border border-white/5">
            <button onClick={() => onToggleTask(t.id)} className={`w-6 h-6 rounded-lg flex items-center justify-center ${t.isDone ? 'bg-emerald-500' : 'bg-white/10'}`}>{t.isDone && <Check className="w-4 h-4"/>}</button>
            <div className="flex-1"><h4 className={`font-bold ${t.isDone ? 'line-through opacity-40' : ''}`}>{t.title}</h4></div>
            <button onClick={() => onDeleteTask(t.id)} className="text-red-400 opacity-20 hover:opacity-100"><Trash2 className="w-4 h-4"/></button>
          </div>
        ))}
      </div>
      {isAdding && (
         <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/80 backdrop-blur">
            <Card className="w-full max-w-md p-6">
               <h3 className="text-xl font-bold mb-6">Nova Atividade</h3>
               <input value={newTask.title} onChange={e => setNewTask({...newTask, title: e.target.value})} className="w-full bg-black/30 p-4 rounded-xl mb-4 border border-white/10" placeholder="Título..." />
               <Button onClick={handleSubmit} className="w-full">Agendar</Button>
               <button onClick={() => setIsAdding(false)} className="w-full mt-4 text-xs text-white/30 font-bold uppercase">Cancelar</button>
            </Card>
         </div>
      )}
    </div>
  );
};

export const PublicBibleView: React.FC<any> = ({ data, isLoading, onBack, onLoginClick }) => (
  <div className="min-h-screen flex flex-col bg-crentify-bg">
    <div className="p-4 border-b border-white/10 flex justify-between items-center bg-crentify-card">
       <button onClick={onBack} className="flex items-center gap-2"><ArrowLeft/> Voltar</button>
       <Button onClick={onLoginClick}>Entrar para Salvar</Button>
    </div>
    <div className="p-10 text-center text-white/40 italic">Para acessar todas as ferramentas de estudo, por favor realize o login.</div>
  </div>
);

export const PublicLanding: React.FC<any> = ({ onLoginClick, onReadArticle, onOpenPublicBible, onNavigate, articles, appLogo }) => (
  <div className="min-h-screen bg-crentify-bg flex flex-col">
     <div className="p-8 max-w-4xl mx-auto text-center py-20">
        {appLogo && <img src={appLogo} className="h-20 mx-auto mb-8" alt="Logo" />}
        <h1 className="text-5xl font-serif font-bold text-crentify-gold mb-6">Crentify</h1>
        <p className="text-xl text-white/60 mb-10">Conectando o corpo de Cristo através da tecnologia.</p>
        <div className="flex flex-wrap justify-center gap-4">
           <Button onClick={onLoginClick} className="px-8 py-4 text-lg">Entrar Agora</Button>
           <Button variant="outline" onClick={onOpenPublicBible} className="px-8 py-4 text-lg">Ler a Bíblia</Button>
        </div>
     </div>
  </div>
);

export const PublicStaticPage: React.FC<any> = ({ title, icon: Icon, onBack, onLoginClick, content }) => (
    <div className="min-h-screen bg-crentify-bg text-white flex flex-col">
      <header className="p-4 border-b border-white/10 flex justify-between items-center"><button onClick={onBack}><ArrowLeft/></button></header>
      <div className="max-w-3xl mx-auto p-12"><h1 className="text-3xl font-serif font-bold mb-6">{title}</h1><div dangerouslySetInnerHTML={{ __html: content }} /></div>
    </div>
);

export const ArticleReader: React.FC<any> = ({ article, onBack, onLoginClick }) => (
  <div className="min-h-screen bg-crentify-bg p-6"><button onClick={onBack}><ArrowLeft/> Voltar</button><h1 className="text-4xl font-bold mt-10">{article.title}</h1></div>
);
