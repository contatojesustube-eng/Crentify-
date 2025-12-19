
export enum AppView {
  PUBLIC_LANDING = 'PUBLIC_LANDING',
  PUBLIC_ARTICLE = 'PUBLIC_ARTICLE',
  PUBLIC_BIBLE = 'PUBLIC_BIBLE',
  PUBLIC_ABOUT = 'PUBLIC_ABOUT',
  PUBLIC_CONTACT = 'PUBLIC_CONTACT',
  PUBLIC_TERMS = 'PUBLIC_TERMS',
  PUBLIC_PRIVACY = 'PUBLIC_PRIVACY',
  PUBLIC_CONTENT_POLICY = 'PUBLIC_CONTENT_POLICY',
  PUBLIC_MODERATION = 'PUBLIC_MODERATION',
  LOGIN = 'LOGIN',
  CRENTIFY = 'CRENTIFY',
  FEED = 'FEED',
  BIBLE = 'BIBLE',
  PRAYER = 'PRAYER',
  MARKETPLACE = 'MARKETPLACE',
  TASKS = 'TASKS', // Nova aba principal
  PROFILE = 'PROFILE',
  USER_PROFILE = 'USER_PROFILE',
  COMMUNITIES = 'COMMUNITIES',
  ADMIN = 'ADMIN',
  ADMIN_EDITORIAL = 'ADMIN_EDITORIAL'
}

export type PrivacyLevel = 'PUBLIC' | 'PRIVATE' | 'FRIENDS' | 'COMMUNITY';
export type PostCategory = 'GERAL' | 'ORACAO' | 'ESTUDO' | 'TESTEMUNHO' | 'LOUVOR' | 'NOTICIA' | 'PROFECIA' | 'NEGOCIOS';
export type RecurrenceType = 'NONE' | 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'YEARLY';

export interface Task {
  id: string;
  userId: string;
  title: string;
  description?: string;
  date: string; // ISO format
  recurrence: RecurrenceType;
  daysOfWeek?: number[]; // 0-6 (Sunday-Saturday)
  isDone: boolean;
  relatedPostId?: string;
}

export interface UserBibleData {
  favorites: string[]; 
  notes: { [key: string]: string }; 
  readChapters: string[]; 
}

export interface User {
  id: string;
  name: string;
  handle?: string;
  email: string;
  password?: string;
  avatar?: string;
  isAdmin: boolean;
  donatedAmount?: number;
  bio?: string;
  links?: string[];
  lastProfileUpdate?: number;
  followers: string[];
  following: string[];
  communities: string[];
  savedPosts: string[];
  bibleData: UserBibleData;
  privacy: {
    posts: PrivacyLevel;
    favorites: PrivacyLevel;
    notes: PrivacyLevel;
    history: PrivacyLevel;
  };
}

export interface Post {
  id: string;
  author: User;
  content: string;
  mediaUrl?: string;
  mediaType?: 'image' | 'video' | 'audio' | 'document'; 
  fileName?: string;
  category?: PostCategory;
  likes: number;
  comments: number;
  commentsList?: Comment[];
  timestamp: string;
  communityId?: string;
  isAnswered?: boolean;
}

export interface Community {
  id: string;
  name: string;
  description: string;
  image: string;
  members: string[];
  admins: string[];
  isPrivate: boolean;
  pendingRequests: string[];
}

export interface Comment {
  id: string;
  author: User;
  text: string;
  timestamp: string;
}

export interface Article {
  id: string;
  title: string;
  excerpt: string;
  content: string;
  authorName: string;
  date: string;
  imageUrl: string;
  category: string;
  visibility: 'PUBLIC' | 'PRIVATE';
}

export interface StaticPage {
  id: string;
  title: string;
  content: string;
  lastUpdated: string;
}

export interface Product {
  id: string;
  seller: User;
  title: string;
  price: number;
  image: string;
  category: string;
}

export interface BibleUploadFormat {
  version: string;
  books: {
    name: string;
    chapters: {
      number: number;
      verses: {
        number: number;
        text: string;
      }[];
    }[];
  }[];
}

// Fixed missing PrayerRequest interface exported for mockData.ts
export interface PrayerRequest {
  id: string;
  authorName: string;
  content: string;
  prayingCount: number;
  isAnswered: boolean;
  timestamp: string;
}
