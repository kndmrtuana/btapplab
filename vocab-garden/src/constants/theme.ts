import { CEFRLevel, DeckCategory, GrowthStage } from '../types/vocab';

export const TWINKLE_THEME = {
  sky: {
    base: '#EEF2FF',
    gradient: ['#E8EEFF', '#EDE9FE', '#E0F2FE', '#ECFDF5'] as const,
    nebulaPurple: '#7C3AED',
    nebulaMint: '#059669',
    nebulaCyan: '#0284C7',
    starGold: '#F59E0B',
  },

  glass: {
    blurIntensity: 55,
    tint: 'light' as const,
    cardBg: 'rgba(255, 255, 255, 0.90)',
    cardGradient: ['rgba(255, 255, 255, 0.96)', 'rgba(248, 250, 252, 0.88)'] as [
      string,
      string
    ],
    heroGradient: [
      'rgba(255, 255, 255, 0.98)',
      'rgba(245, 243, 255, 0.95)',
      'rgba(236, 253, 245, 0.92)',
    ] as [string, string, string],
    border: 'rgba(109, 40, 217, 0.25)',
    borderSoft: 'rgba(15, 23, 42, 0.14)',
    borderActive: '#D97706',
    surface: 'rgba(15, 23, 42, 0.05)',
    surfaceStrong: 'rgba(15, 23, 42, 0.09)',
    divider: 'rgba(15, 23, 42, 0.10)',
  },

  text: {
    primary: '#0F172A',
    secondary: '#334155',
    muted: '#475569',
    subtle: '#64748B',
  },

  accents: {
    gold: '#B45309',
    amber: '#D97706',
    lavender: '#6D28D9',
    violet: '#7C3AED',
    mint: '#047857',
    emerald: '#059669',
    cyan: '#0369A1',
    rose: '#BE123C',
    danger: '#DC2626',
  },

  levels: {
    A1: { label: 'A1 • Başlangıç', short: 'A1', color: '#047857', bg: 'rgba(16, 185, 129, 0.16)' },
    A2: { label: 'A2 • Temel', short: 'A2', color: '#0369A1', bg: 'rgba(14, 165, 233, 0.16)' },
    B1: { label: 'B1 • Orta Altı', short: 'B1', color: '#6D28D9', bg: 'rgba(139, 92, 246, 0.16)' },
    B2: { label: 'B2 • Orta Üstü', short: 'B2', color: '#B45309', bg: 'rgba(245, 158, 11, 0.18)' },
    C1: { label: 'C1 • İleri', short: 'C1', color: '#C2410C', bg: 'rgba(249, 115, 22, 0.16)' },
    C2: { label: 'C2 • Uzman', short: 'C2', color: '#BE123C', bg: 'rgba(244, 63, 94, 0.16)' },
  } as Record<CEFRLevel, { label: string; short: string; color: string; bg: string }>,

  stages: {
    seed: { label: 'Tohum', emoji: '🌱', color: '#475569', bg: 'rgba(71, 85, 105, 0.14)' },
    sprout: { label: 'Filiz', emoji: '🌿', color: '#047857', bg: 'rgba(16, 185, 129, 0.16)' },
    bloom: { label: 'Çiçek', emoji: '🌸', color: '#BE185D', bg: 'rgba(236, 72, 153, 0.16)' },
    starlight: { label: 'Yıldız Çiçeği', emoji: '✨', color: '#B45309', bg: 'rgba(245, 158, 11, 0.18)' },
  } as Record<GrowthStage, { label: string; emoji: string; color: string; bg: string }>,

  categories: [
    { key: 'Daily', label: 'Günlük Hayat', icon: 'sunny-outline', color: '#B45309' },
    { key: 'Business', label: 'İş & Kariyer', icon: 'briefcase-outline', color: '#0369A1' },
    { key: 'Travel', label: 'Seyahat', icon: 'airplane-outline', color: '#047857' },
    { key: 'Academic', label: 'Akademik & Teknoloji', icon: 'planet-outline', color: '#6D28D9' },
    { key: 'Idioms', label: 'Deyimler', icon: 'sparkles-outline', color: '#BE123C' },
    { key: 'Custom', label: 'Benim Eklediklerim', icon: 'leaf-outline', color: '#3F6212' },
  ] as { key: DeckCategory; label: string; icon: string; color: string }[],
};

export const getGrowthStage = (streak: number): GrowthStage => {
  if (streak >= 5) return 'starlight';
  if (streak >= 3) return 'bloom';
  if (streak >= 1) return 'sprout';
  return 'seed';
};
