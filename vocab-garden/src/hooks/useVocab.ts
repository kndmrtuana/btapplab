import { useCallback, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import { INITIAL_VOCAB_WORDS } from '../data/initialWords';
import { getGrowthStage } from '../constants/theme';
import { supabase } from '../services/supabase';
import { useAuth } from '../context/AuthContext';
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

interface DbVocabWordRow {
  user_id: string;
  id: string;
  word: string;
  phonetic: string | null;
  part_of_speech: string;
  meaning_tr: string;
  level: string;
  category: string;
  examples: ExampleSentence[];
  streak: number;
  is_known: boolean;
  added_date: string;
  last_reviewed_at: number | null;
  is_custom: boolean;
  cambridge_url: string | null;
}

interface DbVocabMetaRow {
  user_id: string;
  user_level: string;
  dewdrops: number;
  daily_reviewed_count: number;
  daily_goal: number;
  day_streak: number;
  last_active_date: string;
}

const mapRowToWord = (row: DbVocabWordRow): VocabWord => ({
  id: row.id,
  word: row.word,
  phonetic: row.phonetic ?? undefined,
  partOfSpeech: row.part_of_speech,
  meaningTr: row.meaning_tr,
  level: row.level as CEFRLevel,
  category: row.category as DeckCategory,
  examples: Array.isArray(row.examples) && row.examples.length >= 2
    ? [row.examples[0], row.examples[1]]
    : [
        { en: '', tr: '' },
        { en: '', tr: '' },
      ],
  streak: Number(row.streak ?? 0),
  isKnown: Boolean(row.is_known),
  addedDate: row.added_date,
  lastReviewedAt: row.last_reviewed_at ? Number(row.last_reviewed_at) : undefined,
  isCustom: Boolean(row.is_custom),
  cambridgeUrl: row.cambridge_url ?? undefined,
});

const mapWordToRow = (word: VocabWord, userId: string): DbVocabWordRow => ({
  user_id: userId,
  id: word.id,
  word: word.word,
  phonetic: word.phonetic ?? null,
  part_of_speech: word.partOfSpeech,
  meaning_tr: word.meaningTr,
  level: word.level,
  category: word.category,
  examples: word.examples,
  streak: word.streak,
  is_known: word.isKnown,
  added_date: word.addedDate,
  last_reviewed_at: word.lastReviewedAt ?? null,
  is_custom: Boolean(word.isCustom),
  cambridge_url: word.cambridgeUrl ?? null,
});

const mapRowToMeta = (row: DbVocabMetaRow): StoredMeta => ({
  userLevel: (row.user_level as CEFRLevel) || 'B1',
  dewdrops: Number(row.dewdrops ?? 45),
  dailyReviewedCount: Number(row.daily_reviewed_count ?? 0),
  dailyGoal: Number(row.daily_goal ?? 10),
  dayStreak: Number(row.day_streak ?? 1),
  lastActiveDate: row.last_active_date || getTodayDateString(),
});

const mapMetaToRow = (meta: StoredMeta, userId: string): DbVocabMetaRow => ({
  user_id: userId,
  user_level: meta.userLevel,
  dewdrops: meta.dewdrops,
  daily_reviewed_count: meta.dailyReviewedCount,
  daily_goal: meta.dailyGoal,
  day_streak: meta.dayStreak,
  last_active_date: meta.lastActiveDate,
});

export const useVocab = () => {
  const { user } = useAuth();
  const [words, setWords] = useState<VocabWord[]>(INITIAL_VOCAB_WORDS);
  const [meta, setMeta] = useState<StoredMeta>(DEFAULT_META);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const persistLocalWords = useCallback(async (nextWords: VocabWord[]) => {
    try {
      await AsyncStorage.setItem(WORDS_STORAGE_KEY, JSON.stringify(nextWords));
    } catch (err) {
      console.error('Kelimeler yerel önbelleğe kaydedilirken hata:', err);
    }
  }, []);

  const persistLocalMeta = useCallback(async (nextMeta: StoredMeta) => {
    try {
      await AsyncStorage.setItem(META_STORAGE_KEY, JSON.stringify(nextMeta));
    } catch (err) {
      console.error('İstatistik yerel önbelleğe kaydedilirken hata:', err);
    }
  }, []);

  useEffect(() => {
    const loadState = async () => {
      setIsLoading(true);
      try {
        const today = getTodayDateString();

        if (user) {
          const [wordsRes, metaRes] = await Promise.all([
            supabase
              .from('vocab_words')
              .select('*')
              .eq('user_id', user.id)
              .order('added_date', { ascending: false })
              .order('created_at', { ascending: false }),
            supabase
              .from('vocab_meta')
              .select('*')
              .eq('user_id', user.id)
              .maybeSingle(),
          ]);

          if (wordsRes.error) {
            console.error('Supabase vocab_words fetch error:', wordsRes.error);
            const storedWords = await AsyncStorage.getItem(WORDS_STORAGE_KEY);
            if (storedWords) setWords(JSON.parse(storedWords));
          } else if (wordsRes.data && wordsRes.data.length > 0) {
            const mapped = (wordsRes.data as DbVocabWordRow[]).map(mapRowToWord);
            setWords(mapped);
            await persistLocalWords(mapped);
          } else {
            // Seed starter garden words to Supabase on first cloud login
            const seedRows = INITIAL_VOCAB_WORDS.map((w) => mapWordToRow(w, user.id));
            const { error: seedError } = await supabase
              .from('vocab_words')
              .upsert(seedRows, { onConflict: 'user_id,id' });
            if (seedError) {
              console.error('Supabase vocab_words seed error:', seedError);
            }
            setWords(INITIAL_VOCAB_WORDS);
            await persistLocalWords(INITIAL_VOCAB_WORDS);
          }

          if (metaRes.error) {
            console.error('Supabase vocab_meta fetch error:', metaRes.error);
            const storedMeta = await AsyncStorage.getItem(META_STORAGE_KEY);
            if (storedMeta) setMeta(JSON.parse(storedMeta));
          } else if (metaRes.data) {
            const loadedMeta = mapRowToMeta(metaRes.data as DbVocabMetaRow);
            if (loadedMeta.lastActiveDate !== today) {
              const refreshed: StoredMeta = {
                ...loadedMeta,
                dailyReviewedCount: 0,
                dayStreak: loadedMeta.dayStreak + 1,
                lastActiveDate: today,
              };
              setMeta(refreshed);
              await persistLocalMeta(refreshed);
              await supabase
                .from('vocab_meta')
                .upsert(mapMetaToRow(refreshed, user.id), { onConflict: 'user_id' });
            } else {
              setMeta(loadedMeta);
              await persistLocalMeta(loadedMeta);
            }
          } else {
            const initialMeta = { ...DEFAULT_META, lastActiveDate: today };
            setMeta(initialMeta);
            await persistLocalMeta(initialMeta);
            await supabase
              .from('vocab_meta')
              .upsert(mapMetaToRow(initialMeta, user.id), { onConflict: 'user_id' });
          }
        } else {
          // Guest mode: AsyncStorage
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
            await persistLocalWords(INITIAL_VOCAB_WORDS);
          }

          if (storedMeta) {
            const parsedMeta: StoredMeta = JSON.parse(storedMeta);
            if (parsedMeta.lastActiveDate !== today) {
              const refreshed: StoredMeta = {
                ...parsedMeta,
                dailyReviewedCount: 0,
                dayStreak: parsedMeta.dayStreak + 1,
                lastActiveDate: today,
              };
              setMeta(refreshed);
              await persistLocalMeta(refreshed);
            } else {
              setMeta(parsedMeta);
            }
          } else {
            await persistLocalMeta(DEFAULT_META);
          }
        }
      } catch (err) {
        console.error('Vocab Garden verisi yüklenirken hata:', err);
      } finally {
        setIsLoading(false);
      }
    };

    loadState();
  }, [user, persistLocalWords, persistLocalMeta]);

  const persistWords = useCallback(
    async (nextWords: VocabWord[]) => {
      setWords(nextWords);
      await persistLocalWords(nextWords);
    },
    [persistLocalWords]
  );

  const persistMeta = useCallback(
    async (nextMeta: StoredMeta) => {
      setMeta(nextMeta);
      await persistLocalMeta(nextMeta);
      if (user) {
        const { error } = await supabase
          .from('vocab_meta')
          .upsert(mapMetaToRow(nextMeta, user.id), { onConflict: 'user_id' });
        if (error) console.error('Supabase vocab_meta sync error:', error);
      }
    },
    [user, persistLocalMeta]
  );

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
    const today = getTodayDateString();
    await persistWords(INITIAL_VOCAB_WORDS);
    await persistMeta({
      ...DEFAULT_META,
      lastActiveDate: today,
    });

    if (user) {
      const { error: delError } = await supabase
        .from('vocab_words')
        .delete()
        .eq('user_id', user.id);
      if (delError) console.error('Supabase vocab_words reset delete error:', delError);

      const seedRows = INITIAL_VOCAB_WORDS.map((w) => mapWordToRow(w, user.id));
      const { error: seedError } = await supabase
        .from('vocab_words')
        .upsert(seedRows, { onConflict: 'user_id,id' });
      if (seedError) console.error('Supabase vocab_words reset seed error:', seedError);
    }

    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(
      () => {}
    );
  }, [user, persistWords, persistMeta]);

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

      if (user) {
        const { error } = await supabase
          .from('vocab_words')
          .insert(mapWordToRow(newWord, user.id));
        if (error) console.error('Supabase vocab_words insert error:', error);
      }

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
    [words, meta, user, persistWords, persistMeta]
  );

  // Mark word reviewed: success grows the plant + marks known; failure waters/resets
  const reviewWord = useCallback(
    async (wordId: string, success: boolean) => {
      const today = getTodayDateString();
      const reviewedAt = Date.now();
      let updatedTarget: VocabWord | null = null;

      const nextWords = words.map((w) => {
        if (w.id !== wordId) return w;
        const nextStreak = success ? w.streak + 1 : Math.max(0, w.streak - 1);
        updatedTarget = {
          ...w,
          streak: nextStreak,
          isKnown: success ? true : w.isKnown,
          lastReviewedAt: reviewedAt,
        };
        return updatedTarget;
      });

      await persistWords(nextWords);

      if (user && updatedTarget) {
        const target = updatedTarget as VocabWord;
        const { error } = await supabase
          .from('vocab_words')
          .update({
            streak: target.streak,
            is_known: target.isKnown,
            last_reviewed_at: target.lastReviewedAt ?? null,
          })
          .eq('user_id', user.id)
          .eq('id', wordId);
        if (error) console.error('Supabase vocab_words review error:', error);
      }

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
    [words, meta, user, persistWords, persistMeta]
  );

  const toggleKnownWord = useCallback(
    async (wordId: string) => {
      let updatedTarget: VocabWord | null = null;
      const nextWords = words.map((w) => {
        if (w.id !== wordId) return w;
        updatedTarget = {
          ...w,
          isKnown: !w.isKnown,
          streak: !w.isKnown && w.streak === 0 ? 1 : w.streak,
        };
        return updatedTarget;
      });

      await persistWords(nextWords);

      if (user && updatedTarget) {
        const target = updatedTarget as VocabWord;
        const { error } = await supabase
          .from('vocab_words')
          .update({
            is_known: target.isKnown,
            streak: target.streak,
          })
          .eq('user_id', user.id)
          .eq('id', wordId);
        if (error) console.error('Supabase vocab_words toggle error:', error);
      }

      Haptics.selectionAsync().catch(() => {});
    },
    [words, user, persistWords]
  );

  const deleteWord = useCallback(
    async (wordId: string) => {
      const nextWords = words.filter((w) => w.id !== wordId);
      await persistWords(nextWords);

      if (user) {
        const { error } = await supabase
          .from('vocab_words')
          .delete()
          .eq('user_id', user.id)
          .eq('id', wordId);
        if (error) console.error('Supabase vocab_words delete error:', error);
      }

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(
        () => {}
      );
    },
    [words, user, persistWords]
  );

  const recordQuizCompletion = useCallback(
    async (
      correctCount: number,
      updatedWordIds: { id: string; correct: boolean }[]
    ) => {
      const today = getTodayDateString();
      const reviewedAt = Date.now();
      const resultMap = new Map(updatedWordIds.map((u) => [u.id, u.correct]));
      const updatedWords: VocabWord[] = [];

      const nextWords = words.map((w) => {
        if (!resultMap.has(w.id)) return w;
        const wasCorrect = resultMap.get(w.id);
        const updated: VocabWord = {
          ...w,
          streak: wasCorrect ? w.streak + 1 : Math.max(0, w.streak - 1),
          isKnown: wasCorrect ? true : w.isKnown,
          lastReviewedAt: reviewedAt,
        };
        updatedWords.push(updated);
        return updated;
      });

      await persistWords(nextWords);

      const bonus = correctCount * 10 + (correctCount >= 8 ? 30 : 10);

      if (user) {
        if (updatedWords.length > 0) {
          const rowsToUpsert = updatedWords.map((w) => mapWordToRow(w, user.id));
          const { error: wordsError } = await supabase
            .from('vocab_words')
            .upsert(rowsToUpsert, { onConflict: 'user_id,id' });
          if (wordsError) {
            console.error('Supabase quiz words update error:', wordsError);
          }
        }

        const { error: sessionError } = await supabase
          .from('quiz_sessions')
          .insert({
            user_id: user.id,
            total_questions: updatedWordIds.length,
            correct_count: correctCount,
            bonus_dewdrops: bonus,
            word_results: updatedWordIds,
          });
        if (sessionError) {
          console.error('Supabase quiz_sessions insert error:', sessionError);
        }
      }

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
    [words, meta, user, persistWords, persistMeta]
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
