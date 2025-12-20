
import React, { useState, useEffect, useRef } from 'react';
import { 
  Heart, MessageCircle, Share2, Book, Send, ShoppingBag, 
  User as UserIcon, Settings, Shield, Upload, DollarSign, 
  Search, Bell, PlusCircle, CheckCircle, Clock, Loader2, FileText, AlertCircle,
  ChevronDown, X, ChevronRight, ChevronLeft, Image as ImageIcon, Copy, Bookmark, Edit3, Download, Check, CheckSquare, Square, LogOut,
  MoreVertical, ThumbsUp, MapPin, ListChecks, ArrowLeft, Trash2, Calendar as CalendarIcon, Video, Mic, Paperclip, MessageSquare, Users, Eye, EyeOff, UserPlus, UserCheck, Lock, HandHeart, Camera, Link as LinkIcon, Database, HardDriveDownload, HardDriveUpload, Menu, Globe, BookOpen, Highlighter, PenTool, Hash, Layout, Plus, Save, Sparkles, Wand2, RefreshCw, Home, XCircle, Mail, FileWarning, Scale,
  Bold, Italic, Underline, List, ListOrdered, AlignLeft, AlignCenter, AlignRight, Heading1, Heading2, Heading3, Code, Type, Quote, Filter, CheckCheck, Share, ExternalLink, CalendarPlus,
  Trophy, BookmarkCheck
} from 'lucide-react';
import { toPng } from 'html-to-image';
import { GoogleGenAI } from "@google/genai";
import { AppView, Post, Product, User, BibleUploadFormat, UserBibleData, Community, PrivacyLevel, Comment, Article, StaticPage, PostCategory, Task, RecurrenceType } from '../types';
import { INITIAL_POSTS, INITIAL_PRODUCTS, INITIAL_PRAYERS, GENESIS_SAMPLE, ADMIN_EMAILS, INITIAL_ARTICLES, INITIAL_STATIC_PAGES } from '../mockData';
import { parseBibleCSV, normalizeBibleJSON } from '../utils/bibleParsers';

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
// BÍBLIA READER (LOGGED IN) - RESTAURAÇÃO DE GESTÃO DE LEITURA
// ============================================================================

