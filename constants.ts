
import { Theme, Category } from './types';

export const THEMES: Theme[] = [
  { id: 'crimson', primary: '#e11d48', bg: '#0f0206', cardBg: 'rgba(30, 10, 18, 0.95)' },
  { id: 'indigo', primary: '#6366f1', bg: '#020617', cardBg: 'rgba(15, 20, 40, 0.95)' },
  { id: 'emerald', primary: '#10b981', bg: '#020f0a', cardBg: 'rgba(6, 25, 15, 0.95)' },
  { id: 'amber', primary: '#f59e0b', bg: '#0f0a02', cardBg: 'rgba(25, 20, 5, 0.95)' },
  { id: 'violet', primary: '#7c3aed', bg: '#0a0212', cardBg: 'rgba(20, 10, 35, 0.95)' },
  { id: 'rose', primary: '#f43f5e', bg: '#0f0206', cardBg: 'rgba(40, 10, 20, 0.95)' },
  { id: 'ocean', primary: '#0ea5e9', bg: '#020a0f', cardBg: 'rgba(10, 20, 40, 0.95)' },
  { id: 'sunset', primary: '#f97316', bg: '#0f0502', cardBg: 'rgba(40, 15, 10, 0.95)' },
];

export const INITIAL_CATEGORIES: Category[] = [
  { name: 'Bienvenida', emoji: '👋' },
  { name: 'Ventas', emoji: '💰' }
];

export const EMOJI_LIST = [
  "😊", "🚀", "✨", "✅", "🔥", "🎯", "💰", "📞", "🤝", "⚽", 
  "🏀", "🏆", "🥇", "💪", "🏃", "⚡", "🏅", "🏟️", "🏎️", "🥊", 
  "🥎", "⛳", "🏋️", "🥋", "🧗", "🛹", "👋", "💡", "📢", "💎"
];
