import { useState, useEffect, useMemo } from 'react';
import { Analytics } from '@vercel/analytics/react';
import {
  ConfigProvider,
  theme,
  message
} from 'antd';
import { DEFAULT_CATEGORIES } from './data/index.jsx';
import {
  loadInitialKavithaigal,
  subscribeToKavithaigal,
  likeKavithaiInFirebase,
  addCommentToFirebase
} from './services/poemService.js';
import { subscribeToCategories } from './services/categoryService.js';
import LandingPage from './pages/LandingPage.jsx';
import UserView from './pages/UserView.jsx';
import PoemPage from './pages/PoemPage.jsx';
import {
  getCategorySlug,
  getCategoryNameFromSlug,
  getPoemUrl,
  findPoemBySlugOrId
} from './utils/slug.js';
import 'antd/dist/reset.css';

// ═══════════════════════════════════════════════════
// MAIN APP — Router
// ═══════════════════════════════════════════════════
function App() {
  const [currentPath, setCurrentPath] = useState(() => window.location.pathname);
  const [kavithaigal, setKavithaigal] = useState(() => loadInitialKavithaigal());
  const [customCategories, setCustomCategories] = useState([]);
  const [likesMap, setLikesMap] = useState({});
  const [likedIds, setLikedIds] = useState({});

  useEffect(() => {
    const onPop = () => {
      setCurrentPath(window.location.pathname);
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const navigate = (path) => {
    if (window.location.pathname !== path) {
      window.history.pushState({}, '', path);
      setCurrentPath(path);
      window.scrollTo(0, 0);
    }
  };

  useEffect(() => {
    const unsubscribe = subscribeToKavithaigal((data) => {
      if (Array.isArray(data) && data.length > 0) {
        setKavithaigal(data);
      }
    });
    return () => {
      if (typeof unsubscribe === 'function') unsubscribe();
    };
  }, []);

  useEffect(() => {
    const unsub = subscribeToCategories((cats) => {
      setCustomCategories(cats || []);
    });
    return () => {
      if (typeof unsub === 'function') unsub();
    };
  }, []);

  const allCategoriesList = useMemo(() => {
    const map = new Map();
    DEFAULT_CATEGORIES.forEach(c => map.set(c.name, c));
    (customCategories || []).forEach(c => {
      if (c && c.name) {
        map.set(c.name, {
          name: c.name,
          emoji: c.emoji || '📖',
          en: c.en || c.name
        });
      }
    });
    kavithaigal.forEach(k => {
      if (k && k.category && !map.has(k.category)) {
        map.set(k.category, {
          name: k.category,
          emoji: '📜',
          en: k.category
        });
      }
    });
    return Array.from(map.values());
  }, [customCategories, kavithaigal]);

  const categoryEmojiMap = useMemo(() => Object.fromEntries(allCategoriesList.map(c => [c.name, c.emoji])), [allCategoriesList]);

  const handleLike = (id, e) => {
    if (e && e.stopPropagation) e.stopPropagation();
    const isLiked = likedIds[id];
    const diff = isLiked ? -1 : 1;
    setLikedIds(prev => ({ ...prev, [id]: !isLiked }));
    setLikesMap(prev => ({
      ...prev,
      [id]: (prev[id] ?? 0) + diff
    }));
    setKavithaigal(prev => prev.map(p => p.id === id ? { ...p, likes: Math.max(0, (p.likes || 0) + diff) } : p));
    likeKavithaiInFirebase(id, diff);
    if (!isLiked) {
      message.success('நன்றி! கவிதை உங்களுக்கு பிடித்துள்ளது ❤️');
    }
  };

  const handleShare = (kavithai, e) => {
    if (e && e.stopPropagation) e.stopPropagation();
    const fullUrl = window.location.origin + getPoemUrl(kavithai);
    const text = `${kavithai.title}\n\n${kavithai.content}\n\n- ${kavithai.author}\n${fullUrl}`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text);
      message.success('கவிதை இணைப்பு & வரிகள் நகலெடுக்கப்பட்டது!');
    }
  };

  const handleAddComment = (poemId, newComment) => {
    addCommentToFirebase(poemId, newComment);
    setKavithaigal(prev => prev.map(p => p.id === poemId ? {
      ...p,
      comments: [...(p.comments || []), newComment]
    } : p));
  };

  // Route matching
  const cleanPath = (currentPath || '/').replace(/\/+$/, '') || '/';
  const parts = cleanPath.slice(1).split('/').filter(Boolean);

  let activeView = 'landing';
  let matchedPoem = null;
  let activeCategory = null;

  if (parts.length === 2) {
    const [catSlug, poemSlug] = parts;
    matchedPoem = findPoemBySlugOrId(poemSlug, kavithaigal);
    if (matchedPoem) {
      activeView = 'poem';
    } else {
      const catName = getCategoryNameFromSlug(catSlug, allCategoriesList);
      activeCategory = catName || null;
      activeView = 'user';
    }
  } else if (parts.length === 1) {
    if (parts[0] === 'categories' || parts[0] === 'user') {
      activeView = 'user';
      activeCategory = null;
    } else {
      const catName = getCategoryNameFromSlug(parts[0], allCategoriesList);
      if (catName) {
        activeView = 'user';
        activeCategory = catName;
      } else {
        activeView = 'landing';
      }
    }
  } else {
    activeView = 'landing';
  }

  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: '#e07f2e',
          colorInfo: '#e07f2e',
          colorLink: '#d06a24',
          colorBgBase: '#f3f6fa',
          colorText: '#1a2639',
          colorTextSecondary: '#5b6b80',
          fontFamily: "'Noto Sans Tamil', 'Noto Serif Tamil', sans-serif",
          borderRadius: 12,
        },
        algorithm: theme.defaultAlgorithm,
      }}
    >
      {activeView === 'poem' && matchedPoem && (
        <PoemPage
          poem={matchedPoem}
          allPoems={kavithaigal}
          categoryEmojiMap={categoryEmojiMap}
          onBackToCategory={() => navigate('/' + getCategorySlug(matchedPoem.category))}
          onNavigateToPoem={(p) => navigate(getPoemUrl(p))}
          onNavigateHome={() => navigate('/')}
          onLike={handleLike}
          onShare={handleShare}
          liked={!!likedIds[matchedPoem.id]}
          totalLikes={(matchedPoem.likes || 0) + (likesMap[matchedPoem.id] ?? 0)}
          onAddComment={handleAddComment}
        />
      )}
      {activeView === 'user' && (
        <UserView
          onBack={() => navigate('/')}
          initialCategory={activeCategory}
          onSelectPoem={(poem) => navigate(getPoemUrl(poem))}
          navigate={navigate}
          kavithaigal={kavithaigal}
          likesMap={likesMap}
          likedIds={likedIds}
          onLike={handleLike}
          onShare={handleShare}
          onAddComment={handleAddComment}
        />
      )}
      {activeView === 'landing' && (
        <LandingPage
          onUserLogin={() => navigate('/categories')}
        />
      )}
      <Analytics />
    </ConfigProvider>
  );
}

export default App;
