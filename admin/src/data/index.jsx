import { HeartOutlined, StarOutlined, FireOutlined, CrownOutlined, EditOutlined, BookOutlined, BulbOutlined, CompassOutlined, TeamOutlined, ReadOutlined } from '@ant-design/icons';
import { kaadhalKavithaigal } from './kavithaigal/kaadhal.js';
import { tamilKavithaigal } from './kavithaigal/tamil.js';
import { iyarkaiKavithaigal } from './kavithaigal/iyarkai.js';
import { vaazhkaiKavithaigal } from './kavithaigal/vaazhkai.js';
import { natpuKavithaigal } from './kavithaigal/natpu.js';

export const DEFAULT_KAVITHAI_IMAGE = '/kavingnar-kamalesh.jpg';

export const normalizePoemImage = (poem) => {
  if (!poem) return poem;
  const isUnsplash = typeof poem.image === 'string' && poem.image.includes('images.unsplash.com');
  const isEmpty = !poem.image || String(poem.image).trim() === '';
  if (isUnsplash || isEmpty) {
    return { ...poem, image: DEFAULT_KAVITHAI_IMAGE };
  }
  return poem;
};

export const defaultKavithaigal = [
  ...kaadhalKavithaigal,
  ...tamilKavithaigal,
  ...iyarkaiKavithaigal,
  ...vaazhkaiKavithaigal,
  ...natpuKavithaigal
].map(normalizePoemImage);

const categoryConfigs = [
  { name: 'காதல்', icon: HeartOutlined },
  { name: 'தமிழ்', icon: StarOutlined },
  { name: 'இயற்கை', icon: FireOutlined },
  { name: 'நட்பு', icon: EditOutlined },
  { name: 'ஊக்கம்', icon: BulbOutlined },
  { name: 'தத்துவம்', icon: CompassOutlined },
  { name: 'சமூகம்', icon: TeamOutlined },
  { name: 'கல்வி', icon: ReadOutlined },
  { name: 'வாழ்க்கை', icon: CrownOutlined }
];

export const getCategoriesWithCount = (kavithaigalList = defaultKavithaigal) => [
  { name: 'அனைத்தும்', icon: <BookOutlined />, count: kavithaigalList.length },
  ...categoryConfigs.map(config => ({
    name: config.name,
    icon: <config.icon />,
    count: kavithaigalList.filter(k => k.category === config.name).length
  }))
];

export const DEFAULT_CATEGORIES = [
  { name: 'காதல்', emoji: '❤️', en: 'Kadhal (Love)' },
  { name: 'தமிழ்', emoji: '⭐', en: 'Tamil' },
  { name: 'இயற்கை', emoji: '🌿', en: 'Iyarkai (Nature)' },
  { name: 'நட்பு', emoji: '🤝', en: 'Natpu (Friendship)' },
  { name: 'ஊக்கம்', emoji: '🔥', en: 'Ookkam (Motivation)' },
  { name: 'தத்துவம்', emoji: '🧠', en: 'Thathuvam (Philosophy)' },
  { name: 'சமூகம்', emoji: '🏛️', en: 'Samuugam (Society)' },
  { name: 'கல்வி', emoji: '📚', en: 'Kalvi (Education)' },
  { name: 'வாழ்க்கை', emoji: '👑', en: 'Vaazhkai (Life)' }
];

export const categories = getCategoriesWithCount(defaultKavithaigal);
