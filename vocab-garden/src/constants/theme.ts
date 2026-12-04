import { CEFRLevel, DeckCategory, GrowthStage } from '../types/vocab';

export const TWINKLE_THEME = {
  sky: {
    base: '#060818',
    gradient: ['#050717', '#131136', '#0e2439', '#070a1c'] as const,
    nebulaPurple: '#7c3aed',
    nebulaMint: '#10b981',
    nebulaCyan: '#0ea5e9',
    starGold: '#fde047',
  },

  glass: {
    blurIntensity: 42,
    tint: 'dark' as const,
    cardBg: 'rgba(18, 21, 52, 0.56)',
    cardGradient: ['rgba(255, 255, 255, 0.14)', 'rgba(255, 255, 255, 0.04)'] as [string, string],
    heroGradient: ['rgba(253, 224, 71, 0.14)', 'rgba(139, 92, 246, 0.12)', 'rgba(16, 185, 129, 0.08)'] as [
      string,
      string,
      string
    ],
    border: 'rgba(253, 224, 71, 0.22)',
    borderSoft: 'rgba(255, 255, 255, 0.16)',
    borderActive: 'rgba(253, 224, 71, 0.65)',
  },

  text: {
    primary: '#F8FAFC',
    secondary: '#CBD5E1',
    muted: '#94A3B8',
    subtle: '#64748B',
  },

  accents: {
    gold: '#FDE047',
    amber: '#F59E0B',
    lavender: '#C084FC',
    violet: '#8B5CF6',
    mint: '#34D399',
    emerald: '#10B981',
    cyan: '#38BDF8',
    rose: '#FB7185',
    danger: '#EF4444',
  },

  levels: {
    A1: { label: 'A1 • Başlangıç', short: 'A1', color: '#34D399', bg: 'rgba(52, 211, 153, 0.18)' },
    A2: { label: 'A2 • Temel', short: 'A2', color: '#38BDF8', bg: 'rgba(56, 189, 248, 0.18)' },
    B1: { label: 'B1 • Orta Altı', short: 'B1', color: '#A78BFA', bg: 'rgba(167, 139, 250, 0.18)' },
    B2: { label: 'B2 • Orta Üstü', short: 'B2', color: '#FDE047', bg: 'rgba(253, 224, 71, 0.18)' },
    C1: { label: 'C1 • İleri', short: 'C1', color: '#FB923C', bg: 'rgba(251, 146, 60, 0.18)' },
    C2: { label: 'C2 • Uzman', short: 'C2', color: '#FB7185', bg: 'rgba(251, 113, 133, 0.18)' },
  } as Record<CEFRLevel, { label: string; short: string; color: string; bg: string }>,

  stages: {
    seed: { label: 'Tohum', emoji: '🌱', color: '#94A3B8', bg: 'rgba(148, 163, 184, 0.16)' },
    sprout: { label: 'Filiz', emoji: '🌿', color: '#34D399', bg: 'rgba(52, 211, 153, 0.18)' },
    bloom: { label: 'Çiçek', emoji: '🌸', color: '#F472B6', bg: 'rgba(244, 114, 182, 0.18)' },
    starlight: { label: 'Yıldız Çiçeği', emoji: '✨', color: '#FDE047', bg: 'rgba(253, 224, 71, 0.22)' },
  } as Record<GrowthStage, { label: string; emoji: string; color: string; bg: string }>,

  categories: [
    { key: 'Daily', label: 'Günlük Hayat', icon: 'sunny-outline', color: '#FDE047' },
    { key: 'Business', label: 'İş & Kariyer', icon: 'briefcase-outline', color: '#38BDF8' },
    { key: 'Travel', label: 'Seyahat', icon: 'airplane-outline', color: '#34D399' },
    { key: 'Academic', label: 'Akademik & Teknoloji', icon: 'planet-outline', color: '#C084FC' },
    { key: 'Idioms', label: 'Deyimler', icon: 'sparkles-outline', color: '#FB7185' },
    { key: 'Custom', label: 'Benim Eklediklerim', icon: 'leaf-outline', color: '#A3E635' },
  ] as { key: DeckCategory; label: string; icon: string; color: string }[],
};

export const getGrowthStage = (streak: number): GrowthStage => {
  if (streak >= 5) return 'starlight';
  if (streak >= 3) return 'bloom';
  if (streak >= 1) return 'sprout';
  return 'seed';
};
