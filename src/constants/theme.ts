import { Category, Priority } from '../types/task';

export const THEME = {
  // Deep Cosmic Aurora Background
  background: {
    base: '#090914',
    gradient: ['#0d0b24', '#17113a', '#0d1d33', '#080816'],
    orb1: '#7c3aed', // Purple neon
    orb2: '#06b6d4', // Cyan neon
    orb3: '#ec4899', // Pink neon
  },

  // Glassmorphism Parameters
  glass: {
    blurIntensity: 45,
    tint: 'dark' as const,
    background: 'rgba(255, 255, 255, 0.08)',
    surfaceGradient: ['rgba(255, 255, 255, 0.15)', 'rgba(255, 255, 255, 0.03)'] as [string, string],
    cardGradient: ['rgba(255, 255, 255, 0.12)', 'rgba(255, 255, 255, 0.04)'] as [string, string],
    heroCardGradient: ['rgba(255, 255, 255, 0.18)', 'rgba(255, 255, 255, 0.06)'] as [string, string],
    border: 'rgba(255, 255, 255, 0.20)',
    borderLight: 'rgba(255, 255, 255, 0.10)',
    borderActive: 'rgba(168, 85, 247, 0.65)',
    shadowColor: '#000000',
    shadowOpacity: 0.35,
    shadowRadius: 18,
  },

  // Text Colors
  text: {
    primary: '#ffffff',
    secondary: '#cbd5e1',
    muted: '#94a3b8',
    subtle: '#64748b',
  },

  // Accents
  colors: {
    primary: '#8b5cf6', // Violet
    secondary: '#06b6d4', // Cyan
    accentPink: '#f43f5e',
    success: '#10b981',
    warning: '#f59e0b',
    danger: '#ef4444',
  },

  // Priority Styles
  priorities: {
    high: {
      label: 'Yüksek',
      color: '#f87171',
      bg: 'rgba(239, 68, 68, 0.2)',
      border: 'rgba(239, 68, 68, 0.5)',
      glow: '#ef4444',
    },
    medium: {
      label: 'Orta',
      color: '#fbbf24',
      bg: 'rgba(245, 158, 11, 0.2)',
      border: 'rgba(245, 158, 11, 0.5)',
      glow: '#f59e0b',
    },
    low: {
      label: 'Düşük',
      color: '#60a5fa',
      bg: 'rgba(59, 130, 246, 0.2)',
      border: 'rgba(59, 130, 246, 0.5)',
      glow: '#3b82f6',
    },
  } as Record<Priority, { label: string; color: string; bg: string; border: string; glow: string }>,

  // Categories
  categories: [
    { key: 'All', label: 'Tümü', icon: 'apps-outline', color: '#c084fc' },
    { key: 'Work', label: 'İş', icon: 'briefcase-outline', color: '#38bdf8' },
    { key: 'Personal', label: 'Kişisel', icon: 'person-outline', color: '#fb7185' },
    { key: 'Study', label: 'Eğitim', icon: 'book-outline', color: '#a78bfa' },
    { key: 'Health', label: 'Sağlık', icon: 'fitness-outline', color: '#34d399' },
    { key: 'Finance', label: 'Finans', icon: 'wallet-outline', color: '#facc15' },
  ] as { key: Category; label: string; icon: string; color: string }[],
};
