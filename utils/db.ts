import { BibleUploadFormat } from '../types';

const DB_NAME = 'CrentifyDB';
const DB_VERSION = 1;
const STORE_NAME = 'bible';

export const initDB = (): Promise<IDBDatabase> => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = (event) => reject('Erro ao abrir banco de dados');

    request.onsuccess = (event) => {
      resolve((event.target as IDBOpenDBRequest).result);
    };

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
  });
};

export const saveBibleToDB = async (data: BibleUploadFormat): Promise<void> => {
  const db = await initDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction([STORE_NAME], 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.put(data, 'full_bible');

    request.onsuccess = () => resolve();
    request.onerror = () => reject('Erro ao salvar Bíblia');
  });
};

export const loadBibleFromDB = async (): Promise<BibleUploadFormat | null> => {
  const db = await initDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction([STORE_NAME], 'readonly');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.get('full_bible');

    request.onsuccess = () => {
      resolve(request.result || null);
    };
    request.onerror = () => reject('Erro ao carregar Bíblia');
  });
};