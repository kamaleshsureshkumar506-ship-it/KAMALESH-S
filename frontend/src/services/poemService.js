import {
  collection,
  doc,
  setDoc,
  deleteDoc,
  updateDoc,
  increment,
  arrayUnion,
  arrayRemove,
  onSnapshot,
  query
} from 'firebase/firestore';
import { db } from '../lib/firebase.js';
import {
  defaultKavithaigal,
  normalizePoemImage
} from '../data/index.jsx';
import {
  validateKavithaiSchema,
  validateCommentSchema,
  MAX_COMMENTS_PER_POEM,
  MAX_GLOBAL_COMMENTS
} from '../utils/security.js';

export const loadInitialKavithaigal = () => {
  try {
    const saved = localStorage.getItem('tamil_kavithaigal_data');
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) {
        const validated = parsed
          .map(validateKavithaiSchema)
          .filter(Boolean)
          .map(normalizePoemImage);

        if (validated.length === 0) {
          console.warn('All stored kavithaigal failed validation, using defaults');
          return defaultKavithaigal;
        }

        const existingIds = new Set(validated.map(k => k.id));
        const missingDefaults = defaultKavithaigal.filter(k => !existingIds.has(k.id));
        const merged = missingDefaults.length > 0 ? [...validated, ...missingDefaults] : validated;
        localStorage.setItem('tamil_kavithaigal_data', JSON.stringify(merged));
        return merged;
      }
    }
  } catch (err) {
    console.error('Error loading kavithaigal from localStorage:', err);
  }
  return defaultKavithaigal;
};

export const saveKavithaigalToStorage = (kavithaigalList) => {
  try {
    const validated = kavithaigalList
      .map(validateKavithaiSchema)
      .filter(Boolean);
    localStorage.setItem('tamil_kavithaigal_data', JSON.stringify(validated));
  } catch (err) {
    console.error('Error saving kavithaigal to localStorage:', err);
  }
};

export const subscribeToKavithaigal = (callback) => {
  const initial = loadInitialKavithaigal();
  if (Array.isArray(initial) && initial.length > 0) {
    try {
      callback(initial);
    } catch (e) {
      console.warn('Initial callback delivery error:', e);
    }
  }

  try {
    const q = query(collection(db, 'kavithaigal'));
    return onSnapshot(
      q,
      (snapshot) => {
        if (snapshot.empty) {
          defaultKavithaigal.forEach(async (k) => {
            try {
              await setDoc(doc(db, 'kavithaigal', k.id.toString()), k);
            } catch (e) {
              // Ignore permission error if Firestore write fails
            }
          });
          saveKavithaigalToStorage(defaultKavithaigal);
          callback(defaultKavithaigal);
        } else {
          const data = snapshot.docs.map(docSnap => normalizePoemImage(docSnap.data()));
          data.sort((a, b) => a.id - b.id);
          saveKavithaigalToStorage(data);
          callback(data);
        }
      },
      (err) => {
        console.warn('Firestore kavithaigal subscription error (retaining offline/cached data):', err);
        const fallback = loadInitialKavithaigal();
        callback(fallback);
      }
    );
  } catch (err) {
    console.warn('Firestore subscription failed to start (using offline/cached data):', err);
    const fallback = loadInitialKavithaigal();
    callback(fallback);
    return () => {};
  }
};

export const saveKavithaiToFirebase = async (poem) => {
  const validated = validateKavithaiSchema(normalizePoemImage(poem));
  if (!validated) return null;
  if (!validated.comments) validated.comments = [];

  try {
    const current = loadInitialKavithaigal();
    const idx = current.findIndex(k => k.id === validated.id);
    let updated;
    if (idx >= 0) {
      updated = [...current];
      updated[idx] = validated;
    } else {
      updated = [validated, ...current];
    }
    saveKavithaigalToStorage(updated);
  } catch (e) {
    console.error('LocalStorage save error:', e);
  }

  try {
    await setDoc(doc(db, 'kavithaigal', validated.id.toString()), validated);
  } catch (err) {
    console.warn('Firebase save failed (saved locally):', err);
  }
  return validated;
};

export const deleteKavithaiFromFirebase = async (poemId) => {
  try {
    const current = loadInitialKavithaigal();
    const updated = current.filter(k => k.id !== poemId);
    saveKavithaigalToStorage(updated);
  } catch (e) {
    console.error('LocalStorage delete error:', e);
  }

  try {
    await deleteDoc(doc(db, 'kavithaigal', poemId.toString()));
  } catch (err) {
    console.warn('Firebase delete failed (deleted locally):', err);
  }
};

