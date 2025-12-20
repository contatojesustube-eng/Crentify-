
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { 
  Heart, MessageCircle, Share2, Book, Send, ShoppingBag, 
  User as UserIcon, Settings, Shield, Upload, DollarSign, 
  Search, Bell, PlusCircle, CheckCircle, Clock, Loader2, FileText, AlertCircle,
  ChevronDown, X, ChevronRight, ChevronLeft, Image as ImageIcon, Copy, Bookmark, Edit3, Download, Check, CheckSquare, Square, LogOut,
  MoreVertical, ThumbsUp, MapPin, ListChecks, ArrowLeft, Trash2, Calendar as CalendarIcon, Video, Mic, Paperclip, MessageSquare, Users, Eye, EyeOff, UserPlus, UserCheck, Lock, HandHeart, Camera, Link as LinkIcon, Database, HardDriveDownload, HardDriveUpload, Menu, Globe, BookOpen, Highlighter, PenTool, Hash, Layout, Plus, Save, Sparkles, Wand2, RefreshCw, Home, XCircle, Mail, FileWarning, Scale,
  Bold, Italic, Underline, List, ListOrdered, AlignLeft, AlignCenter, AlignRight, Heading1, Heading2, Heading3, Code, Type, Quote, Filter, CheckCheck, Share, ExternalLink, CalendarPlus,
  Trophy, BookmarkCheck, Star, Feather
} from 'lucide-react';
import { toPng } from 'html-to-image';
import { GoogleGenAI } from "@google/genai";
import { AppView, Post, Product, User, BibleUploadFormat, UserBibleData, Community, PrivacyLevel, Comment, Article, StaticPage, PostCategory, Task, RecurrenceType } from '../types';
import { uploadToBunny } from '../services/bunny';

// ============================================================================
// COMPONENTES COMPARTILHADOS (UI KITS)
// ============================================================================

const Card: React.FC<React.HTMLAttributes<HTMLDivElement> & { children?: React.ReactNode; className?: string }> = ({ children, className = "", ...props }) => (
  <div className={`bg-crentify-card rounded-2xl shadow-lg border border-white/5 overflow-hidden ${className}`} {...props}>
    {children}
  </div>
);

export const Button = ({ onClick, children, variant = 'primary', className = "", disabled = false, type = "button" }: any) => {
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
      type={type}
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
  "Mateus", "Marcos", "Lucas", "João", "Atos", "Romanos", "1 Coríntios", "2 Coríntios", "Gálatas", "Efésios", "Filipenses", "Colossenses", "1 Tessalonicenses", "2 Tessalonicenses", "1 Timóteo", "2 Timóteo", "Tito", "Filemom", "Hebreus", "Tiago", "1 Pedro", "2 Pedro", "1 João", "2 João", "3 João", "Judas", "Apocalipse"
];

