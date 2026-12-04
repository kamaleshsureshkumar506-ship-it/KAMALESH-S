import { collection, doc, setDoc, onSnapshot, query } from 'firebase/firestore';
import { db } from '../lib/firebase.js';
import { sanitizeText } from '../utils/security.js';

export const loadCustomCategories = () => {
  try {
    const saved = localStorage.getItem('tamil_custom_categories');
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (err) {
    console.error('Error loading custom categories:', err);
  }
  return [];
};

export const saveCustomCategories = (list) => {
  try {
    localStorage.setItem('tamil_custom_categories', JSON.stringify(list));
  } catch (err) {
    console.error('Error saving custom categories:', err);
  }
};

export const subscribeToCategories = (callback) => {
  try {
    const q = query(collection(db, 'categories'));
    return onSnapshot(
      q,
      (snapshot) => {
        if (!snapshot.empty) {
          const data = snapshot.docs.map(docSnap => docSnap.data());
          saveCustomCategories(data);
          callback(data);
        } else {
          const local = loadCustomCategories();
          callback(local);
        }
      },
      (err) => {
        console.warn('Firestore categories subscription error, falling back to local:', err);
        callback(loadCustomCategories());
      }
    );
  } catch (err) {
    console.warn('Firestore categories error:', err);
    callback(loadCustomCategories());
    return () => {};
  }
};

export const saveCategoryToFirebase = async (category) => {
  const sanitized = {
    name: sanitizeText(category.name).trim(),
    emoji: (category.emoji || '📖').trim(),
    en: sanitizeText(category.en || category.name).trim(),
    createdAt: Date.now()
  };
  if (!sanitized.name) return null;

  const existing = loadCustomCategories();
  if (!existing.some(c => c.name === sanitized.name)) {
    const updated = [...existing, sanitized];
    saveCustomCategories(updated);
  }

  try {
    await setDoc(doc(db, 'categories', sanitized.name), sanitized);
  } catch (err) {
    console.error('Error saving category to Firebase:', err);
  }
  return sanitized;
};