export const likeKavithaiInFirebase = async (poemId, value) => {
  try {
    const current = loadInitialKavithaigal();
    const updated = current.map(p =>
      p.id === poemId ? { ...p, likes: Math.max(0, (p.likes || 0) + value) } : p
    );
    saveKavithaigalToStorage(updated);
  } catch (e) {}

  try {
    const ref = doc(db, 'kavithaigal', poemId.toString());
    await updateDoc(ref, {
      likes: increment(value)
    });
  } catch (err) {
    console.warn('Error updating likes in Firestore (updated locally):', err);
  }
};

export const addCommentToFirebase = async (poemId, comment) => {
  try {
    const validatedComment = validateCommentSchema(comment);
    if (!validatedComment) return;

    const current = loadInitialKavithaigal();
    const updated = current.map(p => {
      if (p.id === poemId) {
        const comments = p.comments || [];
        return { ...p, comments: [...comments, validatedComment].slice(-MAX_COMMENTS_PER_POEM) };
      }
      return p;
    });
    saveKavithaigalToStorage(updated);

    try {
      const ref = doc(db, 'kavithaigal', poemId.toString());
      await updateDoc(ref, {
        comments: arrayUnion(validatedComment)
      });
    } catch (err) {
      console.warn('Firestore error adding comment (saved locally):', err);
    }
  } catch (err) {
    console.error('Error adding comment: ', err);
  }
};

export const deleteCommentFromFirebase = async (poemId, comment) => {
  try {
    const current = loadInitialKavithaigal();
    const updated = current.map(p => {
      if (p.id === poemId) {
        const comments = (p.comments || []).filter(c => c.id !== comment.id && c.text !== comment.text);
        return { ...p, comments };
      }
      return p;
    });
    saveKavithaigalToStorage(updated);

    try {
      const ref = doc(db, 'kavithaigal', poemId.toString());
      await updateDoc(ref, {
        comments: arrayRemove(comment)
      });
    } catch (err) {
      console.warn('Firestore deleteComment failed (deleted locally):', err);
    }
  } catch (err) {
    console.error('Error deleting comment: ', err);
  }
};

export const loadPoemComments = (poemId) => {
  try {
    const saved = localStorage.getItem(`tamil_comments_poem_${poemId}`);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (!Array.isArray(parsed)) return [];
      return parsed
        .map(validateCommentSchema)
        .filter(Boolean)
        .slice(0, MAX_COMMENTS_PER_POEM);
    }
  } catch (err) {
    console.error('Error loading poem comments:', err);
  }
  return [
    {
      id: 1,
      author: 'அன்பரசு',
      text: 'மிகவும் அருமையான கவிதை! மனதைத் தொடும் வரிகள்.',
      date: 'செப் 02, 2026',
      role: 'user'
    }
  ];
};

export const savePoemComments = (poemId, commentsList) => {
  try {
    const validated = commentsList
      .map(validateCommentSchema)
      .filter(Boolean)
      .slice(0, MAX_COMMENTS_PER_POEM);
    localStorage.setItem(`tamil_comments_poem_${poemId}`, JSON.stringify(validated));
  } catch (err) {
    console.error('Error saving poem comments:', err);
  }
};

export const loadGlobalComments = () => {
  try {
    const saved = localStorage.getItem('tamil_global_comments');
    if (saved) {
      const parsed = JSON.parse(saved);
      if (!Array.isArray(parsed)) return [];
      return parsed
        .map(validateCommentSchema)
        .filter(Boolean)
        .slice(0, MAX_GLOBAL_COMMENTS);
    }
  } catch (err) {
    console.error('Error loading global comments:', err);
  }
  return [
    {
      id: 1,
      author: 'கவின் நிலா',
      text: 'தமிழ் கவிதைகளின் இந்த இணையதளம் மிகவும் நேர்த்தியாக உள்ளது! வாழ்த்துகள் கமலேஷ்.',
      date: 'செப் 01, 2026',
      role: 'user'
    },
    {
      id: 2,
      author: 'தமிழ்ச்செல்வன்',
      text: 'கவிதைகளின் வரிகளும் இசையும் அருமை. தொடர்ந்து புதிய கவிதைகளைப் படையுங்கள்!',
      date: 'செப் 03, 2026',
      role: 'user'
    }
  ];
};

export const saveGlobalComments = (commentsList) => {
  try {
    const validated = commentsList
      .map(validateCommentSchema)
      .filter(Boolean)
      .slice(0, MAX_GLOBAL_COMMENTS);
    localStorage.setItem('tamil_global_comments', JSON.stringify(validated));
  } catch (err) {
    console.error('Error saving global comments:', err);
  }
};
