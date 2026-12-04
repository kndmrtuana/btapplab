import * as Speech from 'expo-speech';
import { CEFRLevel, ExampleSentence, QuizQuestion, VocabWord } from '../types/vocab';

export const getTodayDateString = (): string => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

export const speakEnglish = (text: string) => {
  try {
    Speech.stop();
    Speech.speak(text, {
      language: 'en-US',
      rate: 0.92,
      pitch: 1.0,
    });
  } catch (err) {
    console.warn('Speech unavailable:', err);
  }
};

/**
 * Generates 2 tailored English+Turkish example sentences when the user wants
 * quick suggestions while adding a daily vocabulary word.
 */
export const generateTwoExampleSentences = (
  rawWord: string,
  meaningTr: string,
  partOfSpeech: string
): [ExampleSentence, ExampleSentence] => {
  const w = rawWord.trim() || 'word';
  const m = meaningTr.trim() || 'anlam';
  const pos = partOfSpeech.toLowerCase();

  if (pos === 'verb' || pos === 'fiil') {
    return [
      {
        en: `I try to ${w} every morning to improve my routine.`,
        tr: `Rutinimi geliştirmek için her sabah "${m}" eylemini yapmaya çalışırım.`,
      },
      {
        en: `She learned how to ${w} much more effectively this year.`,
        tr: `Bu yıl çok daha etkili bir şekilde "${m}" konusunda ustalaştı.`,
      },
    ];
  }

  if (pos === 'adjective' || pos === 'sıfat') {
    return [
      {
        en: `The view under the starlit sky looked truly ${w}.`,
        tr: `Yıldızlı gökyüzü altındaki manzara gerçekten "${m}" görünüyordu.`,
      },
      {
        en: `Everyone admired how ${w} her presentation was.`,
        tr: `Herkes onun sunumunun ne kadar "${m}" olduğuna hayran kaldı.`,
      },
    ];
  }

  if (pos === 'adverb' || pos === 'zarf') {
    return [
      {
        en: `He answered the difficult question ${w} and calmly.`,
        tr: `Zor soruyu "${m}" ve sakin bir şekilde yanıtladı.`,
      },
      {
        en: `The garden lights shimmered ${w} in the night breeze.`,
        tr: `Bahçe ışıkları gece esintisinde "${m}" parıldadı.`,
      },
    ];
  }

  // Default noun / idiom / phrase
  return [
    {
      en: `I encountered the word "${w}" while reading an English article today.`,
      tr: `Bugün İngilizce bir makale okurken "${w}" (${m}) kelimesiyle karşılaştım.`,
    },
    {
      en: `Using "${w}" accurately makes your English sound more natural.`,
      tr: `"${w}" (${m}) ifadesini doğru kullanmak İngilizceni daha doğal kılar.`,
    },
  ];
};

const LEVEL_ORDER: CEFRLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

const shuffleArray = <T,>(arr: T[]): T[] => {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};

/**
 * Builds a 10-question quiz tailored to the user's known words and CEFR level.
 */
export const buildTenQuestionQuiz = (
  allWords: VocabWord[],
  userLevel: CEFRLevel,
  mode: 'smart_level_known' | 'known_only' | 'level_only'
): { questions: QuizQuestion[]; poolLabel: string } => {
  const userIdx = LEVEL_ORDER.indexOf(userLevel);

  // Known words = marked known, custom-added by user, or practiced (streak >= 1)
  const isKnownWord = (w: VocabWord) => w.isKnown || w.isCustom || w.streak >= 1;

  let candidates: VocabWord[] = [];
  let poolLabel = '';

  if (mode === 'known_only') {
    const known = allWords.filter(isKnownWord);
    const sameLevel = allWords.filter(
      (w) => !isKnownWord(w) && w.level === userLevel
    );
    candidates = [...shuffleArray(known), ...shuffleArray(sameLevel)];
    poolLabel =
      known.length >= 10
        ? 'Bildiğin & Eklediğin Kelimeler (10 Soru)'
        : `Bildiğin Kelimeler + ${userLevel} Takviyesi (10 Soru)`;
  } else if (mode === 'level_only') {
    const exactLevel = allWords.filter((w) => w.level === userLevel);
    const adjacent = allWords.filter(
      (w) =>
        w.level !== userLevel &&
        Math.abs(LEVEL_ORDER.indexOf(w.level) - userIdx) === 1
    );
    const rest = allWords.filter(
      (w) => Math.abs(LEVEL_ORDER.indexOf(w.level) - userIdx) > 1
    );
    candidates = [
      ...shuffleArray(exactLevel),
      ...shuffleArray(adjacent),
      ...shuffleArray(rest),
    ];
    poolLabel = `${userLevel} Seviyesine Uygun Quiz (10 Soru)`;
  } else {
    // smart_level_known: Prioritize words that are BOTH known/custom AND at user's level,
    // then known words, then exact user level, then adjacent levels.
    const tier1 = allWords.filter((w) => isKnownWord(w) && w.level === userLevel);
    const tier2 = allWords.filter((w) => isKnownWord(w) && w.level !== userLevel);
    const tier3 = allWords.filter((w) => !isKnownWord(w) && w.level === userLevel);
    const tier4 = allWords.filter(
      (w) =>
        !isKnownWord(w) &&
        w.level !== userLevel &&
        Math.abs(LEVEL_ORDER.indexOf(w.level) - userIdx) <= 1
    );
    const tier5 = allWords.filter(
      (w) => Math.abs(LEVEL_ORDER.indexOf(w.level) - userIdx) > 1
    );

    candidates = [
      ...shuffleArray(tier1),
      ...shuffleArray(tier2),
      ...shuffleArray(tier3),
      ...shuffleArray(tier4),
      ...shuffleArray(tier5),
    ];
    poolLabel = `Bildiklerin & ${userLevel} Seviyesi Karması (10 Soru)`;
  }

  const selected = candidates.slice(0, Math.min(10, allWords.length));

  const questions: QuizQuestion[] = selected.map((target, index) => {
    const direction: 'en_to_tr' | 'tr_to_en' =
      index % 2 === 0 ? 'en_to_tr' : 'tr_to_en';

    const distractorPool = shuffleArray(
      allWords.filter((w) => w.id !== target.id)
    ).slice(0, 3);

    if (direction === 'en_to_tr') {
      const options = shuffleArray([
        target.meaningTr,
        ...distractorPool.map((d) => d.meaningTr),
      ]);
      return {
        id: `${target.id}-${index}`,
        word: target,
        direction,
        prompt: target.word,
        correctAnswer: target.meaningTr,
        options,
      };
    }

    const options = shuffleArray([
      target.word,
      ...distractorPool.map((d) => d.word),
    ]);
    return {
      id: `${target.id}-${index}`,
      word: target,
      direction,
      prompt: target.meaningTr,
      correctAnswer: target.word,
      options,
    };
  });

  return { questions, poolLabel };
};
