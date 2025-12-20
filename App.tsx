
import React, { useState, useEffect } from 'react';
import { 
  Home, BookOpen, MessageSquare, ShoppingBag, User as UserIcon, Lock, 
  MoreHorizontal, Search, Feather, Users, Eye, EyeOff, LogIn, UserPlus, AlertTriangle, Layout, Plus, LogOut,
  Mail, FileWarning, Scale, Shield, Info, Loader2, ListChecks, Calendar as CalendarIcon
} from 'lucide-react';
import { AppView, User, BibleUploadFormat, Post, Community, Article, StaticPage, PostCategory, Task } from './types';
import { MOCK_USER, GENESIS_SAMPLE, INITIAL_COMMUNITIES, INITIAL_ARTICLES, ADMIN_EMAILS, INITIAL_STATIC_PAGES } from './mockData';
import { 
  CrentifyHome, BibleReader, PrayerRoom, 
  Marketplace, AdminPanel, Profile, CommunitiesView, PublicLanding, ArticleReader, PublicBibleView, EditorialPanel, CreatePostModal, PublicStaticPage,
  Button, TasksView
} from './components/Views';
import { loadBibleFromDB, saveBibleToDB } from './utils/db';
import { normalizeBibleJSON } from './utils/bibleParsers';

import { registerUser, loginUser, createPost, subscribeToPosts, logoutUser, updatePost } from './services/firebase';
import { auth, db } from './firebaseConfig';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';

