import React, { useEffect, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { TwinkleCard } from './twinkle/TwinkleCard';
import { TwinkleButton } from './twinkle/TwinkleButton';
import { TWINKLE_THEME } from '../constants/theme';
import { CEFRLevel, QuizMode, QuizQuestion, VocabWord } from '../types/vocab';
import { buildTenQuestionQuiz, speakEnglish } from '../utils/vocabHelpers';
import { openCambridgeDictionary } from '../utils/cambridge';

interface QuizViewProps {
  words: VocabWord[];
  userLevel: CEFRLevel;
  knownCount: number;
  autoLaunchTrigger: number;
  onSelectLevel: (level: CEFRLevel) => void;
  onQuizComplete: (
    correctCount: number,
    results: { id: string; correct: boolean }[]
  ) => Promise<number>;
}

const LEVELS: CEFRLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

export const QuizView: React.FC<QuizViewProps> = ({
  words,
  userLevel,
  knownCount,
  autoLaunchTrigger,
  onSelectLevel,
  onQuizComplete,
}) => {
  const [mode, setMode] = useState<QuizMode>('smart_level_known');
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [poolLabel, setPoolLabel] = useState('');
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [combo, setCombo] = useState(0);
  const [results, setResults] = useState<{ id: string; correct: boolean }[]>([]);
  const [phase, setPhase] = useState<'setup' | 'playing' | 'summary'>('setup');
  const [earnedBonus, setEarnedBonus] = useState(0);

  const startQuiz = (overrideMode?: QuizMode) => {
    const activeMode = overrideMode || mode;
    const { questions: generated, poolLabel: label } = buildTenQuestionQuiz(
      words,
      userLevel,
      activeMode
    );
    setQuestions(generated);
    setPoolLabel(label);
    setCurrentIdx(0);
    setSelectedOption(null);
    setCombo(0);
    setResults([]);
    setEarnedBonus(0);
    setPhase('playing');
  };

  // Support launching a 10-question quiz directly from the Garden home button
  useEffect(() => {
    if (autoLaunchTrigger > 0 && words.length >= 4) {
      startQuiz('smart_level_known');
    }
  }, [autoLaunchTrigger]);

  const currentQuestion = questions[currentIdx];

  const handleSelectOption = (option: string) => {
    if (selectedOption !== null || !currentQuestion) return;
    setSelectedOption(option);

    const isCorrect = option === currentQuestion.correctAnswer;
    if (isCorrect) {
      setCombo((c) => c + 1);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(
        () => {}
      );
    } else {
      setCombo(0);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(
        () => {}
      );
    }

    setResults((prev) => [
      ...prev,
      { id: currentQuestion.word.id, correct: isCorrect },
    ]);
  };

  const handleNext = async () => {
    if (currentIdx + 1 < questions.length) {
      setCurrentIdx((i) => i + 1);
      setSelectedOption(null);
    } else {
      const correctCount = results.filter((r) => r.correct).length;
      const bonus = await onQuizComplete(correctCount, results);
      setEarnedBonus(bonus);
      setPhase('summary');
    }
  };

  if (phase === 'setup') {
    return (
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        <TwinkleCard
          gradientColors={TWINKLE_THEME.glass.heroGradient}
          borderColor="rgba(253, 224, 71, 0.35)"
          borderRadius={26}
          style={styles.setupHero}
        >
          <View style={styles.setupIconWrap}>
            <Ionicons name="sparkles" size={30} color={TWINKLE_THEME.accents.gold} />
          </View>
          <Text style={styles.setupTitle}>10 Soruluk Twinkle Quiz</Text>
          <Text style={styles.setupSub}>
            Bildiğin {knownCount} kelime ve {userLevel} İngilizce seviyene göre anında 10 soruluk özel quiz oluştur!
          </Text>
        </TwinkleCard>

        {/* Level Picker */}
        <Text style={styles.sectionLabel}>HEDEF SEVİYEN</Text>
        <View style={styles.levelRow}>
          {LEVELS.map((lvl) => {
            const active = userLevel === lvl;
            const info = TWINKLE_THEME.levels[lvl];
            return (
              <TouchableOpacity
                key={lvl}
                onPress={() => onSelectLevel(lvl)}
                style={[
                  styles.levelChip,
                  active && { borderColor: info.color, backgroundColor: info.bg },
                ]}
              >
                <Text
                  style={[
                    styles.levelChipText,
                    active && { color: info.color, fontWeight: '800' },
                  ]}
                >
                  {lvl}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Quiz Mode Options */}
        <Text style={styles.sectionLabel}>QUIZ MODUNU SEÇ (10 SORU)</Text>
        {(
          [
            {
              key: 'smart_level_known',
              title: 'Bildiklerim & Seviyeme Uygun (Önerilen)',
              desc: `Öncelikle bildiğin kelimeler + ${userLevel} seviyesinden 10 soru seçer.`,
              icon: 'star-outline',
              color: TWINKLE_THEME.accents.gold,
            },
            {
              key: 'known_only',
              title: 'Sadece Bildiğim & Eklediğim Kelimeler',
              desc: `Kendi eklediğin ve bildiğin ${knownCount} kelime arasından quiz hazırlar.`,
              icon: 'leaf-outline',
              color: TWINKLE_THEME.accents.mint,
            },
            {
              key: 'level_only',
              title: `${userLevel} Seviyesi Kelime Sınavı`,
              desc: `${userLevel} düzeyindeki kelimelerden 10 soruluk seviye testi oluşturur.`,
              icon: 'school-outline',
              color: TWINKLE_THEME.accents.lavender,
            },
          ] as {
            key: QuizMode;
            title: string;
            desc: string;
            icon: string;
            color: string;
          }[]
        ).map((item) => {
          const active = mode === item.key;
          return (
            <TwinkleCard
              key={item.key}
              onPress={() => setMode(item.key)}
              borderRadius={20}
              borderColor={active ? item.color : TWINKLE_THEME.glass.borderSoft}
              style={[
                styles.modeCard,
                active && { backgroundColor: 'rgba(255, 255, 255, 0.98)' },
              ]}
            >
              <View style={styles.modeRow}>
                <View style={[styles.modeIcon, { backgroundColor: `${item.color}22` }]}>
                  <Ionicons name={item.icon as any} size={20} color={item.color} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.modeTitle}>{item.title}</Text>
                  <Text style={styles.modeDesc}>{item.desc}</Text>
                </View>
                <Ionicons
                  name={active ? 'radio-button-on' : 'radio-button-off'}
                  size={20}
                  color={active ? item.color : TWINKLE_THEME.text.muted}
                />
              </View>
            </TwinkleCard>
          );
        })}

        <View style={{ marginTop: 14 }}>
          <TwinkleButton
            title="🌟 10 Soruluk Quiz Oluştur"
            variant="gold"
            size="large"
            onPress={() => startQuiz()}
          />
        </View>
      </ScrollView>
    );
  }

  if (phase === 'summary') {
    const correctCount = results.filter((r) => r.correct).length;
    const accuracy = Math.round(
      (correctCount / Math.max(1, questions.length)) * 100
    );

    return (
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        <TwinkleCard
          gradientColors={TWINKLE_THEME.glass.heroGradient}
          borderColor="rgba(180, 83, 9, 0.28)"
          borderRadius={28}
          style={styles.summaryCard}
        >
          <Text style={styles.summaryEmoji}>
            {correctCount >= 8 ? '🌟' : correctCount >= 5 ? '🌸' : '🌱'}
          </Text>
          <Text style={styles.summaryTitle}>Quiz Tamamlandı!</Text>
          <Text style={styles.summaryScore}>
            {correctCount} / {questions.length} Doğru (%{accuracy})
          </Text>
          <View style={styles.bonusPill}>
            <Ionicons name="water" size={15} color={TWINKLE_THEME.accents.cyan} />
            <Text style={styles.bonusText}>+{earnedBonus} Çiy Damlası Kazanıldı</Text>
          </View>
        </TwinkleCard>

        <Text style={styles.sectionLabel}>QUIZ KELİME ÖZETİ</Text>
        {questions.map((q, idx) => {
          const res = results[idx];
          const ok = res?.correct;
          return (
            <TwinkleCard key={q.id} style={styles.reviewRowCard} borderRadius={16}>
              <View style={styles.reviewRow}>
                <Ionicons
                  name={ok ? 'checkmark-circle' : 'close-circle'}
                  size={22}
                  color={ok ? TWINKLE_THEME.accents.mint : TWINKLE_THEME.accents.rose}
                />
                <View style={{ flex: 1 }}>
                  <Text style={styles.reviewWord}>
                    {q.word.word}{' '}
                    <Text style={styles.reviewLevel}>({q.word.level})</Text>
                  </Text>
                  <Text style={styles.reviewMeaning}>{q.word.meaningTr}</Text>
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                  <TouchableOpacity
                    onPress={() =>
                      openCambridgeDictionary(q.word.word, 'english-turkish')
                    }
                    style={styles.cambridgeMini}
                  >
                    <Text style={styles.cambridgeMiniText}>Cambridge ↗</Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => speakEnglish(q.word.word)}>
                    <Ionicons
                      name="volume-high-outline"
                      size={18}
                      color={TWINKLE_THEME.accents.gold}
                    />
                  </TouchableOpacity>
                </View>
              </View>
            </TwinkleCard>
          );
        })}

        <View style={styles.summaryActions}>
          <TwinkleButton
            title="🔄 Yeni 10 Soruluk Quiz"
            variant="gold"
            size="large"
            onPress={() => startQuiz()}
          />
          <TwinkleButton
            title="Ayarlara Dön"
            variant="glass"
            size="medium"
            onPress={() => setPhase('setup')}
          />
        </View>
      </ScrollView>
    );
  }

  // Playing phase
  if (!currentQuestion) return null;

  const progressPct = ((currentIdx + 1) / questions.length) * 100;
  const lvlInfo = TWINKLE_THEME.levels[currentQuestion.word.level];

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >
      {/* Top Progress */}
      <View style={styles.quizTopBar}>
        <TouchableOpacity onPress={() => setPhase('setup')} style={styles.quitBtn}>
          <Ionicons name="close" size={18} color={TWINKLE_THEME.text.muted} />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={styles.poolSubtitle} numberOfLines={1}>
            {poolLabel}
          </Text>
          <View style={styles.quizTrack}>
            <LinearGradient
              colors={['#D97706', '#7C3AED']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={[styles.quizFill, { width: `${progressPct}%` }]}
            />
          </View>
        </View>
        <Text style={styles.qCounter}>
          {currentIdx + 1}/{questions.length}
        </Text>
      </View>

      {/* Question Card */}
      <TwinkleCard
        style={styles.questionCard}
        borderRadius={26}
        borderColor="rgba(253, 224, 71, 0.35)"
      >
        <View style={styles.qMetaRow}>
          <View style={[styles.lvlBadge, { backgroundColor: lvlInfo.bg }]}>
            <Text style={[styles.lvlBadgeText, { color: lvlInfo.color }]}>
              {currentQuestion.word.level} • {currentQuestion.word.partOfSpeech}
            </Text>
          </View>

          {combo >= 2 && (
            <View style={styles.comboBadge}>
              <Text style={styles.comboText}>🔥 {combo}x Seri</Text>
            </View>
          )}
        </View>

        <Text style={styles.directionHint}>
          {currentQuestion.direction === 'en_to_tr'
            ? 'Bu İngilizce kelimenin Türkçe anlamı nedir?'
            : 'Bu Türkçe anlamın İngilizce karşılığı hangisidir?'}
        </Text>

        <View style={styles.promptWrap}>
          <Text style={styles.promptText}>{currentQuestion.prompt}</Text>
          {currentQuestion.direction === 'en_to_tr' && (
            <TouchableOpacity
              onPress={() => speakEnglish(currentQuestion.word.word)}
              style={styles.qSpeakBtn}
            >
              <Ionicons
                name="volume-high"
                size={20}
                color={TWINKLE_THEME.accents.gold}
              />
            </TouchableOpacity>
          )}
        </View>
      </TwinkleCard>

      {/* Options */}
      <View style={styles.optionsList}>
        {currentQuestion.options.map((option, idx) => {
          const isSelected = selectedOption === option;
          const isCorrect = option === currentQuestion.correctAnswer;
          const showResult = selectedOption !== null;

          let borderColor = TWINKLE_THEME.glass.borderSoft;
          let bgColor = 'rgba(255, 255, 255, 0.88)';
          if (showResult) {
            if (isCorrect) {
              borderColor = TWINKLE_THEME.accents.mint;
              bgColor = 'rgba(16, 185, 129, 0.18)';
            } else if (isSelected && !isCorrect) {
              borderColor = TWINKLE_THEME.accents.rose;
              bgColor = 'rgba(244, 63, 94, 0.16)';
            }
          }

          return (
            <TouchableOpacity
              key={`${option}-${idx}`}
              onPress={() => handleSelectOption(option)}
              disabled={showResult}
              activeOpacity={0.8}
              style={[
                styles.optionBtn,
                { borderColor, backgroundColor: bgColor },
              ]}
            >
              <View style={styles.optionLetter}>
                <Text style={styles.optionLetterText}>
                  {String.fromCharCode(65 + idx)}
                </Text>
              </View>
              <Text style={styles.optionText}>{option}</Text>
              {showResult && isCorrect && (
                <Ionicons
                  name="checkmark-circle"
                  size={20}
                  color={TWINKLE_THEME.accents.mint}
                />
              )}
              {showResult && isSelected && !isCorrect && (
                <Ionicons
                  name="close-circle"
                  size={20}
                  color={TWINKLE_THEME.accents.rose}
                />
              )}
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Post-answer 2 Example Sentences Insight + Next Button */}
      {selectedOption !== null && (
        <View style={styles.postAnswerWrap}>
          <TwinkleCard style={styles.hintExamplesCard} borderRadius={18}>
            <View style={styles.hintHeaderRow}>
              <Text style={styles.hintExamplesTitle}>
                📖 "{currentQuestion.word.word}" için 2 Örnek Cümle:
              </Text>
              <TouchableOpacity
                onPress={() =>
                  openCambridgeDictionary(
                    currentQuestion.word.word,
                    'english-turkish'
                  )
                }
                style={styles.cambridgeMini}
              >
                <Text style={styles.cambridgeMiniText}>Cambridge ↗</Text>
              </TouchableOpacity>
            </View>
            {currentQuestion.word.examples.map((ex, i) => (
              <View key={i} style={{ marginTop: 6 }}>
                <Text style={styles.hintExEn}>
                  {i + 1}. {ex.en}
                </Text>
                <Text style={styles.hintExTr}>{ex.tr}</Text>
              </View>
            ))}
          </TwinkleCard>

          <TwinkleButton
            title={
              currentIdx + 1 < questions.length
                ? 'Sonraki Soru →'
                : 'Sonuçları Gör ✨'
            }
            variant="lavender"
            size="large"
            onPress={handleNext}
          />
        </View>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingTop: 8,
    paddingBottom: 24,
  },
  setupHero: {
    padding: 22,
    alignItems: 'center',
    marginBottom: 18,
  },
  setupIconWrap: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(245, 158, 11, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(180, 83, 9, 0.30)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  setupTitle: {
    color: TWINKLE_THEME.text.primary,
    fontSize: 21,
    fontWeight: '800',
    textAlign: 'center',
  },
  setupSub: {
    color: TWINKLE_THEME.text.secondary,
    fontSize: 13,
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 19,
  },
  sectionLabel: {
    color: TWINKLE_THEME.text.muted,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.8,
    marginBottom: 10,
    marginLeft: 2,
  },
  levelRow: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 18,
  },
  levelChip: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(15, 23, 42, 0.14)',
    backgroundColor: 'rgba(255, 255, 255, 0.85)',
    alignItems: 'center',
  },
  levelChipText: {
    color: TWINKLE_THEME.text.secondary,
    fontSize: 13,
    fontWeight: '600',
  },
  modeCard: {
    padding: 14,
    marginBottom: 10,
  },
  modeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  modeIcon: {
    width: 40,
    height: 40,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modeTitle: {
    color: TWINKLE_THEME.text.primary,
    fontSize: 14,
    fontWeight: '700',
  },
  modeDesc: {
    color: TWINKLE_THEME.text.muted,
    fontSize: 12,
    marginTop: 2,
  },
  quizTopBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 14,
  },
  quitBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(255, 255, 255, 0.85)',
    borderWidth: 1,
    borderColor: 'rgba(15, 23, 42, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  poolSubtitle: {
    color: TWINKLE_THEME.text.muted,
    fontSize: 11,
    fontWeight: '600',
    marginBottom: 5,
  },
  quizTrack: {
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(15, 23, 42, 0.12)',
    overflow: 'hidden',
  },
  quizFill: {
    height: '100%',
    borderRadius: 4,
  },
  qCounter: {
    color: TWINKLE_THEME.accents.gold,
    fontSize: 14,
    fontWeight: '800',
    minWidth: 42,
    textAlign: 'right',
  },
  questionCard: {
    padding: 20,
    marginBottom: 16,
  },
  qMetaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  lvlBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  lvlBadgeText: {
    fontSize: 11,
    fontWeight: '800',
  },
  comboBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
    backgroundColor: 'rgba(245, 158, 11, 0.2)',
  },
  comboText: {
    color: TWINKLE_THEME.accents.gold,
    fontSize: 11,
    fontWeight: '800',
  },
  directionHint: {
    color: TWINKLE_THEME.text.muted,
    fontSize: 12,
    marginBottom: 8,
  },
  promptWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  promptText: {
    color: TWINKLE_THEME.text.primary,
    fontSize: 25,
    fontWeight: '800',
    flex: 1,
  },
  qSpeakBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(180, 83, 9, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionsList: {
    gap: 10,
  },
  optionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 18,
    borderWidth: 1.5,
    gap: 12,
  },
  optionLetter: {
    width: 28,
    height: 28,
    borderRadius: 10,
    backgroundColor: 'rgba(15, 23, 42, 0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  optionLetterText: {
    color: TWINKLE_THEME.text.primary,
    fontSize: 12,
    fontWeight: '800',
  },
  optionText: {
    color: TWINKLE_THEME.text.primary,
    fontSize: 15,
    fontWeight: '600',
    flex: 1,
  },
  postAnswerWrap: {
    marginTop: 14,
    gap: 12,
  },
  hintExamplesCard: {
    padding: 14,
  },
  hintHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  cambridgeMini: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
    backgroundColor: 'rgba(3, 105, 161, 0.10)',
    borderWidth: 1,
    borderColor: 'rgba(3, 105, 161, 0.30)',
  },
  cambridgeMiniText: {
    color: TWINKLE_THEME.accents.cyan,
    fontSize: 10,
    fontWeight: '700',
  },
  hintExamplesTitle: {
    color: TWINKLE_THEME.accents.gold,
    fontSize: 12,
    fontWeight: '700',
  },
  hintExEn: {
    color: TWINKLE_THEME.text.primary,
    fontSize: 13,
    fontWeight: '500',
  },
  hintExTr: {
    color: TWINKLE_THEME.text.muted,
    fontSize: 12,
  },
  summaryCard: {
    padding: 24,
    alignItems: 'center',
    marginBottom: 18,
  },
  summaryEmoji: {
    fontSize: 44,
    marginBottom: 8,
  },
  summaryTitle: {
    color: TWINKLE_THEME.text.primary,
    fontSize: 22,
    fontWeight: '800',
  },
  summaryScore: {
    color: TWINKLE_THEME.accents.mint,
    fontSize: 18,
    fontWeight: '800',
    marginTop: 6,
  },
  bonusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 12,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: 'rgba(56, 189, 248, 0.18)',
  },
  bonusText: {
    color: TWINKLE_THEME.accents.cyan,
    fontSize: 13,
    fontWeight: '700',
  },
  reviewRowCard: {
    padding: 12,
    marginBottom: 8,
  },
  reviewRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  reviewWord: {
    color: TWINKLE_THEME.text.primary,
    fontSize: 15,
    fontWeight: '700',
  },
  reviewLevel: {
    color: TWINKLE_THEME.text.muted,
    fontSize: 12,
    fontWeight: '600',
  },
  reviewMeaning: {
    color: TWINKLE_THEME.text.secondary,
    fontSize: 12,
    marginTop: 2,
  },
  summaryActions: {
    gap: 10,
    marginTop: 14,
  },
});
