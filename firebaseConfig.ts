
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyAyy2m-OdN4EtgvY_M6Kefs2w5eMXJi5RM",
  authDomain: "crentify-app.firebaseapp.com",
  projectId: "crentify-app",
  storageBucket: "crentify-app.firebasestorage.app",
  messagingSenderId: "533385495072",
  appId: "1:533385495072:web:65aa8e97c065373d9ab245"
};

// Inicializa o Firebase (Modular)
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
