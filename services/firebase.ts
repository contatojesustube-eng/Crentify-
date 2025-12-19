
import { auth, db } from '../firebaseConfig';
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut, 
  updateProfile
} from 'firebase/auth';
import { 
  collection, 
  addDoc, 
  query, 
  orderBy, 
  onSnapshot, 
  serverTimestamp,
  doc,
  setDoc,
  getDoc,
  updateDoc,
  deleteDoc
} from 'firebase/firestore';
import { User, Post, PostCategory } from '../types';
import { MOCK_USER, ADMIN_EMAILS } from '../mockData';

// --- AUTENTICAÇÃO ---

export const registerUser = async (email: string, pass: string, name: string) => {
  const userCredential = await createUserWithEmailAndPassword(auth, email, pass);
  const user = userCredential.user;
  
  await updateProfile(user, {
    displayName: name,
    photoURL: `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=random`
  });

  const newUser: User = {
    ...MOCK_USER,
    id: user.uid,
    name: name,
    email: email,
    avatar: user.photoURL || '',
    isAdmin: ADMIN_EMAILS.includes(email.toLowerCase()), 
    bibleData: { favorites: [], notes: {}, readChapters: [] },
    savedPosts: [],
    communities: [],
    followers: [],
    following: []
  };

  await setDoc(doc(db, "users", user.uid), newUser);
  return newUser;
};

export const loginUser = async (email: string, pass: string) => {
  const userCredential = await signInWithEmailAndPassword(auth, email, pass);
  const userDoc = await getDoc(doc(db, "users", userCredential.user.uid));
  
  if (userDoc.exists()) {
    let userData = userDoc.data() as User;
    if (userData.email && ADMIN_EMAILS.includes(userData.email.toLowerCase())) {
        userData.isAdmin = true;
    }
    return userData;
  } else {
    return { 
      ...MOCK_USER, 
      id: userCredential.user.uid, 
      email: email, 
      name: userCredential.user.displayName || 'Usuário',
      isAdmin: ADMIN_EMAILS.includes(email.toLowerCase())
    };
  }
};

export const logoutUser = async () => {
  await signOut(auth);
};

// --- POSTS (FEED & ORAÇÃO) ---

// Updated mediaType to include 'document' to fix type mismatch in App.tsx
export const createPost = async (content: string, user: User, mediaUrl?: string, mediaType?: 'image'|'video'|'audio'|'document', category?: PostCategory, extraData?: any) => {
  await addDoc(collection(db, "posts"), {
    author: user,
    content,
    mediaUrl: mediaUrl || null,
    mediaType: mediaType || null,
    category: category || 'GERAL',
    likes: 0,
    commentsList: [],
    timestamp: new Date().toISOString(),
    createdAt: serverTimestamp(),
    ...extraData
  });
};

export const updatePost = async (postId: string, data: Partial<Post>) => {
  const postRef = doc(db, "posts", postId);
  await updateDoc(postRef, data as any);
};

export const deletePost = async (postId: string) => {
  await deleteDoc(doc(db, "posts", postId));
};

export const subscribeToPosts = (callback: (posts: Post[]) => void) => {
  const q = query(collection(db, "posts"), orderBy("createdAt", "desc"));
  
  const unsubscribe = onSnapshot(q, (snapshot) => {
    const posts = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })) as Post[];
    callback(posts);
  });
  
  return unsubscribe;
};
