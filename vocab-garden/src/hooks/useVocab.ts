import { useCallback, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import { INITIAL_VOCAB_WORDS } from '../data/initialWords';
import { getGrowthStage } from '../constants/theme';
import {
  CEFRLevel,
  DeckCategory,
  ExampleSentence,
  GardenStats,
  GrowthStage,
  VocabWord,
} from '../types/vocab';
import { getTodayDateString } from '../utils/vocabHelpers';
import { getCambridgeDictionaryUrl } from '../utils/cambridge';

const WORDS_STORAGE_KEY = '@vocab_garden_words_v1';
const META_STORAGE_KEY = '@vocab_garden_meta_v1';

interface StoredMeta {
  userLevel: CEFRLevel;
  dewdrops: number;
  dailyReviewedCount: number;
  dailyGoal: number;
  dayStreak: number;
  lastActiveDate: string;
}

const DEFAULT_META: StoredMeta = {
  userLevel: 'B1',
  dewdrops: 45,
  dailyReviewedCount: 0,
  dailyGoal: 10,
  dayStreak: 1,
  lastActiveDate: getTodayDateString(),
};

export const useVocab = () => {
  const [words, setWords] = useState<VocabWord[]>(INITIAL_VOCAB_WORDS);
  const [meta, setMeta] = useState<StoredMeta>(DEFAULT_META);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    const loadState = async () => {
      try {
        const [storedWords, storedMeta] = await Promise.all([
          AsyncStorage.getItem(WORDS_STORAGE_KEY),
          AsyncStorage.getItem(META_STORAGE_KEY),
        ]);

        if (storedWords) {
          const parsed = JSON.parse(storedWords);
          if (Array.isArray(parsed) && parsed.length > 0) {
            setWords(parsed);
          }
        } else {
          await AsyncStorage.setItem(
            WORDS_STORAGE_KEY,
            JSON.stringify(INITIAL_VOCAB_WORDS)
          );
        }

        if (storedMeta) {
          const parsedMeta: StoredMeta = JSON.parse(storedMeta);
          const today = getTodayDateString();
          if (parsedMeta.lastActiveDate !== today) {
            const refreshed: StoredMeta = {
              ...parsedMeta,
              dailyReviewedCount: 0,
              dayStreak: parsedMeta.dayStreak + 1,
              lastActiveDate: today,
            };
            setMeta(refreshed);
            await AsyncStorage.setItem(META_STORAGE_KEY, JSON.stringify(refreshed));
          } else {
            setMeta(parsedMeta);
          }
        } else {
          await AsyncStorage.setItem(META_STORAGE_KEY, JSON.stringify(DEFAULT_META));
        }
      } catch (err) {
        console.error('Vocab Garden verisi yüklenirken hata:', err);
      } finally {
        setIsLoading(false);
      }
    };

    loadState();
  }, []);

  const persistWords = useCallback(async (nextWords: VocabWord[]) => {
    setWords(nextWords);
    try {
      await AsyncStorage.setItem(WORDS_STORAGE_KEY, JSON.stringify(nextWords));
    } catch (err) {
      console.error('Kelimeler kaydedilirken hata:', err);
    }
  }, []);

  const persistMeta = useCallback(async (nextMeta: StoredMeta) => {
    setMeta(nextMeta);
    try {
      await AsyncStorage.setItem(META_STORAGE_KEY, JSON.stringify(nextMeta));
    } catch (err) {
      console.error('İstatistik kaydedilirken hata:', err);
    }
  }, []);

  const setUserLevel = useCallback(
    async (level: CEFRLevel) => {
      Haptics.selectionAsync().catch(() => {});
      await persistMeta({ ...meta, userLevel: level });
    },
    [meta, persistMeta]
  );

  const setDailyGoal = useCallback(
    async (goal: number) => {
      Haptics.selectionAsync().catch(() => {});
      await persistMeta({ ...meta, dailyGoal: goal });
    },
    [meta, persistMeta]
  );

  const resetToDefaults = useCallback(async () => {
    await persistWords(INITIAL_VOCAB_WORDS);
    await persistMeta({
      ...DEFAULT_META,
      lastActiveDate: getTodayDateString(),
    });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(
      () => {}
    );
  }, [persistWords, persistMeta]);

  // Add a brand-new daily word with its meaning, level, and 2 example sentences
  const addWord = useCallback(
    async (payload: {
      word: string;
      phonetic?: string;
      partOfSpeech: string;
      meaningTr: string;
      level: CEFRLevel;
      category: DeckCategory;
      examples: [ExampleSentence, ExampleSentence];
      markAsKnown?: boolean;
    }) => {
      const today = getTodayDateString();
      const newWord: VocabWord = {
        id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        word: payload.word.trim(),
        phonetic: payload.phonetic?.trim() || undefined,
        partOfSpeech: payload.partOfSpeech,
        meaningTr: payload.meaningTr.trim(),
        level: payload.level,
        category: payload.category,
        examples: payload.examples,
        streak: payload.markAsKnown ? 1 : 0,
        isKnown: Boolean(payload.markAsKnown ?? true),
        addedDate: today,
        isCustom: true,
        cambridgeUrl: getCambridgeDictionaryUrl(payload.word, 'english-turkish'),
      };

      const nextWords = [newWord, ...words];
      await persistWords(nextWords);

      const nextMeta: StoredMeta = {
        ...meta,
        dewdrops: meta.dewdrops + 20,
        lastActiveDate: today,
      };
      await persistMeta(nextMeta);

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(
        () => {}
      );
      return newWord;
    },
    [words, meta, persistWords, persistMeta]
  );

  // Mark word reviewed: success grows the plant + marks known; failure waters/resets
  const reviewWord = useCallback(
    async (wordId: string, success: boolean) => {
      const today = getTodayDateString();
      const nextWords = words.map((w) => {
        if (w.id !== wordId) return w;
        const nextStreak = success ? w.streak + 1 : Math.max(0, w.streak - 1);
        return {
          ...w,
          streak: nextStreak,
          isKnown: success ? true : w.isKnown,
          lastReviewedAt: Date.now(),
        };
      });

      await persistWords(nextWords);

      const nextMeta: StoredMeta = {
        ...meta,
        dewdrops: meta.dewdrops + (success ? 15 : 5),
        dailyReviewedCount: meta.dailyReviewedCount + 1,
        lastActiveDate: today,
      };
      await persistMeta(nextMeta);

      if (success) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(
          () => {}
        );
      } else {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
      }
    },
    [words, meta, persistWords, persistMeta]
  );

  const toggleKnownWord = useCallback(
    async (wordId: string) => {
      const nextWords = words.map((w) =>
        w.id === wordId
          ? {
              ...w,
              isKnown: !w.isKnown,
              streak: !w.isKnown && w.streak === 0 ? 1 : w.streak,
            }
          : w
      );
      await persistWords(nextWords);
      Haptics.selectionAsync().catch(() => {});
    },
    [words, persistWords]
  );

  const deleteWord = useCallback(
    async (wordId: string) => {
      const nextWords = words.filter((w) => w.id !== wordId);
      await persistWords(nextWords);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(
        () => {}
      );
    },
    [words, persistWords]
  );

  const recordQuizCompletion = useCallback(
    async (correctCount: number, updatedWordIds: { id: string; correct: boolean }[]) => {
      const today = getTodayDateString();
      const resultMap = new Map(updatedWordIds.map((u) => [u.id, u.correct]));

      const nextWords = words.map((w) => {
        if (!resultMap.has(w.id)) return w;
        const wasCorrect = resultMap.get(w.id);
        return {
          ...w,
          streak: wasCorrect ? w.streak + 1 : Math.max(0, w.streak - 1),
          isKnown: wasCorrect ? true : w.isKnown,
          lastReviewedAt: Date.now(),
        };
      });

      await persistWords(nextWords);

      const bonus = correctCount * 10 + (correctCount >= 8 ? 30 : 10);
      await persistMeta({
        ...meta,
        dewdrops: meta.dewdrops + bonus,
        dailyReviewedCount: meta.dailyReviewedCount + updatedWordIds.length,
        lastActiveDate: today,
      });

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(
        () => {}
      );
      return bonus;
    },
    [words, meta, persistWords, persistMeta]
  );

  const todayWords = useMemo(() => {
    const today = getTodayDateString();
    return words.filter((w) => w.addedDate === today);
  }, [words]);

  const stats: GardenStats = useMemo(() => {
    const stageCounts: Record<GrowthStage, number> = {
      seed: 0,
      sprout: 0,
      bloom: 0,
      starlight: 0,
    };

    let knownCount = 0;
    for (const w of words) {
      const stage = getGrowthStage(w.streak);
      stageCounts[stage] += 1;
      if (w.isKnown || w.isCustom || w.streak >= 1) {
        knownCount += 1;
      }
    }

    return {
      dewdrops: meta.dewdrops,
      dailyAddedCount: todayWords.length,
      dailyReviewedCount: meta.dailyReviewedCount,
      dailyGoal: meta.dailyGoal,
      dayStreak: meta.dayStreak,
      knownCount,
      stageCounts,
    };
  }, [words, meta, todayWords]);

  return {
    words,
    todayWords,
    userLevel: meta.userLevel,
    setUserLevel,
    setDailyGoal,
    resetToDefaults,
    stats,
    isLoading,
    addWord,
    reviewWord,
    toggleKnownWord,
    deleteWord,
    recordQuizCompletion,
  };
};
