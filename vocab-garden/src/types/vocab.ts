export type CEFRLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';

export type GrowthStage = 'seed' | 'sprout' | 'bloom' | 'starlight';

export type DeckCategory =
  | 'Daily'
  | 'Business'
  | 'Travel'
  | 'Academic'
  | 'Idioms'
  | 'Custom';

export interface ExampleSentence {
  en: string;
  tr: string;
}

export interface VocabWord {
  id: string;
  word: string;
  phonetic?: string;
  partOfSpeech: string;
  meaningTr: string;
  level: CEFRLevel;
  category: DeckCategory;
  examples: [ExampleSentence, ExampleSentence];
  streak: number;
  isKnown: boolean;
  addedDate: string; // YYYY-MM-DD
  lastReviewedAt?: number;
  isCustom?: boolean;
  cambridgeUrl?: string;
}

export interface GardenStats {
  dewdrops: number;
  dailyAddedCount: number;
  dailyReviewedCount: number;
  dailyGoal: number;
  dayStreak: number;
  knownCount: number;
  stageCounts: Record<GrowthStage, number>;
}

export type QuizMode = 'smart_level_known' | 'known_only' | 'level_only';

export interface QuizQuestion {
  id: string;
  word: VocabWord;
  direction: 'en_to_tr' | 'tr_to_en';
  prompt: string;
  correctAnswer: string;
  options: string[];
}

export type ActiveTab = 'garden' | 'flashcards' | 'quiz' | 'lexicon';