export const BibleReader: React.FC<{
  data: BibleUploadFormat;
  isLoading: boolean;
  user: User;
  onUpdateUser: (u: User) => void;
  onShareToFeed: (content: string, imageUrl?: string) => void;
}> = ({ data, isLoading, user, onUpdateUser, onShareToFeed }) => {
  const [viewState, setViewState] = useState<'LIST' | 'READING'>('LIST');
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

  const booksByTestament = useMemo(() => {
    if (!data?.books) return { ot: [], nt: [] };
    const filtered = data.books.filter(b => b.name.toLowerCase().includes(searchTerm.toLowerCase()));
    const ntStartIdx = BIBLE_ORDER.indexOf("Mateus");
    const ot = filtered.filter(b => BIBLE_ORDER.indexOf(b.name) < ntStartIdx || ntStartIdx === -1);
    const nt = filtered.filter(b => BIBLE_ORDER.indexOf(b.name) >= ntStartIdx && ntStartIdx !== -1);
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

  const getBookProgress = (book: any) => {
    const total = book.chapters.length;
    const read = book.chapters.filter((c: any) => readChapters.includes(getChapterKey(book.name, c.number))).length;
    return Math.round((read / total) * 100);
  };

  if (isLoading) return <div className="p-20 text-center"><Loader2 className="animate-spin mx-auto text-crentify-gold"/></div>;

  return (
    <div className="h-full flex flex-col bg-crentify-bg pb-24 overflow-hidden">
      {viewState === 'LIST' ? (
        <div className="flex-1 flex flex-col p-6 overflow-y-auto no-scrollbar">
          <div className="flex flex-col gap-6 mb-8">
            <h2 className="text-3xl font-serif font-bold text-crentify-gold">Escrituras Sagradas</h2>
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30 w-5 h-5" />
              <input 
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                placeholder="Pesquisar livro..." 
                className="w-full bg-black/30 border border-white/10 rounded-2xl py-5 pl-12 pr-4 text-sm outline-none focus:border-crentify-gold transition-all"
              />
            </div>
          </div>

          <div className="space-y-10">
            {booksByTestament.ot.length > 0 && (
              <section>
                <h3 className="text-[10px] font-bold text-crentify-gold uppercase tracking-[.4em] mb-4 flex items-center gap-4">
                   Antigo Testamento <div className="h-px bg-crentify-gold/20 flex-1" />
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {booksByTestament.ot.map(book => {
                    const prog = getBookProgress(book);
                    return (
                      <button key={book.name} onClick={() => { setSelectedBookIndex(data.books.indexOf(book)); setViewState('READING'); setSelectedChapterIndex(0); }} className="bg-crentify-card/50 border border-white/5 p-5 rounded-2xl hover:bg-white/5 transition-all text-left flex justify-between items-center group">
                        <div className="flex-1">
                          <p className="font-bold text-base mb-2">{book.name}</p>
                          <div className="flex items-center gap-3">
                            <div className="flex-1 h-1 bg-white/5 rounded-full overflow-hidden">
                              <div className="h-full bg-crentify-gold" style={{ width: `${prog}%` }} />
                            </div>
                            <span className="text-[10px] font-bold text-white/30">{prog}%</span>
                          </div>
                        </div>
                        <ChevronRight className="w-5 h-5 text-white/20 group-hover:text-crentify-gold transition-colors" />
                      </button>
                    );
                  })}
                </div>
              </section>
            )}

            {booksByTestament.nt.length > 0 && (
              <section>
                <h3 className="text-[10px] font-bold text-crentify-accent uppercase tracking-[.4em] mb-4 flex items-center gap-4">
                   Novo Testamento <div className="h-px bg-crentify-accent/20 flex-1" />
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {booksByTestament.nt.map(book => {
                    const prog = getBookProgress(book);
                    return (
                      <button key={book.name} onClick={() => { setSelectedBookIndex(data.books.indexOf(book)); setViewState('READING'); setSelectedChapterIndex(0); }} className="bg-crentify-card/50 border border-white/5 p-5 rounded-2xl hover:bg-white/5 transition-all text-left flex justify-between items-center group">
                        <div className="flex-1">
                          <p className="font-bold text-base mb-2">{book.name}</p>
                          <div className="flex items-center gap-3">
                            <div className="flex-1 h-1 bg-white/5 rounded-full overflow-hidden">
                              <div className="h-full bg-crentify-accent" style={{ width: `${prog}%` }} />
                            </div>
                            <span className="text-[10px] font-bold text-white/30">{prog}%</span>
                          </div>
                        </div>
                        <ChevronRight className="w-5 h-5 text-white/20 group-hover:text-crentify-accent transition-colors" />
                      </button>
                    );
                  })}
                </div>
              </section>
            )}
          </div>
        </div>
      ) : (
        <div className="flex flex-col h-full bg-crentify-bg">
          <div className="p-4 border-b border-white/10 bg-crentify-card/90 backdrop-blur sticky top-0 z-40 flex items-center gap-3">
            <button onClick={() => setViewState('LIST')} className="p-2 hover:bg-white/5 rounded-xl"><ChevronLeft className="w-6 h-6" /></button>
            <div className="flex-1 overflow-hidden">
              <h2 className="font-serif font-bold text-lg text-crentify-gold truncate">{currentBook.name} {currentChapter.number}</h2>
            </div>
            
            <div className="flex gap-2">
              <select 
                value={selectedChapterIndex} 
                onChange={e => setSelectedChapterIndex(Number(e.target.value))}
                className="bg-black/50 border border-white/10 p-2 rounded-xl text-xs font-bold outline-none"
              >
                {currentBook.chapters.map((c, i) => (
                  <option key={i} value={i}>
                    Cap. {c.number} {readChapters.includes(getChapterKey(currentBook.name, c.number)) ? '✓' : ''}
                  </option>
                ))}
              </select>
              <button 
                onClick={() => toggleRead(currentBook.name, currentChapter.number)}
                className={`px-4 rounded-xl font-bold text-[10px] uppercase tracking-widest border transition-all ${readChapters.includes(getChapterKey(currentBook.name, currentChapter.number)) ? 'bg-emerald-500/20 border-emerald-500 text-emerald-400' : 'bg-crentify-gold/10 border-crentify-gold/30 text-crentify-gold'}`}
              >
                {readChapters.includes(getChapterKey(currentBook.name, currentChapter.number)) ? '✓ Lido' : 'Lido?'}
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-6 md:p-12 no-scrollbar">
            <div className="max-w-2xl mx-auto space-y-10 pb-32">
              <h1 className="text-4xl font-serif font-bold text-center mb-16 text-crentify-gold">{currentBook.name} {currentChapter.number}</h1>
              
              <div className="space-y-6">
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
                      <div className="flex items-start gap-4">
                        <span className="text-crentify-gold/40 text-xs font-bold mt-1.5">{v.number}</span>
                        <div className="flex-1">
                          <p className="text-xl text-white/90 leading-relaxed font-light">{v.text}</p>
                          {(isFav || hasNote) && (
                            <div className="flex gap-2 mt-2">
                               {isFav && <Star className="w-3 h-3 text-crentify-gold fill-current" />}
                               {hasNote && <Edit3 className="w-3 h-3 text-crentify-accent" />}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="flex items-center justify-between gap-4 pt-16 border-t border-white/5">
                <button onClick={prevChapter} className="flex-1 flex items-center justify-center gap-2 p-5 rounded-2xl bg-white/5 hover:bg-white/10 transition-all font-bold text-xs uppercase tracking-widest"><ChevronLeft className="w-5 h-5"/> Anterior</button>
                <button onClick={nextChapter} className="flex-1 flex items-center justify-center gap-2 p-5 rounded-2xl bg-crentify-primary hover:brightness-110 transition-all font-bold text-xs uppercase tracking-widest shadow-xl">Próximo <ChevronRight className="w-5 h-5"/></button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal Versículo (Restauração) */}
      {activeVerse && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
           <div className="bg-crentify-card w-full max-w-xl rounded-[2.5rem] border border-white/10 overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
              <div className="p-6 border-b border-white/10 flex justify-between items-center bg-black/20">
                 <h3 className="font-serif font-bold text-crentify-gold text-lg">{currentBook.name} {currentChapter.number}:{activeVerse.number}</h3>
                 <button onClick={() => setActiveVerse(null)} className="p-2 bg-white/5 rounded-full hover:bg-white/10"><X/></button>
              </div>
              <div className="p-8 overflow-y-auto no-scrollbar space-y-8">
                 <div ref={shareRef} className="aspect-square bg-gradient-to-br from-crentify-bg to-crentify-primary p-12 flex flex-col justify-center items-center text-center rounded-[3rem] relative overflow-hidden shadow-2xl border border-white/5">
                    <p className="text-xl md:text-2xl font-serif italic mb-8 leading-relaxed text-white">"{activeVerse.text}"</p>
                    <div className="font-bold text-crentify-gold uppercase tracking-[.4em] text-[10px] bg-black/30 px-6 py-2 rounded-full border border-crentify-gold/20">{currentBook.name} {currentChapter.number}:{activeVerse.number}</div>
                    <div className="mt-8 text-[7px] opacity-20 font-bold uppercase tracking-[.6em]">CRENTIFY APP</div>
                 </div>

                 <div className="grid grid-cols-2 gap-3">
                    <button 
                      onClick={() => toggleFavorite(getVerseKey(currentBook.name, currentChapter.number, activeVerse.number))} 
                      className={`flex items-center justify-center gap-2 p-4 rounded-2xl font-bold text-[10px] uppercase tracking-widest border transition-all ${favorites.includes(getVerseKey(currentBook.name, currentChapter.number, activeVerse.number)) ? 'bg-crentify-gold text-crentify-bg border-crentify-gold' : 'bg-white/5 border-white/10 text-white/40 hover:bg-white/10'}`}
                    >
                      <Star className={`w-5 h-5 ${favorites.includes(getVerseKey(currentBook.name, currentChapter.number, activeVerse.number)) ? 'fill-current' : ''}`} /> Favoritar
                    </button>
                    <button onClick={() => { onShareToFeed(`${currentBook.name} ${currentChapter.number}:${activeVerse.number}\n\n"${activeVerse.text}"`, ''); setActiveVerse(null); }} className="flex items-center justify-center gap-2 p-4 rounded-2xl bg-crentify-primary text-white font-bold text-[10px] uppercase tracking-widest transition-all">
                      <Feather className="w-5 h-5" /> Feed
                    </button>
                 </div>

                 <div className="space-y-4 pt-4 border-t border-white/5">
                    <label className="text-[10px] font-bold uppercase text-white/30 tracking-widest block">Minhas Anotações</label>
                    <textarea 
                      value={verseNote}
                      onChange={e => setVerseNote(e.target.value)}
                      placeholder="No que este versículo falou ao seu coração hoje?..."
                      className="w-full bg-black/40 border border-white/10 rounded-2xl p-6 text-sm outline-none focus:border-crentify-gold min-h-[140px] resize-none text-white/80"
                    />
                    <Button onClick={saveNote} className="w-full py-4 text-xs shadow-xl">Salvar Anotação</Button>
                 </div>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

// ============================================================================
// PERFIL DO USUÁRIO - RESTAURAÇÃO DE ABAS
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
    <div className="pb-32 bg-crentify-bg min-h-full">
      <div className="h-64 bg-gradient-to-br from-crentify-primary/50 to-crentify-accent/50 relative">
        <div className="absolute inset-0 bg-black/30" />
        <div className="absolute -bottom-20 left-8 md:left-12 flex items-end gap-8">
          <div className="relative group">
            <img src={user.avatar || 'https://ui-avatars.com/api/?name=User'} className="w-40 h-40 rounded-[4rem] border-8 border-crentify-bg object-cover shadow-2xl" alt={user.name} />
          </div>
          <div className="mb-8 hidden md:block">
            <h2 className="text-4xl font-serif font-bold text-white drop-shadow-2xl">{user.name}</h2>
            <p className="text-white/50 font-bold uppercase tracking-[.4em] text-[11px] mt-2">Guerreiro do Reino • Membro 2024</p>
          </div>
        </div>
      </div>

      <div className="mt-24 px-8 md:px-12">
        <div className="md:hidden mb-12">
           <h2 className="text-4xl font-serif font-bold text-white">{user.name}</h2>
           <p className="text-white/40 font-bold uppercase tracking-[.3em] text-[11px] mt-2">Membro desde 2024</p>
        </div>

        <div className="flex flex-wrap gap-4 mb-14 pb-12 border-b border-white/5">
           <Button variant="secondary" className="px-8 rounded-[2rem]" onClick={() => onViewChange(AppView.ADMIN_EDITORIAL)}><Settings className="w-4 h-4"/> Editar Perfil</Button>
           <Button variant="danger" className="px-8 rounded-[2rem]" onClick={onLogout}><LogOut className="w-4 h-4"/> Sair</Button>
        </div>

        <div className="flex bg-black/20 p-1.5 rounded-[3rem] border border-white/5 mb-10">
           <button 
             onClick={() => setActiveTab('POSTS')} 
             className={`flex-1 py-4 flex items-center justify-center gap-3 rounded-[2.5rem] text-[10px] font-bold uppercase tracking-widest transition-all ${activeTab === 'POSTS' ? 'bg-crentify-primary text-white shadow-xl' : 'text-white/30 hover:text-white/60'}`}
           >
             <Layout className="w-5 h-5" /> Posts
           </button>
           <button 
             onClick={() => setActiveTab('FAVORITES')} 
             className={`flex-1 py-4 flex items-center justify-center gap-3 rounded-[2.5rem] text-[10px] font-bold uppercase tracking-widest transition-all ${activeTab === 'FAVORITES' ? 'bg-crentify-gold text-crentify-bg shadow-xl' : 'text-white/30 hover:text-white/60'}`}
           >
             <Star className="w-5 h-5" /> Favoritos
           </button>
           <button 
             onClick={() => setActiveTab('NOTES')} 
             className={`flex-1 py-4 flex items-center justify-center gap-3 rounded-[2.5rem] text-[10px] font-bold uppercase tracking-widest transition-all ${activeTab === 'NOTES' ? 'bg-crentify-accent text-white shadow-xl' : 'text-white/30 hover:text-white/60'}`}
           >
             <Edit3 className="w-5 h-5" /> Notas
           </button>
        </div>

        <div className="space-y-10 animate-in fade-in duration-700">
           {activeTab === 'POSTS' && (
             <div className="grid grid-cols-1 gap-8">
               {myPosts.length === 0 ? (
                 <div className="text-center py-20 bg-white/5 rounded-[3rem] border border-dashed border-white/10 italic text-white/30">Nenhuma publicação ainda.</div>
               ) : (
                 myPosts.map(p => <PostCard key={p.id} post={p} onUserClick={()=>{}} onSaveToCalendar={onSaveToCalendar} />)
               )}
             </div>
           )}
           
           {activeTab === 'FAVORITES' && (
             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {bibleData.favorites.length === 0 ? (
                  <div className="col-span-full text-center py-20 bg-white/5 rounded-[3rem] border border-dashed border-white/10 italic text-white/30">Nenhum versículo favoritado.</div>
                ) : (
                  bibleData.favorites.map(fav => (
                    <Card key={fav} className="p-8 bg-crentify-gold/5 border-crentify-gold/20 hover:bg-crentify-gold/10 transition-all cursor-pointer group shadow-2xl">
                       <div className="flex justify-between items-center mb-6">
                          <span className="text-crentify-gold text-[10px] font-bold uppercase tracking-widest bg-crentify-gold/10 px-4 py-2 rounded-full">{fav.replace(/_/g, ' ')}</span>
                          <Star className="w-5 h-5 text-crentify-gold fill-current" />
                       </div>
                       <p className="text-white/60 text-base italic font-serif leading-relaxed line-clamp-4">Toque para ver na Bíblia.</p>
                    </Card>
                  ))
                )}
             </div>
           )}
           
           {activeTab === 'NOTES' && (
             <div className="space-y-6">
                {Object.keys(bibleData.notes).length === 0 ? (
                  <div className="text-center py-20 bg-white/5 rounded-[3rem] border border-dashed border-white/10 italic text-white/30">Sua caderneta está vazia.</div>
                ) : (
                  Object.entries(bibleData.notes).map(([key, val]) => (
                    <Card key={key} className="p-10 bg-black/40 border-white/5 shadow-2xl relative overflow-hidden">
                       <p className="text-[10px] font-bold text-crentify-accent uppercase tracking-[.5em] mb-4">{key.replace(/_/g, ' ')}</p>
                       <p className="text-white/90 font-serif text-xl leading-relaxed italic border-l-4 border-crentify-accent/20 pl-8">"{val}"</p>
                    </Card>
                  ))
                )}
             </div>
           )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// OUTROS COMPONENTES
// ============================================================================

export const PostCard: React.FC<{ 
  post: Post; 
  onUserClick: (u: User) => void;
  onSaveToCalendar: (post: Post) => void;
}> = ({ post, onUserClick, onSaveToCalendar }) => {
  const [isAmended, setIsAmended] = useState(false);
  const [showComments, setShowComments] = useState(false);

  return (
    <Card className={`p-6 border border-white/5 ${post.category === 'ORACAO' ? 'bg-pink-500/5 border-l-4 border-l-pink-500 shadow-pink-900/10' : 'bg-crentify-card/50'}`}>
        <div className="flex gap-4 mb-5 cursor-pointer" onClick={() => onUserClick(post.author)}>
            <img src={post.author.avatar || 'https://ui-avatars.com/api/?name=User'} className="w-12 h-12 rounded-2xl bg-white/10 object-cover border border-white/10 shadow-lg" />
            <div><p className="font-bold text-base text-white">{post.author.name}</p><div className="flex items-center gap-2 text-[10px] text-white/40 uppercase tracking-widest"><span>{post.timestamp}</span>{post.category && (<><span className="mx-1">•</span><span className="text-crentify-gold font-bold">{post.category}</span></>)}</div></div>
        </div>
        <p className="mb-5 text-base leading-relaxed text-white/90 whitespace-pre-wrap font-light">{post.content}</p>
        {post.mediaUrl && post.mediaType && (<FeedMedia type={post.mediaType} url={post.mediaUrl} fileName={post.fileName} />)}
        <div className="flex items-center gap-4 text-white/60 text-xs mt-6 pt-5 border-t border-white/5">
            <button onClick={() => setIsAmended(!isAmended)} className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl transition-all ${isAmended ? 'bg-crentify-gold/20 text-crentify-gold shadow-lg shadow-crentify-gold/10' : 'hover:bg-white/5'}`}><HandHeart className={`w-5 h-5 ${isAmended ? 'fill-current' : ''}`} /><span className="font-bold">Amém</span><span className="opacity-50">{post.likes + (isAmended ? 1 : 0)}</span></button>
            <button onClick={() => setShowComments(!showComments)} className="flex items-center gap-2 px-4 py-2.5 rounded-2xl hover:bg-white/5 transition-all"><MessageCircle className="w-5 h-5" /><span className="font-bold">Comentar</span><span className="opacity-50">{post.comments}</span></button>
            <button onClick={() => onSaveToCalendar(post)} className="flex items-center gap-2 px-4 py-2.5 rounded-2xl hover:bg-crentify-gold/10 hover:text-crentify-gold transition-all"><CalendarPlus className="w-5 h-5" /><span className="font-bold">Agendar</span></button>
            <button className="flex items-center gap-2 px-4 py-2.5 rounded-2xl hover:bg-white/5 transition-all ml-auto"><Share2 className="w-5 h-5" /></button>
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
    <div className="pb-32 max-w-4xl mx-auto px-4 md:px-0">
      <div className="p-6 md:p-10 flex items-center justify-between">
         <div className="flex items-center gap-4">
            {appLogo && <img src={appLogo} alt="Logo" className="h-12 w-auto object-contain drop-shadow-lg" />}
            <h1 className="text-3xl font-serif font-bold text-crentify-gold">Crentify</h1>
         </div>
         <button className="p-3 bg-white/5 rounded-2xl hover:bg-white/10 transition-all"><Bell className="w-6 h-6"/></button>
      </div>
      
      <div className="bg-gradient-to-br from-crentify-primary via-crentify-bg to-crentify-accent p-10 text-white relative overflow-hidden rounded-[3rem] shadow-3xl mb-12 border border-white/10 mx-4 md:mx-0">
         <Quote className="absolute -top-10 -right-10 p-4 opacity-5 w-64 h-64 rotate-12" />
         <div className="relative z-10 space-y-6">
            <div className="flex items-center gap-3"><div className="h-1 w-8 bg-crentify-gold rounded-full"/><span className="text-[10px] font-bold uppercase tracking-[.3em] text-crentify-gold">Versículo do Dia</span></div>
            <h2 className="text-3xl md:text-5xl font-serif font-bold italic leading-tight drop-shadow-xl">"Tudo posso naquele que me fortalece."</h2>
            <div className="text-right text-white/60 font-bold text-xs uppercase tracking-[.4em]">— Filipenses 4:13</div>
         </div>
      </div>

      <div className="grid grid-cols-4 gap-4 px-4 md:px-0 mb-14">
         <button onClick={() => onViewChange(AppView.BIBLE)} className="flex flex-col items-center gap-3 group"><div className="w-16 h-16 rounded-3xl bg-crentify-card border border-white/5 flex items-center justify-center text-crentify-gold shadow-2xl group-active:scale-90 transition-all"><BookOpen className="w-7 h-7" /></div><span className="text-[10px] font-bold text-white/40 uppercase tracking-widest">Bíblia</span></button>
         <button onClick={() => onViewChange(AppView.PRAYER)} className="flex flex-col items-center gap-3 group"><div className="w-16 h-16 rounded-3xl bg-crentify-card border border-white/5 flex items-center justify-center text-pink-400 shadow-2xl group-active:scale-90 transition-all"><Heart className="w-7 h-7" /></div><span className="text-[10px] font-bold text-white/40 uppercase tracking-widest">Oração</span></button>
         <button onClick={() => onViewChange(AppView.TASKS)} className="flex flex-col items-center gap-3 group"><div className="w-16 h-16 rounded-3xl bg-crentify-card border border-white/5 flex items-center justify-center text-emerald-400 shadow-2xl group-active:scale-90 transition-all"><ListChecks className="w-7 h-7" /></div><span className="text-[10px] font-bold text-white/40 uppercase tracking-widest">Tarefas</span></button>
         <button onClick={onPostCreateTrigger} className="flex flex-col items-center gap-3 group"><div className="w-16 h-16 rounded-3xl bg-gradient-to-br from-crentify-primary to-crentify-accent flex items-center justify-center text-white shadow-2xl group-active:scale-90 transition-all shadow-crentify-primary/40"><Plus className="w-9 h-9" /></div><span className="text-[10px] font-bold text-white/40 uppercase tracking-widest">Postar</span></button>
      </div>

      <div className="space-y-8 px-4 md:px-0">{posts.map(post => (<PostCard key={post.id} post={post} onUserClick={onUserClick} onSaveToCalendar={onSaveToCalendar} />))}</div>
    </div>
  );
};

export const Marketplace: React.FC = () => (
  <div className="p-10 text-center">
    <ShoppingBag className="w-20 h-20 mx-auto mb-6 text-crentify-gold opacity-10" /><h2 className="text-3xl font-serif font-bold mb-4">Marketplace Cristão</h2><p className="text-white/40 max-w-md mx-auto">Em breve: Produtos edificantes para sua vida.</p>
  </div>
);

export const AdminPanel: React.FC<any> = ({ currentUser }) => (
  <div className="p-10"><h2 className="text-3xl font-serif font-bold mb-10 text-crentify-gold">Gestão</h2><div className="bg-crentify-card p-10 rounded-[3rem] border border-white/10 shadow-3xl"><p className="mb-8 text-white/60">Painel do Administrador.</p></div></div>
);

export const EditorialPanel: React.FC<any> = ({ articles, staticPages }) => (
  <div className="p-10"><h2 className="text-3xl font-serif font-bold mb-10">Editorial</h2><div className="grid grid-cols-1 md:grid-cols-2 gap-8"><Card className="p-10 bg-black/20"><div className="flex items-center gap-4 mb-6"><div className="p-3 bg-crentify-gold/10 rounded-2xl text-crentify-gold"><FileText className="w-8 h-8"/></div><h3 className="text-xl font-bold font-serif">Artigos</h3></div></Card></div></div>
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
    <div className="p-6 md:p-12 pb-32 max-w-3xl mx-auto">
      <div className="mb-12">
        <h2 className="text-4xl font-serif font-bold text-white mb-4">Sala de Oração</h2>
      </div>
      
      <Card className="p-8 mb-12 bg-pink-500/5 border-pink-500/20 shadow-2xl rounded-[2.5rem]">
        <textarea 
          value={newRequest}
          onChange={e => setNewRequest(e.target.value)}
          className="w-full bg-black/30 border border-white/5 rounded-[1.5rem] p-6 text-base min-h-[160px] outline-none focus:border-pink-500 transition-all text-white placeholder:text-white/10 resize-none"
          placeholder="Seu pedido de oração..."
        />
        <div className="flex justify-end mt-6">
          <Button variant="prayer" onClick={handleSubmit}>
            <Heart className="w-5 h-5" /> Enviar Pedido
          </Button>
        </div>
      </Card>

      <div className="space-y-10">
        {prayerPosts.map(post => (
          <PostCard key={post.id} post={post} onUserClick={() => {}} onSaveToCalendar={() => {}} />
        ))}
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

    // Verificar tamanho: 500MB para admins, 150MB para usuários normais
    const maxSizeMB = user.isAdmin ? 500 : 150;
    if (file.size > maxSizeMB * 1024 * 1024) {
      alert(`O arquivo excede o seu limite de ${maxSizeMB}MB.`);
      return;
    }

    setMediaFile(file);
    setMediaType(type);
    setMediaPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async () => {
    if (!content.trim() && !mediaFile) return;
    setIsUploading(true);
    
    let finalMediaUrl = undefined;
    if (mediaFile) {
        try {
          // Se for admin e o arquivo for grande, ou se for vídeo/áudio, usa Bunny.net
          if (user.isAdmin || mediaFile.size > 5 * 1024 * 1024) {
            finalMediaUrl = await uploadToBunny(mediaFile);
          } else {
            // Caso contrário, fallback para Base64 (simplificação para este protótipo)
            const reader = new FileReader();
            finalMediaUrl = await new Promise<string>((resolve) => {
              reader.onloadend = () => resolve(reader.result as string);
              reader.readAsDataURL(mediaFile);
            });
          }
        } catch (err) {
          console.error(err);
          alert("Erro ao subir arquivo para Bunny.net. Verifique a chave de API.");
          setIsUploading(false);
          return;
        }
    }
    
    onPostCreate({ author: user, content, mediaUrl: finalMediaUrl, mediaType, category, fileName: mediaFile?.name });
    setIsUploading(false);
    onClose();
    setContent('');
    setMediaPreview(null);
    setMediaFile(null);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
      <div className="bg-crentify-card w-full max-w-2xl rounded-[3rem] border border-white/10 overflow-hidden flex flex-col max-h-[90vh] shadow-3xl">
        <div className="p-8 border-b border-white/10 flex justify-between items-center bg-black/20">
          <h3 className="font-bold text-xl">Novo Post</h3>
          <button onClick={onClose} className="p-2 bg-white/5 rounded-full"><X/></button>
        </div>
        <div className="p-8 overflow-y-auto no-scrollbar">
          <textarea className="w-full bg-transparent text-xl font-light outline-none min-h-[200px] leading-relaxed" placeholder="O que Deus colocou em seu coração?" value={content} onChange={e => setContent(e.target.value)} />
          {mediaPreview && (
            <div className="mt-6 relative rounded-2xl overflow-hidden">
               <FeedMedia type={mediaType!} url={mediaPreview} />
               <button onClick={() => {setMediaPreview(null); setMediaFile(null);}} className="absolute top-4 right-4 bg-red-500 text-white p-2 rounded-full shadow-2xl"><X className="w-4 h-4"/></button>
            </div>
          )}
        </div>
        <div className="p-8 border-t border-white/10 bg-black/30 flex gap-4">
           <label className="flex-1 flex items-center justify-center gap-3 p-4 bg-white/5 rounded-2xl border border-white/5 cursor-pointer hover:bg-white/10"><ImageIcon className="w-5 h-5"/><input type="file" className="hidden" accept="image/*" onChange={e => handleFileChange(e, 'image')} /></label>
           <label className="flex-1 flex items-center justify-center gap-3 p-4 bg-white/5 rounded-2xl border border-white/5 cursor-pointer hover:bg-white/10"><Video className="w-5 h-5"/><input type="file" className="hidden" accept="video/*" onChange={e => handleFileChange(e, 'video')} /></label>
           <label className="flex-1 flex items-center justify-center gap-3 p-4 bg-white/5 rounded-2xl border border-white/5 cursor-pointer hover:bg-white/10"><Mic className="w-5 h-5"/><input type="file" className="hidden" accept="audio/*" onChange={e => handleFileChange(e, 'audio')} /></label>
           <Button onClick={handleSubmit} disabled={isUploading} className="flex-[2] py-4 rounded-2xl text-base">{isUploading ? <Loader2 className="animate-spin w-6 h-6"/> : "Publicar"}</Button>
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
    <div className="p-8 md:p-12 max-w-4xl mx-auto pb-32">
      <div className="flex justify-between items-center mb-12">
        <h2 className="text-4xl font-serif font-bold text-white">Minha Agenda</h2>
        <Button onClick={() => setIsAdding(true)}><Plus className="w-5 h-5"/> Novo</Button>
      </div>
      
      <input type="date" value={selectedDate} onChange={e => setSelectedDate(e.target.value)} className="w-full bg-black/40 border border-white/10 p-5 rounded-2xl outline-none mb-12 text-sm uppercase tracking-widest" />

      <div className="space-y-4">
        {filteredTasks.map(t => (
          <div key={t.id} className={`flex items-center gap-5 p-6 rounded-[1.5rem] border transition-all ${t.isDone ? 'bg-emerald-500/5 border-emerald-500/20 opacity-50' : 'bg-crentify-card border-white/5 shadow-xl'}`}>
            <button onClick={() => onToggleTask(t.id)} className={`w-8 h-8 rounded-xl flex items-center justify-center transition-all ${t.isDone ? 'bg-emerald-500 text-white' : 'bg-white/5'}`}>{t.isDone && <Check className="w-5 h-5"/>}</button>
            <div className="flex-1"><h4 className={`font-bold text-lg`}>{t.title}</h4></div>
            <button onClick={() => onDeleteTask(t.id)} className="text-red-500/50 hover:text-red-500"><Trash2 className="w-5 h-5"/></button>
          </div>
        ))}
      </div>

      {isAdding && (
         <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/90 backdrop-blur-lg">
            <Card className="w-full max-w-lg p-10 rounded-[3rem] border border-white/10 shadow-3xl">
               <h3 className="text-2xl font-serif font-bold mb-8">Novo Compromisso</h3>
               <input value={newTask.title} onChange={e => setNewTask({...newTask, title: e.target.value})} className="w-full bg-black/40 border border-white/10 p-5 rounded-2xl outline-none mb-4" placeholder="Título..." />
               <Button onClick={handleSubmit} className="w-full py-5 text-base">Agendar</Button>
               <button onClick={() => setIsAdding(false)} className="w-full mt-4 text-xs opacity-30">Cancelar</button>
            </Card>
         </div>
      )}
    </div>
  );
};

export const PublicBibleView: React.FC<any> = ({ data, isLoading, onBack, onLoginClick }) => (
  <div className="min-h-screen flex flex-col bg-crentify-bg">
    <div className="p-6 border-b border-white/10 flex justify-between items-center">
       <button onClick={onBack} className="flex items-center gap-3"><ArrowLeft className="w-5 h-5"/> Retornar</button>
       <Button onClick={onLoginClick}>Entrar</Button>
    </div>
    <div className="p-20 text-center">Para utilizar progresso e notas, realize o login.</div>
  </div>
);

export const PublicLanding: React.FC<any> = ({ onLoginClick, onReadArticle, onOpenPublicBible, onNavigate, articles, appLogo }) => (
  <div className="min-h-screen bg-crentify-bg flex flex-col">
     <div className="p-10 max-w-5xl mx-auto text-center py-24 space-y-12">
        {appLogo && <img src={appLogo} className="h-28 mx-auto mb-8" alt="Logo" />}
        <h1 className="text-7xl font-serif font-bold text-crentify-gold mb-8">Crentify</h1>
        <p className="text-2xl text-white/60 mb-12 max-w-2xl mx-auto">Conectando o corpo de Cristo através da tecnologia.</p>
        <div className="flex justify-center gap-6">
           <Button onClick={onLoginClick} className="px-14 py-6 text-xl rounded-[2.5rem]">Entrar</Button>
           <Button variant="outline" onClick={onOpenPublicBible} className="px-14 py-6 text-xl rounded-[2.5rem]">Ler a Bíblia</Button>
        </div>
     </div>
  </div>
);

export const PublicStaticPage: React.FC<any> = ({ title, icon: Icon, onBack, onLoginClick, content }) => (
    <div className="min-h-screen bg-crentify-bg text-white flex flex-col">
      <header className="p-6 border-b border-white/10 flex justify-between items-center"><button onClick={onBack}><ArrowLeft/></button></header>
      <div className="max-w-4xl mx-auto p-12"><h1 className="text-5xl font-serif font-bold mb-10">{title}</h1><div className="prose prose-invert prose-lg" dangerouslySetInnerHTML={{ __html: content }} /></div>
    </div>
);

export const ArticleReader: React.FC<any> = ({ article, onBack, onLoginClick }) => (
  <div className="min-h-screen bg-crentify-bg flex flex-col">
    <header className="p-6 border-b border-white/5 sticky top-0 bg-crentify-bg/95 backdrop-blur-xl z-50 flex items-center justify-between">
       <button onClick={onBack} className="flex items-center gap-3"><ArrowLeft className="w-5 h-5"/> Voltar</button>
       <Button onClick={onLoginClick} variant="outline">Login</Button>
    </header>
    <div className="flex-1 overflow-y-auto">
       <div className="max-w-4xl mx-auto py-20 px-8">
          <img src={article.imageUrl} className="w-full h-80 object-cover rounded-[3rem] mb-12" alt={article.title} />
          <h1 className="text-5xl font-serif font-bold mb-8">{article.title}</h1>
          <div className="prose prose-invert prose-xl" dangerouslySetInnerHTML={{ __html: article.content }} />
       </div>
    </div>
  </div>
);