export const BibleReader: React.FC<{
  data: BibleUploadFormat;
  isLoading: boolean;
  user: User;
  onUpdateUser: (u: User) => void;
  onShareToFeed: (content: string, imageUrl?: string) => void;
}> = ({ data, isLoading, user, onUpdateUser, onShareToFeed }) => {
  const [selectedBook, setSelectedBook] = useState(0);
  const [selectedChapter, setSelectedChapter] = useState(0);
  const [showReadingStats, setShowReadingStats] = useState(false);
  const [activeVerse, setActiveVerse] = useState<{number: number, text: string} | null>(null);
  const [verseNote, setVerseNote] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const shareRef = useRef<HTMLDivElement>(null);

  if (isLoading) return <div className="p-10 text-center"><Loader2 className="animate-spin w-8 h-8 mx-auto text-crentify-gold"/> Carregando Escrituras...</div>;
  if (!data?.books?.length) return <div className="p-10 text-center text-white/50">Nenhuma bíblia disponível.</div>;

  const currentBook = data.books[selectedBook];
  const currentChapterData = currentBook?.chapters[selectedChapter];
  const getChapterKey = (bookName: string, chapterNum: number) => `${bookName}_${chapterNum}`;
  const getVerseKey = (bookName: string, chapterNum: number, verseNum: number) => `${bookName}_${chapterNum}_${verseNum}`;
  
  const bibleData = user.bibleData || { favorites: [], notes: {}, readChapters: [] };
  const readChapters = bibleData.readChapters || [];
  const favorites = bibleData.favorites || [];
  const notes = bibleData.notes || {};

  // Cálculos de Progresso
  const totalChaptersInBible = data.books.reduce((acc, b) => acc + b.chapters.length, 0);
  const totalReadOverall = readChapters.length;
  const bibleProgress = Math.round((totalReadOverall / totalChaptersInBible) * 100) || 0;

  const currentBookTotalChapters = currentBook.chapters.length;
  const readInCurrentBook = currentBook.chapters.filter(c => 
    readChapters.includes(getChapterKey(currentBook.name, c.number))
  ).length;
  const bookProgress = Math.round((readInCurrentBook / currentBookTotalChapters) * 100) || 0;

  const isCurrentChapterRead = readChapters.includes(getChapterKey(currentBook.name, currentChapterData.number));

  const toggleChapterRead = (bookName: string, chapterNum: number) => {
     const key = getChapterKey(bookName, chapterNum);
     let newReadChapters = [...readChapters];
     if (newReadChapters.includes(key)) newReadChapters = newReadChapters.filter(k => k !== key);
     else newReadChapters.push(key);
     onUpdateUser({ ...user, bibleData: { ...bibleData, readChapters: newReadChapters } });
  };

  const markFullBookAsRead = () => {
    let newReadChapters = [...readChapters];
    currentBook.chapters.forEach(c => {
      const key = getChapterKey(currentBook.name, c.number);
      if (!newReadChapters.includes(key)) newReadChapters.push(key);
    });
    onUpdateUser({ ...user, bibleData: { ...bibleData, readChapters: newReadChapters } });
  };

  const unmarkFullBookAsRead = () => {
    let newReadChapters = [...readChapters];
    currentBook.chapters.forEach(c => {
      const key = getChapterKey(currentBook.name, c.number);
      newReadChapters = newReadChapters.filter(k => k !== key);
    });
    onUpdateUser({ ...user, bibleData: { ...bibleData, readChapters: newReadChapters } });
  };

  const generateImage = async (): Promise<string | null> => {
    if (!shareRef.current) return null;
    setIsGenerating(true);
    try {
        return await toPng(shareRef.current, { pixelRatio: 2, cacheBust: true });
    } catch (e) {
        return null;
    } finally {
        setIsGenerating(false);
    }
  };

  const shareToInternalFeed = async () => {
    const img = await generateImage();
    if (img && activeVerse) {
        onShareToFeed(`${currentBook.name} ${currentChapterData.number}:${activeVerse.number}\n\n"${activeVerse.text}"\n\n${verseNote}`, img);
        setActiveVerse(null);
    }
  };

  return (
    <div className="h-full flex flex-col bg-crentify-bg relative pb-20">
       {/* Header com Progresso */}
       <div className="p-4 border-b border-white/10 flex flex-col gap-4 sticky top-0 bg-crentify-card z-20 shadow-md">
          <div className="flex justify-between items-center">
             <div className="flex gap-2 overflow-x-auto no-scrollbar flex-1 mr-2">
                <select className="bg-black/30 text-white p-2 rounded-lg border border-white/10 outline-none text-sm" value={selectedBook} onChange={e => { setSelectedBook(Number(e.target.value)); setSelectedChapter(0); }}>
                    {data.books.map((b, i) => <option key={i} value={i}>{b.name}</option>)}
                </select>
                <select className="bg-black/30 text-white p-2 rounded-lg border border-white/10 outline-none text-sm" value={selectedChapter} onChange={e => setSelectedChapter(Number(e.target.value))}>
                    {currentBook?.chapters.map((c, i) => <option key={i} value={i}>Capítulo {c.number}</option>)}
                </select>
             </div>
             <Button variant="outline" className="h-9 px-3" onClick={() => setShowReadingStats(!showReadingStats)}>
               {showReadingStats ? <X className="w-4 h-4"/> : <BookmarkCheck className="w-4 h-4"/>}
             </Button>
          </div>

          {!showReadingStats && (
            <div className="space-y-1.5">
              <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest text-white/40">
                <span>Progresso em {currentBook.name}</span>
                <span className="text-crentify-gold">{bookProgress}%</span>
              </div>
              <div className="h-1.5 bg-white/5 rounded-full overflow-hidden border border-white/5">
                <div className="h-full bg-crentify-gold transition-all duration-500" style={{ width: `${bookProgress}%` }} />
              </div>
            </div>
          )}
       </div>

       {/* Conteúdo: Leitura ou Gestão */}
       <div className="flex-1 overflow-y-auto no-scrollbar">
          {showReadingStats ? (
            <div className="p-6 space-y-8">
               {/* Resumo Geral */}
               <Card className="p-6 bg-gradient-to-br from-white/5 to-transparent border-white/5">
                  <div className="flex items-center gap-4 mb-6">
                    <div className="w-12 h-12 bg-crentify-gold/10 rounded-2xl flex items-center justify-center text-crentify-gold">
                      <Trophy className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold font-serif">Meta Espiritual</h3>
                      <p className="text-xs text-white/40 uppercase tracking-widest">Plano de Leitura Bíblica</p>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 mb-6">
                    <div className="bg-black/20 p-4 rounded-xl border border-white/5">
                      <p className="text-[10px] font-bold text-white/30 uppercase mb-1">Total Lidos</p>
                      <p className="text-2xl font-bold">{totalReadOverall} <span className="text-xs text-white/20 font-normal">/ {totalChaptersInBible}</span></p>
                    </div>
                    <div className="bg-black/20 p-4 rounded-xl border border-white/5">
                      <p className="text-[10px] font-bold text-white/30 uppercase mb-1">Conclusão</p>
                      <p className="text-2xl font-bold text-crentify-gold">{bibleProgress}%</p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-crentify-gold to-yellow-600" style={{ width: `${bibleProgress}%` }} />
                    </div>
                    <p className="text-center text-[10px] text-white/30 font-bold uppercase tracking-widest">
                      {bibleProgress < 100 ? 'Continue firme na jornada!' : 'Parabéns! Bíblia completa!'}
                    </p>
                  </div>
               </Card>

               {/* Gestão do Livro */}
               <div>
                  <div className="flex justify-between items-end mb-4">
                    <div>
                      <h4 className="font-bold font-serif text-xl">{currentBook.name}</h4>
                      <p className="text-xs text-white/40 uppercase tracking-widest">{readInCurrentBook} de {currentBookTotalChapters} capítulos lidos</p>
                    </div>
                    <div className="flex gap-2">
                      {bookProgress < 100 ? (
                        <button onClick={markFullBookAsRead} className="text-[10px] font-bold uppercase tracking-tighter text-emerald-400 hover:underline">Marcar tudo</button>
                      ) : (
                        <button onClick={unmarkFullBookAsRead} className="text-[10px] font-bold uppercase tracking-tighter text-red-400 hover:underline">Desmarcar tudo</button>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-5 sm:grid-cols-8 gap-2">
                    {currentBook.chapters.map(chap => {
                      const isRead = readChapters.includes(getChapterKey(currentBook.name, chap.number));
                      return (
                        <button 
                          key={chap.number}
                          onClick={() => toggleChapterRead(currentBook.name, chap.number)}
                          className={`aspect-square rounded-xl border flex flex-col items-center justify-center transition-all ${isRead ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-400' : 'bg-white/5 border-white/10 text-white/40 hover:bg-white/10'}`}
                        >
                          <span className="text-xs font-bold">{chap.number}</span>
                          {isRead && <Check className="w-2.5 h-2.5 mt-0.5" />}
                        </button>
                      );
                    })}
                  </div>
               </div>
            </div>
          ) : (
            <div className="p-6 space-y-4">
               <h2 className="text-3xl font-serif font-bold text-center mb-8 text-crentify-gold">{currentBook?.name} {currentChapterData?.number}</h2>
               {currentChapterData?.verses.map(v => (
                  <div key={v.number} className="group relative leading-relaxed p-3 rounded-xl transition-all hover:bg-white/5 cursor-pointer" onClick={() => { setActiveVerse(v); setVerseNote(notes[getVerseKey(currentBook.name, currentChapterData.number, v.number)] || ''); }}>
                     <span className="text-crentify-gold/50 text-xs font-bold mr-2">{v.number}</span>
                     <span className="text-lg">{v.text}</span>
                  </div>
               ))}
               <div className="flex justify-between gap-4 mt-12 pt-8 border-t border-white/10">
                  <Button 
                    variant={isCurrentChapterRead ? "secondary" : "primary"} 
                    onClick={() => toggleChapterRead(currentBook.name, currentChapterData.number)} 
                    className="flex-1"
                  >
                    {isCurrentChapterRead ? "✓ Lido" : "Marcar como Lido"}
                  </Button>
               </div>
            </div>
          )}
       </div>

       {activeVerse && (
         <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-sm">
           <div className="w-full max-w-lg bg-crentify-card rounded-3xl border border-white/10 overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
              <div className="p-4 border-b border-white/10 flex justify-between items-center">
                 <h3 className="font-bold text-crentify-gold">Compartilhar Versículo</h3>
                 <button onClick={() => setActiveVerse(null)}><X/></button>
              </div>
              <div className="p-6 space-y-6 overflow-y-auto">
                 <div ref={shareRef} className="aspect-square bg-gradient-to-br from-crentify-bg to-crentify-primary p-10 flex flex-col justify-center items-center text-center rounded-2xl">
                    <p className="text-xl font-serif italic mb-6 leading-relaxed">"{activeVerse.text}"</p>
                    <div className="font-bold text-crentify-gold text-sm">{currentBook.name} {currentChapterData.number}:{activeVerse.number}</div>
                 </div>
                 <textarea value={verseNote} onChange={e => setVerseNote(e.target.value)} className="w-full bg-black/20 border border-white/10 rounded-xl p-4 text-sm min-h-[80px]" placeholder="Adicione um comentário..." />
                 <div className="flex flex-col gap-2">
                    <Button onClick={shareToInternalFeed} disabled={isGenerating}>Postar no Feed</Button>
                    <Button variant="secondary" onClick={() => setActiveVerse(null)}>Cancelar</Button>
                 </div>
              </div>
           </div>
         </div>
       )}
    </div>
  );
};

// ============================================================================
// BÍBLIA PÚBLICA (VISUALIZAÇÃO DE CONTEÚDO)
// ============================================================================

export const PublicBibleView: React.FC<{
  data: BibleUploadFormat;
  isLoading: boolean;
  onBack: () => void;
  onLoginClick: () => void;
}> = ({ data, isLoading, onBack, onLoginClick }) => {
  const [selectedBookIndex, setSelectedBookIndex] = useState<number | null>(null);
  const [selectedChapterIndex, setSelectedChapterIndex] = useState(0);

  if (isLoading) return <div className="h-screen bg-crentify-bg flex items-center justify-center text-white"><Loader2 className="animate-spin text-crentify-gold w-8 h-8"/></div>;
  if (!data?.books?.length) return <div className="p-10 text-center text-white/50">Nenhuma bíblia disponível publicamente.</div>;

  const currentBook = selectedBookIndex !== null ? data.books[selectedBookIndex] : null;
  const currentChapterData = currentBook?.chapters[selectedChapterIndex];

  return (
    <div className="min-h-screen flex flex-col bg-crentify-bg text-white">
      <div className="p-4 border-b border-white/10 bg-crentify-card/80 backdrop-blur sticky top-0 z-50 flex justify-between items-center">
        <button onClick={onBack} className="flex items-center gap-2 text-sm font-bold opacity-70 hover:opacity-100 transition-all">
          <ArrowLeft className="w-4 h-4"/> Voltar
        </button>
        <h2 className="font-serif font-bold text-lg text-crentify-gold">Bíblia Online</h2>
        <Button variant="secondary" onClick={onLoginClick} className="text-xs px-4 py-1.5 h-auto">Entrar</Button>
      </div>

      <div className="flex-1 overflow-y-auto">
        {selectedBookIndex === null ? (
          <div className="p-6 max-w-4xl mx-auto">
            <h1 className="text-3xl font-serif font-bold text-center mb-8">As Escrituras</h1>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
              {data.books.map((book, idx) => (
                <button 
                  key={book.name} 
                  onClick={() => setSelectedBookIndex(idx)}
                  className="bg-crentify-card/50 border border-white/5 p-4 rounded-xl font-bold hover:border-crentify-gold hover:bg-white/5 transition-all text-sm"
                >
                  {book.name}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="p-6 max-w-3xl mx-auto w-full">
            <div className="flex flex-col gap-6 mb-10">
               <div className="flex items-center justify-between border-b border-white/5 pb-4">
                  <button onClick={() => { setSelectedBookIndex(null); setSelectedChapterIndex(0); }} className="text-xs font-bold text-white/40 uppercase tracking-widest flex items-center gap-1 hover:text-white">
                    <ChevronLeft className="w-3 h-3"/> Mudar Livro
                  </button>
                  <div className="flex gap-2">
                    <select 
                      className="bg-black/30 p-2 rounded-lg border border-white/10 text-xs outline-none" 
                      value={selectedChapterIndex} 
                      onChange={e => setSelectedChapterIndex(Number(e.target.value))}
                    >
                      {currentBook?.chapters.map((c, i) => (
                        <option key={i} value={i}>Capítulo {c.number}</option>
                      ))}
                    </select>
                  </div>
               </div>
               
               <h2 className="text-3xl font-serif font-bold text-center text-crentify-gold">{currentBook?.name} {currentChapterData?.number}</h2>
            </div>

            <div className="space-y-6">
                {currentChapterData?.verses.map(v => (
                  <p key={v.number} className="leading-relaxed group cursor-default">
                      <span className="text-crentify-gold/50 text-xs font-bold mr-3">{v.number}</span>
                      <span className="text-lg text-white/90 group-hover:text-white transition-colors">{v.text}</span>
                  </p>
                ))}
            </div>

            <div className="mt-16 p-8 bg-crentify-card/50 rounded-3xl border border-white/5 text-center">
              <Sparkles className="w-8 h-8 text-crentify-gold mx-auto mb-4" />
              <h3 className="text-xl font-serif font-bold mb-2">Deseja estudar com profundidade?</h3>
              <p className="text-sm text-white/50 mb-6 max-w-md mx-auto">
                Faça login para salvar versículos, acompanhar sua leitura, criar anotações espirituais e compartilhar cards personalizados com seus irmãos.
              </p>
              <Button onClick={onLoginClick}>Criar Conta ou Entrar</Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// ============================================================================
// TAREFAS E CALENDÁRIO
// ============================================================================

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
    onAddTask({
        ...newTask,
        date: selectedDate,
        isDone: false,
        userId: user.id
    });
    setNewTask({ title: '', description: '', recurrence: 'NONE' });
    setIsAdding(false);
  };

  return (
    <div className="p-4 md:p-6 pb-24 max-w-4xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-2xl font-bold font-serif text-white">Minha Agenda</h2>
          <p className="text-xs text-white/40 uppercase tracking-widest">Painel Espiritual & Tarefas</p>
        </div>
        <Button variant="primary" onClick={() => setIsAdding(true)}>
          <Plus className="w-4 h-4" /> Nova Tarefa
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Card className="p-4 lg:col-span-1 h-fit">
          <input 
            type="date" 
            value={selectedDate} 
            onChange={(e) => setSelectedDate(e.target.value)}
            className="w-full bg-black/40 text-white border border-white/10 p-3 rounded-xl outline-none focus:border-crentify-gold transition-colors mb-4"
          />
          <div className="text-center py-4 border-t border-white/5">
             <CalendarIcon className="w-12 h-12 text-crentify-gold/20 mx-auto mb-2" />
             <p className="text-[10px] font-bold text-white/40 uppercase">Tarefas para</p>
             <p className="text-sm font-bold text-crentify-gold">{new Date(selectedDate).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
          </div>
        </Card>

        <div className="lg:col-span-2 space-y-4">
          {filteredTasks.length === 0 ? (
            <div className="text-center py-20 bg-white/5 rounded-3xl border border-dashed border-white/10">
               <ListChecks className="w-10 h-10 text-white/10 mx-auto mb-3" />
               <p className="text-sm text-white/30 italic">Nada agendado para este dia.</p>
            </div>
          ) : (
            filteredTasks.map(task => (
              <div key={task.id} className={`flex items-start gap-4 p-4 rounded-2xl border transition-all ${task.isDone ? 'bg-emerald-500/5 border-emerald-500/20 grayscale opacity-60' : 'bg-crentify-card border-white/5'}`}>
                <button onClick={() => onToggleTask(task.id)} className={`mt-1 w-6 h-6 rounded-lg flex items-center justify-center transition-colors ${task.isDone ? 'bg-emerald-500 text-white' : 'bg-white/10 text-white/40 hover:bg-white/20'}`}>
                  {task.isDone ? <Check className="w-4 h-4" /> : <div className="w-2 h-2 rounded-full bg-current" />}
                </button>
                <div className="flex-1">
                  <h4 className={`font-bold text-sm ${task.isDone ? 'line-through text-white/40' : 'text-white'}`}>{task.title}</h4>
                  {task.description && <p className="text-xs text-white/50 mt-1">{task.description}</p>}
                  {task.recurrence !== 'NONE' && (
                    <span className="inline-flex items-center gap-1 text-[9px] font-bold uppercase text-crentify-gold mt-2 bg-crentify-gold/10 px-2 py-0.5 rounded">
                      <RefreshCw className="w-2.5 h-2.5" /> {task.recurrence}
                    </span>
                  )}
                </div>
                <button onClick={() => onDeleteTask(task.id)} className="p-2 text-white/20 hover:text-red-400 transition-colors">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>

      {isAdding && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <Card className="w-full max-w-md p-6 bg-crentify-card border border-white/10 shadow-2xl">
            <h3 className="text-xl font-bold font-serif mb-6 flex items-center gap-2 text-white">
              <CalendarPlus className="text-crentify-gold"/> Nova Tarefa ou Evento
            </h3>
            <div className="space-y-4">
              <div>
                <label className="text-[10px] font-bold uppercase text-white/40 mb-1.5 block">Título</label>
                <input 
                  autoFocus
                  value={newTask.title} 
                  onChange={e => setNewTask({...newTask, title: e.target.value})}
                  className="w-full bg-black/30 border border-white/10 rounded-xl p-3 text-sm focus:border-crentify-gold outline-none" 
                  placeholder="Ex: Leitura Bíblica, Jejum, Reunião..."
                />
              </div>
              <div>
                <label className="text-[10px] font-bold uppercase text-white/40 mb-1.5 block">Descrição (Opcional)</label>
                <textarea 
                  value={newTask.description} 
                  onChange={e => setNewTask({...newTask, description: e.target.value})}
                  className="w-full bg-black/30 border border-white/10 rounded-xl p-3 text-sm focus:border-crentify-gold outline-none min-h-[80px]" 
                  placeholder="Detalhes sobre a tarefa..."
                />
              </div>
              <div>
                <label className="text-[10px] font-bold uppercase text-white/40 mb-1.5 block">Recorrência</label>
                <select 
                  value={newTask.recurrence}
                  onChange={e => setNewTask({...newTask, recurrence: e.target.value as RecurrenceType})}
                  className="w-full bg-black/30 border border-white/10 rounded-xl p-3 text-sm focus:border-crentify-gold outline-none appearance-none"
                >
                  <option value="NONE">Sem Recorrência</option>
                  <option value="DAILY">Diária</option>
                  <option value="WEEKLY">Semanal</option>
                  <option value="MONTHLY">Mensal</option>
                  <option value="YEARLY">Anual</option>
                </select>
              </div>
            </div>
            <div className="mt-8 flex flex-col gap-2">
              <Button onClick={handleSubmit} className="w-full py-3">Criar Agora</Button>
              <button onClick={() => setIsAdding(false)} className="text-xs text-white/30 font-bold p-2 hover:text-white">Cancelar</button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};

// ============================================================================
// SALA DE ORAÇÃO
// ============================================================================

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

// ============================================================================
// POSTAGEM E MODAL (CORREÇÃO DE PERSISTÊNCIA BASE64)
// ============================================================================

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
    
    // Limite preventivo: Firestore tem limite de 1MB por documento.
    if (file.size > 800 * 1024) {
      alert("Para este protótipo, o arquivo deve ter menos de 800KB para caber no banco de dados. Tente um vídeo/áudio mais curto.");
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
        try {
            finalMediaUrl = await fileToBase64(mediaFile);
        } catch (err) {
            console.error("Erro ao converter arquivo para Base64:", err);
            alert("Erro ao processar o arquivo de mídia.");
            setIsUploading(false);
            return;
        }
    }

    onPostCreate({ 
      id: Date.now().toString(), 
      author: user, 
      content, 
      likes: 0, 
      comments: 0, 
      timestamp: 'Agora', 
      mediaUrl: finalMediaUrl, 
      mediaType, 
      fileName: mediaFile?.name, 
      category 
    });
    
    setIsUploading(false);
    onClose();
    setContent('');
    setMediaFile(null);
    setMediaPreview(null);
    setMediaType(undefined);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
      <div className="bg-crentify-card w-full max-w-xl rounded-3xl border border-white/10 shadow-2xl relative flex flex-col max-h-[95vh] overflow-hidden">
        <div className="p-5 border-b border-white/10 flex justify-between items-center bg-black/20">
          <div className="flex items-center gap-3">
             <img src={user.avatar} className="w-8 h-8 rounded-full object-cover" />
             <h3 className="font-serif font-bold text-lg">Criar Publicação</h3>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-white/5 rounded-full"><X/></button>
        </div>
        <div className="p-6 flex-1 overflow-y-auto no-scrollbar">
          <textarea className="w-full bg-transparent text-xl placeholder-white/20 border-none outline-none resize-none min-h-[150px] text-white leading-relaxed" placeholder="No que você está pensando para edificar a igreja hoje?" value={content} onChange={e => setContent(e.target.value)} />
          {mediaPreview && (
             <div className="relative mt-4 group">
                <FeedMedia type={mediaType!} url={mediaPreview} fileName={mediaFile?.name} />
                <button onClick={() => {setMediaPreview(null); setMediaFile(null); setMediaType(undefined);}} className="absolute top-4 right-4 bg-red-500 text-white p-2 rounded-full shadow-xl opacity-0 group-hover:opacity-100 transition-opacity"><X className="w-4 h-4" /></button>
             </div>
          )}
        </div>
        <div className="p-5 border-t border-white/10 bg-black/30">
           <div className="flex flex-wrap gap-2 mb-4">
              <label className="flex-1 min-w-[100px] bg-white/5 hover:bg-white/10 p-3 rounded-2xl flex items-center justify-center gap-2 cursor-pointer border border-white/5 transition-all"><ImageIcon className="w-5 h-5 text-green-400"/><span className="text-[10px] font-bold uppercase">Foto</span><input type="file" accept="image/*" className="hidden" onChange={e => handleFileChange(e, 'image')} /></label>
              <label className="flex-1 min-w-[100px] bg-white/5 hover:bg-white/10 p-3 rounded-2xl flex items-center justify-center gap-2 cursor-pointer border border-white/5 transition-all"><Video className="w-5 h-5 text-blue-400"/><span className="text-[10px] font-bold uppercase">Vídeo</span><input type="file" accept="video/mp4,video/x-m4v,video/*" className="hidden" onChange={e => handleFileChange(e, 'video')} /></label>
              <label className="flex-1 min-w-[100px] bg-white/5 hover:bg-white/10 p-3 rounded-2xl flex items-center justify-center gap-2 cursor-pointer border border-white/5 transition-all"><Mic className="w-5 h-5 text-red-400"/><span className="text-[10px] font-bold uppercase">Áudio</span><input type="file" accept="audio/mp3,audio/*" className="hidden" onChange={e => handleFileChange(e, 'audio')} /></label>
              <label className="flex-1 min-w-[100px] bg-white/5 hover:bg-white/10 p-3 rounded-2xl flex items-center justify-center gap-2 cursor-pointer border border-white/5 transition-all"><Paperclip className="w-5 h-5 text-crentify-gold"/><span className="text-[10px] font-bold uppercase">Doc</span><input type="file" accept="application/pdf" className="hidden" onChange={e => handleFileChange(e, 'document')} /></label>
           </div>
           <div className="flex items-center gap-4">
              <select value={category} onChange={e => setCategory(e.target.value as PostCategory)} className="bg-black/40 text-white/60 text-[10px] font-bold uppercase tracking-widest p-3 rounded-xl border border-white/5 outline-none focus:border-crentify-gold transition-colors">
                <option value="GERAL">Geral</option><option value="ORACAO">Oração</option><option value="ESTUDO">Estudo</option><option value="TESTEMUNHO">Testemunho</option><option value="LOUVOR">Louvor</option>
              </select>
              <Button onClick={handleSubmit} disabled={isUploading || (!content.trim() && !mediaFile)} className="flex-1 py-3.5 h-auto text-base">{isUploading ? <Loader2 className="animate-spin w-5 h-5"/> : "Publicar"}</Button>
           </div>
        </div>
      </div>
    </div>
  );
};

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

// ============================================================================
// OUTROS COMPONENTES
// ============================================================================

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

export const CommunitiesView: React.FC = () => (
  <div className="p-10 text-center"><Users className="w-16 h-16 mx-auto mb-4 text-crentify-gold opacity-20" /><h2 className="text-2xl font-bold mb-2">Comunidades</h2><p className="text-white/50">Conecte-se com outros irmãos em grupos específicos.</p></div>
);

// ============================================================================
// PERFIL DO USUÁRIO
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
  const myPosts = posts.filter(p => p.author.id === user.id);

  return (
    <div className="pb-24">
      <div className="h-48 bg-gradient-to-br from-crentify-primary/40 to-crentify-accent/40 relative">
        <div className="absolute inset-0 bg-black/20" />
        <div className="absolute -bottom-16 left-6 md:left-10 flex items-end gap-6">
          <div className="relative group">
            <img src={user.avatar} className="w-32 h-32 rounded-[2.5rem] border-4 border-crentify-bg object-cover shadow-2xl" alt={user.name} />
            {isMe && (
              <button className="absolute inset-0 bg-black/40 rounded-[2.5rem] opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <Camera className="w-6 h-6 text-white" />
              </button>
            )}
          </div>
          <div className="mb-4 hidden md:block">
            <h2 className="text-3xl font-serif font-bold text-white drop-shadow-lg">{user.name}</h2>
            <p className="text-white/60 font-bold uppercase tracking-widest text-xs">Membro desde 2024</p>
          </div>
        </div>
      </div>

      <div className="mt-20 px-6 md:px-10">
        <div className="md:hidden mb-8">
           <h2 className="text-3xl font-serif font-bold text-white">{user.name}</h2>
           <p className="text-white/40 font-bold uppercase tracking-widest text-[10px]">Membro desde 2024</p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-6 mb-10 pb-8 border-b border-white/5">
           <div className="flex gap-8">
              <div className="text-center">
                <p className="text-xl font-bold">{user.followers.length}</p>
                <p className="text-[10px] text-white/40 font-bold uppercase tracking-tighter">Seguidores</p>
              </div>
              <div className="text-center">
                <p className="text-xl font-bold">{user.following.length}</p>
                <p className="text-[10px] text-white/40 font-bold uppercase tracking-tighter">Seguindo</p>
              </div>
              <div className="text-center">
                <p className="text-xl font-bold">{myPosts.length}</p>
                <p className="text-[10px] text-white/40 font-bold uppercase tracking-tighter">Posts</p>
              </div>
           </div>
           
           <div className="flex gap-2">
              {isMe ? (
                <>
                  <Button variant="secondary" className="px-4" onClick={() => onViewChange(AppView.ADMIN_EDITORIAL)}>
                    <Settings className="w-4 h-4" /> Configs
                  </Button>
                  <Button variant="danger" className="px-4" onClick={onLogout}>
                    <LogOut className="w-4 h-4" /> Sair
                  </Button>
                </>
              ) : (
                <Button variant="primary" className="px-8">Seguir</Button>
              )}
           </div>
        </div>

        {user.bio && (
          <div className="mb-10 p-6 bg-white/5 rounded-3xl border border-white/5">
            <h4 className="text-[10px] font-bold text-crentify-gold uppercase tracking-[.2em] mb-3">Sobre Mim</h4>
            <p className="text-white/70 leading-relaxed italic">"{user.bio}"</p>
          </div>
        )}

        <div className="space-y-6">
           <h3 className="text-xs font-bold text-white/40 uppercase tracking-[.3em] mb-4">Minhas Publicações</h3>
           {myPosts.length === 0 ? (
             <div className="text-center py-10 opacity-20 italic">Ainda não há publicações.</div>
           ) : (
             myPosts.map(post => (
               <PostCard key={post.id} post={post} onUserClick={() => {}} onSaveToCalendar={onSaveToCalendar} />
             ))
           )}
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// PÁGINAS PÚBLICAS
// ============================================================================

export const PublicLanding: React.FC<any> = ({ onLoginClick, onReadArticle, onOpenPublicBible, onNavigate, articles, appLogo }) => (
  <div className="min-h-screen bg-crentify-bg flex flex-col">
     <div className="p-8 max-w-4xl mx-auto text-center py-20">
        {appLogo && <img src={appLogo} className="h-20 mx-auto mb-8" alt="Logo" />}
        <h1 className="text-5xl font-serif font-bold text-crentify-gold mb-6">Bem-vindo ao Crentify</h1>
        <p className="text-xl text-white/60 mb-10">A rede social projetada para edificar o corpo de Cristo.</p>
        <div className="flex flex-wrap justify-center gap-4">
           <Button onClick={onLoginClick} className="px-8 py-4 text-lg">Entrar na Comunidade</Button>
           <Button variant="outline" onClick={onOpenPublicBible} className="px-8 py-4 text-lg">Ler a Bíblia</Button>
        </div>
     </div>
     <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6 px-8 mb-20">
        {articles.slice(0, 6).map((a: any) => (
          <Card key={a.id} className="cursor-pointer hover:scale-[1.02] transition-transform" onClick={() => onReadArticle(a)}>
            <img src={a.imageUrl} className="w-full h-48 object-cover" alt={a.title} />
            <div className="p-6">
              <span className="text-[10px] font-bold text-crentify-gold uppercase tracking-widest">{a.category}</span>
              <h3 className="font-bold text-lg mb-2 mt-1 line-clamp-2">{a.title}</h3>
              <p className="text-sm text-white/50 line-clamp-2">{a.excerpt}</p>
            </div>
          </Card>
        ))}
     </div>
     
     <footer className="mt-auto border-t border-white/10 py-12 px-4 bg-black/20 text-center text-xs text-white/30">
        <div className="max-w-7xl mx-auto flex flex-wrap justify-center gap-x-6 gap-y-4 mb-8 text-white/50 uppercase font-bold tracking-widest">
           <button onClick={() => onNavigate(AppView.PUBLIC_ABOUT)} className="hover:text-crentify-gold transition-colors">Sobre Nós</button>
           <button onClick={() => onNavigate(AppView.PUBLIC_CONTACT)} className="hover:text-crentify-gold transition-colors">Fale Conosco</button>
           <button onClick={() => onNavigate(AppView.PUBLIC_TERMS)} className="hover:text-crentify-gold transition-colors">Termos de Uso</button>
           <button onClick={() => onNavigate(AppView.PUBLIC_PRIVACY)} className="hover:text-crentify-gold transition-colors">Privacidade</button>
           <button onClick={() => onNavigate(AppView.PUBLIC_CONTENT_POLICY)} className="hover:text-crentify-gold transition-colors">Política de Conteúdo</button>
           <button onClick={() => onNavigate(AppView.PUBLIC_MODERATION)} className="hover:text-crentify-gold transition-colors">Moderação</button>
        </div>
        <p className="text-white/20 uppercase tracking-[.2em] font-bold">@2025 CRENTIFY TODOS OS DIREITOS RESERVADOS.</p>
     </footer>
  </div>
);

export const PublicStaticPage: React.FC<any> = ({ title, icon: Icon, onBack, onLoginClick, content }) => (
    <div className="min-h-screen bg-crentify-bg text-white flex flex-col">
      <header className="p-4 border-b border-white/10 sticky top-0 bg-crentify-bg/90 backdrop-blur z-50 flex justify-between items-center">
        <button onClick={onBack} className="flex items-center gap-2 text-white/60 hover:text-white transition-colors"><ArrowLeft className="w-4 h-4"/> Voltar</button>
        <button onClick={onLoginClick} className="bg-white/10 px-4 py-2 rounded-full text-xs font-bold hover:bg-white/20 transition-all">Entrar</button>
      </header>
      <div className="max-w-3xl mx-auto px-6 py-12 flex-1">
        <div className="flex items-center gap-4 mb-8">
          <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center text-crentify-gold"><Icon className="w-6 h-6" /></div>
          <h1 className="text-3xl font-serif font-bold">{title}</h1>
        </div>
        <div className="prose prose-invert max-w-none p-8 rounded-3xl border border-white/5 bg-crentify-card/30 leading-relaxed text-white/80">
          <div dangerouslySetInnerHTML={{ __html: content }} />
        </div>
      </div>
      <footer className="border-t border-white/10 py-8 px-4 bg-black/10 text-center text-[10px] text-white/20">
         @2025 CRENTIFY TODOS OS DIREITOS RESERVADOS.
      </footer>
    </div>
);

export const ArticleReader: React.FC<any> = ({ article, onBack, onLoginClick }) => (
  <div className="min-h-screen bg-crentify-bg p-6">
    <div className="max-w-4xl mx-auto">
      <button onClick={onBack} className="flex items-center gap-2 text-crentify-gold mb-8 hover:underline transition-all"><ArrowLeft/> Voltar</button>
      <img src={article.imageUrl} className="w-full h-[400px] object-cover rounded-3xl mb-8 shadow-2xl" alt={article.title} />
      <h1 className="text-4xl md:text-5xl font-serif font-bold mb-4 leading-tight">{article.title}</h1>
      <div className="flex gap-4 text-xs text-white/40 uppercase font-bold tracking-widest mb-10 border-b border-white/5 pb-4"><span>Por {article.authorName}</span><span>•</span><span>{article.date}</span></div>
      <div className="prose prose-invert prose-lg max-w-none text-white/80 leading-relaxed" dangerouslySetInnerHTML={{ __html: article.content }} />
      <div className="mt-16 p-10 bg-crentify-card rounded-[2.5rem] text-center border border-white/10 shadow-2xl">
        <h3 className="text-2xl font-serif font-bold mb-4">Gostou deste artigo?</h3><p className="text-white/60 mb-8 max-w-md mx-auto">Participe da nossa rede social e edifique outros irmãos com seus comentários.</p><Button onClick={onLoginClick} className="px-10 py-4 text-lg">Acessar Minha Conta</Button>
      </div>
    </div>
  </div>
);