export default function App() {
  const [currentView, setCurrentView] = useState<AppView>(AppView.PUBLIC_LANDING);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);
  const [articles, setArticles] = useState<Article[]>(INITIAL_ARTICLES);
  const [staticPages, setStaticPages] = useState<StaticPage[]>(INITIAL_STATIC_PAGES);
  const [appLogo, setAppLogo] = useState<string | null>(() => localStorage.getItem('crentify_logo') || null);
  const [isCreatePostOpen, setIsCreatePostOpen] = useState(false);
  const [globalPosts, setGlobalPosts] = useState<Post[]>([]);
  const [communities, setCommunities] = useState<Community[]>(INITIAL_COMMUNITIES);
  const [bibleData, setBibleData] = useState<BibleUploadFormat>(GENESIS_SAMPLE);
  const [isBibleLoading, setIsBibleLoading] = useState(true);
  
  const [tasks, setTasks] = useState<Task[]>(() => {
    const saved = localStorage.getItem('crentify_tasks');
    return saved ? JSON.parse(saved) : [];
  });

  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState('');

  useEffect(() => {
    localStorage.setItem('crentify_tasks', JSON.stringify(tasks));
  }, [tasks]);

  const handleUpdateLogo = (newLogo: string | null) => {
    setAppLogo(newLogo);
    if(newLogo) localStorage.setItem('crentify_logo', newLogo);
    else localStorage.removeItem('crentify_logo');
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        try {
          const docRef = doc(db, "users", firebaseUser.uid);
          const docSnap = await getDoc(docRef);
          let userData: User;
          if (docSnap.exists()) userData = docSnap.data() as User;
          else userData = { ...MOCK_USER, id: firebaseUser.uid, email: firebaseUser.email || '', name: firebaseUser.displayName || 'Usuário' };
          
          if (firebaseUser.email && ADMIN_EMAILS.includes(firebaseUser.email.toLowerCase())) {
              userData.isAdmin = true;
          }
          setCurrentUser(userData);
          // Only switch to Home if we are not explicitly on a public article or bible view
          setCurrentView(prev => (prev === AppView.LOGIN || prev === AppView.PUBLIC_LANDING) ? AppView.CRENTIFY : prev);
        } catch (error) {
          setCurrentView(AppView.CRENTIFY);
        }
      } else {
        setCurrentUser(null);
        // Do not force redirect if user is viewing a public static page
      }
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const unsubscribe = subscribeToPosts(setGlobalPosts);
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const initializeBible = async () => {
      try {
        setIsBibleLoading(true);
        const storedBible = await loadBibleFromDB();
        if (storedBible && storedBible.books.length > 0) setBibleData(storedBible);
        else {
           const response = await fetch('https://raw.githubusercontent.com/thiagobodruk/bible/master/json/pt_nvi.json');
           if (response.ok) {
              const jsonData = await response.json();
              const normalized = normalizeBibleJSON(jsonData);
              if (normalized) { setBibleData(normalized); await saveBibleToDB(normalized); }
           }
        }
      } finally { setIsBibleLoading(false); }
    };
    initializeBible();
  }, []);

  const handleUpdateUser = async (updatedUser: User) => {
    setCurrentUser(updatedUser);
    if (auth.currentUser) await setDoc(doc(db, "users", auth.currentUser.uid), updatedUser, { merge: true });
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const user = await loginUser(emailInput, passwordInput);
      if(user.email && ADMIN_EMAILS.includes(user.email.toLowerCase())) user.isAdmin = true;
      setCurrentUser(user);
      setCurrentView(AppView.CRENTIFY);
    } catch (error: any) { setLoginError('Erro ao entrar. Verifique suas credenciais.'); }
  };

  const handlePostCreate = async (post: Partial<Post>) => {
    if(currentUser) {
        await createPost(post.content || '', currentUser, post.mediaUrl, post.mediaType, post.category, { fileName: post.fileName });
    }
  };

  const handleAddTask = (task: Partial<Task>) => {
    const newTask: Task = {
      id: Math.random().toString(36).substr(2, 9),
      userId: currentUser?.id || 'anon',
      title: task.title || 'Nova Tarefa',
      description: task.description,
      date: task.date || new Date().toISOString(),
      recurrence: task.recurrence || 'NONE',
      isDone: false
    };
    setTasks([...tasks, newTask]);
  };

  const handleToggleTask = (taskId: string) => {
    setTasks(tasks.map(t => t.id === taskId ? { ...t, isDone: !t.isDone } : t));
  };

  const handleDeleteTask = (taskId: string) => {
    setTasks(tasks.filter(t => t.id !== taskId));
  };

  const handleSavePostToCalendar = (post: Post) => {
    const newTask: Task = {
      id: Math.random().toString(36).substr(2, 9),
      userId: currentUser?.id || 'anon',
      title: `Refletir: ${post.author.name}`,
      description: post.content.substring(0, 100) + '...',
      date: new Date().toISOString().split('T')[0],
      recurrence: 'NONE',
      isDone: false,
      relatedPostId: post.id
    };
    setTasks([...tasks, newTask]);
    alert("Post agendado para hoje em suas Tarefas!");
  };

  const renderStaticPage = (id: string, icon: any) => {
      const page = staticPages.find(p => p.id === id);
      if(!page) return <div className="p-20 text-center text-white/50">Página não encontrada</div>;
      return <PublicStaticPage title={page.title} icon={icon} onBack={() => setCurrentView(AppView.PUBLIC_LANDING)} onLoginClick={() => setCurrentView(AppView.LOGIN)} content={page.content} />;
  }

  const renderContent = () => {
    if (!currentUser) return null; // Should not reach here if not logged in

    switch (currentView) {
      case AppView.CRENTIFY: return <CrentifyHome onViewChange={setCurrentView} posts={globalPosts} onUserClick={()=>{}} onPostCreateTrigger={() => setIsCreatePostOpen(true)} appLogo={appLogo} onSaveToCalendar={handleSavePostToCalendar} />;
      case AppView.BIBLE: return <BibleReader data={bibleData} isLoading={isBibleLoading} user={currentUser} onUpdateUser={handleUpdateUser} onShareToFeed={async (c, img) => { await createPost(c, currentUser, img, img ? 'image' : undefined, 'ESTUDO'); alert("Versículo compartilhado no feed!"); setCurrentView(AppView.CRENTIFY); }} />;
      case AppView.PRAYER: return <PrayerRoom posts={globalPosts} user={currentUser} onPostCreate={(content, cat) => handlePostCreate({content, category: cat})} onPostUpdate={updatePost} />;
      case AppView.TASKS: return <TasksView user={currentUser} tasks={tasks} onAddTask={handleAddTask} onToggleTask={handleToggleTask} onDeleteTask={handleDeleteTask} />;
      case AppView.MARKETPLACE: return <Marketplace />;
      case AppView.PROFILE: return <Profile user={currentUser} posts={globalPosts} onLogout={() => { logoutUser(); setCurrentView(AppView.PUBLIC_LANDING); }} isMe={true} onUpdateUser={handleUpdateUser} onViewChange={setCurrentView} onSaveToCalendar={handleSavePostToCalendar} />;
      case AppView.ADMIN: return currentUser?.isAdmin ? <AdminPanel currentUser={currentUser} onBibleUpload={setBibleData} bibleData={bibleData} onExportBackup={()=>{}} onImportBackup={()=>{}} /> : null;
      case AppView.ADMIN_EDITORIAL: return currentUser?.isAdmin ? <EditorialPanel currentUser={currentUser} articles={articles} onUpdateArticles={setArticles} appLogo={appLogo} onUpdateLogo={handleUpdateLogo} staticPages={staticPages} onUpdateStaticPages={setStaticPages} /> : null;
      default: return <CrentifyHome onViewChange={setCurrentView} posts={globalPosts} onUserClick={()=>{}} onPostCreateTrigger={() => setIsCreatePostOpen(true)} appLogo={appLogo} onSaveToCalendar={handleSavePostToCalendar} />;
    }
  };

  if (authLoading) return <div className="h-screen bg-crentify-bg flex items-center justify-center"><Loader2 className="animate-spin text-crentify-gold"/></div>;

  // Handle Public Views first - this prevents leak to logged shell
  if (currentView === AppView.PUBLIC_LANDING) return <PublicLanding onLoginClick={() => setCurrentView(AppView.LOGIN)} onReadArticle={(a: Article) => { setSelectedArticle(a); setCurrentView(AppView.PUBLIC_ARTICLE); }} onOpenPublicBible={() => setCurrentView(AppView.PUBLIC_BIBLE)} onNavigate={setCurrentView} articles={articles} appLogo={appLogo} />;
  if (currentView === AppView.PUBLIC_ARTICLE && selectedArticle) return <ArticleReader article={selectedArticle} onBack={() => setCurrentView(AppView.PUBLIC_LANDING)} onLoginClick={() => setCurrentView(AppView.LOGIN)} />;
  if (currentView === AppView.PUBLIC_BIBLE) return <PublicBibleView data={bibleData} isLoading={isBibleLoading} onBack={() => setCurrentView(AppView.PUBLIC_LANDING)} onLoginClick={() => setCurrentView(AppView.LOGIN)} />;
  
  if (currentView === AppView.PUBLIC_ABOUT) return renderStaticPage('page_about', Info);
  if (currentView === AppView.PUBLIC_CONTACT) return renderStaticPage('page_contact', Mail);
  if (currentView === AppView.PUBLIC_TERMS) return renderStaticPage('page_terms', FileWarning);
  if (currentView === AppView.PUBLIC_PRIVACY) return renderStaticPage('page_privacy', Lock);
  if (currentView === AppView.PUBLIC_CONTENT_POLICY) return renderStaticPage('page_content_policy', Layout);
  if (currentView === AppView.PUBLIC_MODERATION) return renderStaticPage('page_moderation', Shield);
  
  if (currentView === AppView.LOGIN) return (
    <div className="min-h-screen bg-crentify-bg flex items-center justify-center p-4">
      <div className="bg-crentify-card p-8 rounded-3xl w-full max-w-md shadow-2xl border border-white/10">
        <div className="flex flex-col items-center mb-8 gap-3">
            {appLogo && <img src={appLogo} alt="Logo" className="h-14 w-auto object-contain mb-2" />}
            <h1 className="text-3xl font-bold font-serif text-white">Crentify</h1>
            <p className="text-xs text-white/40 uppercase tracking-widest text-center">Entre para edificar e ser edificado</p>
        </div>
        <form onSubmit={handleLogin} className="space-y-4">
          <input className="w-full bg-black/30 p-3.5 rounded-xl border border-white/10 outline-none text-white focus:border-crentify-gold transition-all" type="email" placeholder="Email" value={emailInput} onChange={e => setEmailInput(e.target.value)} required />
          <div className="relative">
            <input className="w-full bg-black/30 p-3.5 rounded-xl border border-white/10 outline-none text-white focus:border-crentify-gold transition-all" type={showPassword ? "text" : "password"} placeholder="Senha" value={passwordInput} onChange={e => setPasswordInput(e.target.value)} required />
            <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40">{showPassword ? <EyeOff className="w-4 h-4"/> : <Eye className="w-4 h-4"/>}</button>
          </div>
          {loginError && <p className="text-red-400 text-[10px] font-bold uppercase text-center">{loginError}</p>}
          <Button className="w-full py-3.5 text-base">Acessar Conta</Button>
        </form>
        <button onClick={() => setCurrentView(AppView.PUBLIC_LANDING)} className="w-full text-center mt-8 text-white/40 text-[10px] font-bold uppercase tracking-widest hover:text-crentify-gold transition-colors">Voltar para Início</button>
      </div>
    </div>
  );

  // If user is not logged in and currentView is none of the public ones, force Landing
  if (!currentUser) {
    return <PublicLanding onLoginClick={() => setCurrentView(AppView.LOGIN)} onReadArticle={(a: Article) => { setSelectedArticle(a); setCurrentView(AppView.PUBLIC_ARTICLE); }} onOpenPublicBible={() => setCurrentView(AppView.PUBLIC_BIBLE)} onNavigate={setCurrentView} articles={articles} appLogo={appLogo} />;
  }

  // Shell for Logged-In Users
  return (
    <div className="min-h-screen bg-crentify-bg text-white flex justify-center selection:bg-crentify-gold selection:text-black">
      <CreatePostModal isOpen={isCreatePostOpen} onClose={() => setIsCreatePostOpen(false)} user={currentUser} onPostCreate={handlePostCreate} />
      
      <div className="w-full max-w-7xl flex flex-col md:flex-row h-screen overflow-hidden">
        <header className="hidden md:flex w-[280px] flex-col justify-between border-r border-white/5 p-6 bg-black/10 backdrop-blur-xl">
          <div className="space-y-8">
            <div className="flex items-center gap-3 px-3">
              {appLogo && <img src={appLogo} alt="Logo" className="h-8 w-auto object-contain" />}
              <h1 className="text-2xl font-serif font-bold text-crentify-gold">Crentify</h1>
            </div>
            <nav className="space-y-2">
              <button onClick={() => setCurrentView(AppView.CRENTIFY)} className={`flex items-center gap-4 w-full p-4 rounded-2xl hover:bg-white/5 transition-all ${currentView === AppView.CRENTIFY ? 'bg-crentify-gold/10 text-crentify-gold border border-crentify-gold/20 font-bold' : 'text-white/60'}`}><Home className="w-5 h-5"/> Home</button>
              <button onClick={() => setCurrentView(AppView.BIBLE)} className={`flex items-center gap-4 w-full p-4 rounded-2xl hover:bg-white/5 transition-all ${currentView === AppView.BIBLE ? 'bg-crentify-gold/10 text-crentify-gold border border-crentify-gold/20 font-bold' : 'text-white/60'}`}><BookOpen className="w-5 h-5"/> Bíblia</button>
              <button onClick={() => setCurrentView(AppView.PRAYER)} className={`flex items-center gap-4 w-full p-4 rounded-2xl hover:bg-white/5 transition-all ${currentView === AppView.PRAYER ? 'bg-crentify-gold/10 text-crentify-gold border border-crentify-gold/20 font-bold' : 'text-white/60'}`}><Feather className="w-5 h-5"/> Oração</button>
              <button onClick={() => setCurrentView(AppView.TASKS)} className={`flex items-center gap-4 w-full p-4 rounded-2xl hover:bg-white/5 transition-all ${currentView === AppView.TASKS ? 'bg-crentify-gold/10 text-crentify-gold border border-crentify-gold/20 font-bold' : 'text-white/60'}`}><ListChecks className="w-5 h-5"/> Tarefas</button>
              <button onClick={() => setCurrentView(AppView.PROFILE)} className={`flex items-center gap-4 w-full p-4 rounded-2xl hover:bg-white/5 transition-all ${currentView === AppView.PROFILE ? 'bg-crentify-gold/10 text-crentify-gold border border-crentify-gold/20 font-bold' : 'text-white/60'}`}><UserIcon className="w-5 h-5"/> Perfil</button>
            </nav>
            <Button onClick={() => setIsCreatePostOpen(true)} className="w-full py-4 rounded-2xl text-base shadow-xl">Postar Agora</Button>
          </div>
          <button onClick={() => { logoutUser(); setCurrentView(AppView.PUBLIC_LANDING); }} className="flex items-center gap-4 w-full p-4 rounded-2xl hover:bg-red-500/10 text-red-400 transition-all font-bold text-sm uppercase tracking-widest"><LogOut className="w-5 h-5"/> Sair</button>
        </header>

        <main className="flex-1 h-full overflow-y-auto no-scrollbar relative bg-crentify-bg/50 border-x border-white/5">
             {renderContent()}
        </main>

        <nav className="md:hidden fixed bottom-0 w-full bg-crentify-card/90 backdrop-blur-2xl border-t border-white/10 flex justify-around py-3 px-2 z-50 rounded-t-3xl shadow-[0_-10px_40px_rgba(0,0,0,0.5)]">
          <button onClick={() => setCurrentView(AppView.CRENTIFY)} className={`p-2 rounded-xl transition-all ${currentView === AppView.CRENTIFY ? 'text-crentify-gold bg-crentify-gold/10' : 'text-white/40'}`}><Home className="w-6 h-6"/></button>
          <button onClick={() => setCurrentView(AppView.BIBLE)} className={`p-2 rounded-xl transition-all ${currentView === AppView.BIBLE ? 'text-crentify-gold bg-crentify-gold/10' : 'text-white/40'}`}><BookOpen className="w-6 h-6"/></button>
          <button onClick={() => setIsCreatePostOpen(true)} className="w-14 h-14 bg-crentify-gold text-crentify-bg rounded-full flex items-center justify-center -mt-8 shadow-2xl ring-4 ring-crentify-bg active:scale-90 transition-all"><Plus className="w-8 h-8"/></button>
          <button onClick={() => setCurrentView(AppView.TASKS)} className={`p-2 rounded-xl transition-all ${currentView === AppView.TASKS ? 'text-crentify-gold bg-crentify-gold/10' : 'text-white/40'}`}><ListChecks className="w-6 h-6"/></button>
          <button onClick={() => setCurrentView(AppView.PROFILE)} className={`p-2 rounded-xl transition-all ${currentView === AppView.PROFILE ? 'text-crentify-gold bg-crentify-gold/10' : 'text-white/40'}`}><UserIcon className="w-6 h-6"/></button>
        </nav>
      </div>
    </div>
  );
}
