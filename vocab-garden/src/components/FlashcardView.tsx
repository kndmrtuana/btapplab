import React, { useMemo, useRef, useState } from 'react';
import {
  Animated,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { TwinkleCard } from './twinkle/TwinkleCard';
import { TwinkleButton } from './twinkle/TwinkleButton';
import { getGrowthStage, TWINKLE_THEME } from '../constants/theme';
import { CEFRLevel, VocabWord } from '../types/vocab';
import { getTodayDateString, speakEnglish } from '../utils/vocabHelpers';
import { openCambridgeDictionary } from '../utils/cambridge';

interface FlashcardViewProps {
  words: VocabWord[];
  userLevel: CEFRLevel;
  onReviewWord: (wordId: string, success: boolean) => Promise<void>;
}

type CardFilter = 'all' | 'today' | 'my_level' | 'needs_water';

export const FlashcardView: React.FC<FlashcardViewProps> = ({
  words,
  userLevel,
  onReviewWord,
}) => {
  const [filter, setFilter] = useState<CardFilter>('all');
  const [index, setIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  const flipAnim = useRef(new Animated.Value(0)).current;

  const filtered = useMemo(() => {
    const today = getTodayDateString();
    switch (filter) {
      case 'today':
        return words.filter((w) => w.addedDate === today);
      case 'my_level':
        return words.filter((w) => w.level === userLevel);
      case 'needs_water':
        return words.filter((w) => w.streak < 3);
      case 'all':
      default:
        return words;
    }
  }, [words, filter, userLevel]);

  const safeIndex = filtered.length > 0 ? index % filtered.length : 0;
  const currentWord = filtered[safeIndex];

  const flipCard = () => {
    const toValue = isFlipped ? 0 : 180;
    Animated.spring(flipAnim, {
      toValue,
      friction: 8,
      tension: 12,
      useNativeDriver: true,
    }).start();
    setIsFlipped(!isFlipped);
  };

  const resetFlipAndAdvance = () => {
    flipAnim.setValue(0);
    setIsFlipped(false);
    setIndex((prev) => prev + 1);
  };

  const handleAction = async (success: boolean) => {
    if (!currentWord) return;
    await onReviewWord(currentWord.id, success);
    resetFlipAndAdvance();
  };

  const frontRotate = flipAnim.interpolate({
    inputRange: [0, 180],
    outputRange: ['0deg', '180deg'],
  });
  const backRotate = flipAnim.interpolate({
    inputRange: [0, 180],
    outputRange: ['180deg', '360deg'],
  });

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >
      {/* Filter Chips */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterScroll}
      >
        {(
          [
            { key: 'all', label: `Tümü (${words.length})` },
            { key: 'today', label: 'Bugün Eklenenler' },
            { key: 'my_level', label: `Seviyem (${userLevel})` },
            { key: 'needs_water', label: 'Sulama Bekleyenler' },
          ] as { key: CardFilter; label: string }[]
        ).map((item) => {
          const active = filter === item.key;
          return (
            <TouchableOpacity
              key={item.key}
              onPress={() => {
                setFilter(item.key);
                setIndex(0);
                flipAnim.setValue(0);
                setIsFlipped(false);
              }}
              style={[styles.filterChip, active && styles.filterChipActive]}
            >
              <Text style={[styles.filterText, active && styles.filterTextActive]}>
                {item.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {!currentWord ? (
        <TwinkleCard style={styles.emptyCard} borderRadius={24}>
          <Ionicons name="leaf-outline" size={38} color={TWINKLE_THEME.accents.mint} />
          <Text style={styles.emptyTitle}>Bu filtrede kelime yok</Text>
          <Text style={styles.emptySub}>
            Başka bir kategori seçebilir veya yeni bir kelime ekleyebilirsin.
          </Text>
        </TwinkleCard>
      ) : (
        <>
          <View style={styles.counterRow}>
            <Text style={styles.counterText}>
              Kart {safeIndex + 1} / {filtered.length}
            </Text>
            <Text style={styles.hintText}>Çevirmek için karta dokun ✨</Text>
          </View>

          {/* 3D Flip Card */}
          <TouchableOpacity
            activeOpacity={0.95}
            onPress={flipCard}
            style={styles.cardStage}
          >
            {/* Front Face */}
            <Animated.View
              style={[
                styles.flipFace,
                {
                  transform: [{ perspective: 1000 }, { rotateY: frontRotate }],
                  zIndex: isFlipped ? 0 : 1,
                },
              ]}
              pointerEvents={isFlipped ? 'none' : 'auto'}
            >
              <TwinkleCard
                style={styles.flashcard}
                borderRadius={28}
                borderColor="rgba(253, 224, 71, 0.35)"
                gradientColors={['rgba(28, 26, 68, 0.85)', 'rgba(14, 18, 44, 0.88)']}
              >
                <View style={styles.cardTopMeta}>
                  <View
                    style={[
                      styles.levelBadge,
                      { backgroundColor: TWINKLE_THEME.levels[currentWord.level].bg },
                    ]}
                  >
                    <Text
                      style={[
                        styles.levelBadgeText,
                        { color: TWINKLE_THEME.levels[currentWord.level].color },
                      ]}
                    >
                      {currentWord.level} • {currentWord.partOfSpeech}
                    </Text>
                  </View>
                  <View style={styles.stageBadge}>
                    <Text style={styles.stageText}>
                      {TWINKLE_THEME.stages[getGrowthStage(currentWord.streak)].emoji}{' '}
                      {TWINKLE_THEME.stages[getGrowthStage(currentWord.streak)].label}
                    </Text>
                  </View>
                </View>

                <View style={styles.frontCenter}>
                  <Text style={styles.mainWord}>{currentWord.word}</Text>
                  {Boolean(currentWord.phonetic) && (
                    <Text style={styles.phonetic}>{currentWord.phonetic}</Text>
                  )}

                  <TouchableOpacity
                    onPress={() => speakEnglish(currentWord.word)}
                    style={styles.audioCircle}
                    activeOpacity={0.75}
                  >
                    <Ionicons
                      name="volume-high"
                      size={22}
                      color={TWINKLE_THEME.accents.gold}
                    />
                    <Text style={styles.audioLabel}>Dinle</Text>
                  </TouchableOpacity>
                </View>

                <Text style={styles.tapFlipFooter}>
                  Anlamı & 2 Örnek Cümleyi Gör ↻
                </Text>
              </TwinkleCard>
            </Animated.View>

            {/* Back Face */}
            <Animated.View
              style={[
                styles.flipFace,
                styles.flipBack,
                {
                  transform: [{ perspective: 1000 }, { rotateY: backRotate }],
                  zIndex: isFlipped ? 1 : 0,
                },
              ]}
              pointerEvents={isFlipped ? 'auto' : 'none'}
            >
              <TwinkleCard
                style={styles.flashcard}
                borderRadius={28}
                borderColor="rgba(52, 211, 153, 0.42)"
                gradientColors={['rgba(16, 38, 52, 0.90)', 'rgba(18, 20, 50, 0.92)']}
              >
                <View style={styles.backHeader}>
                  <View>
                    <Text style={styles.backWord}>{currentWord.word}</Text>
                    <Text style={styles.backMeaning}>{currentWord.meaningTr}</Text>
                  </View>
                  <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
                    <TouchableOpacity
                      onPress={() =>
                        openCambridgeDictionary(currentWord.word, 'english-turkish')
                      }
                      style={styles.cambridgeBadge}
                    >
                      <Ionicons
                        name="book-outline"
                        size={13}
                        color={TWINKLE_THEME.accents.cyan}
                      />
                      <Text style={styles.cambridgeBadgeText}>Cambridge ↗</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => speakEnglish(currentWord.word)}
                      style={styles.miniSpeak}
                    >
                      <Ionicons
                        name="volume-high"
                        size={18}
                        color={TWINKLE_THEME.accents.gold}
                      />
                    </TouchableOpacity>
                  </View>
                </View>

                <View style={styles.examplesContainer}>
                  {currentWord.examples.map((ex, idx) => (
                    <View key={idx} style={styles.exampleItem}>
                      <View style={styles.exampleTitleRow}>
                        <Text style={styles.exampleNum}>Örnek {idx + 1}</Text>
                        <TouchableOpacity onPress={() => speakEnglish(ex.en)}>
                          <Ionicons
                            name="volume-medium-outline"
                            size={16}
                            color={TWINKLE_THEME.accents.cyan}
                          />
                        </TouchableOpacity>
                      </View>
                      <Text style={styles.exampleEn}>{ex.en}</Text>
                      <Text style={styles.exampleTr}>{ex.tr}</Text>
                    </View>
                  ))}
                </View>
              </TwinkleCard>
            </Animated.View>
          </TouchableOpacity>

          {/* Learning Actions */}
          <View style={styles.actionRow}>
            <TwinkleButton
              title="Tekrar Et (Sula 💧)"
              variant="glass"
              size="medium"
              onPress={() => handleAction(false)}
              style={{ flex: 1 }}
            />
            <TwinkleButton
              title="Öğrendim (+15 ✨)"
              variant="mint"
              size="medium"
              onPress={() => handleAction(true)}
              style={{ flex: 1 }}
            />
          </View>
        </>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingTop: 6,
    paddingBottom: 24,
  },
  filterScroll: {
    gap: 8,
    paddingBottom: 14,
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.14)',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  filterChipActive: {
    borderColor: TWINKLE_THEME.accents.gold,
    backgroundColor: 'rgba(253, 224, 71, 0.16)',
  },
  filterText: {
    color: TWINKLE_THEME.text.secondary,
    fontSize: 12,
    fontWeight: '600',
  },
  filterTextActive: {
    color: TWINKLE_THEME.accents.gold,
    fontWeight: '700',
  },
  counterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
    paddingHorizontal: 4,
  },
  counterText: {
    color: TWINKLE_THEME.text.primary,
    fontSize: 13,
    fontWeight: '700',
  },
  hintText: {
    color: TWINKLE_THEME.accents.gold,
    fontSize: 12,
    fontWeight: '600',
  },
  cardStage: {
    minHeight: 370,
    position: 'relative',
    marginBottom: 18,
  },
  flipFace: {
    width: '100%',
    minHeight: 370,
    backfaceVisibility: 'hidden',
  },
  flipBack: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
  },
  flashcard: {
    minHeight: 370,
    padding: 20,
    justifyContent: 'space-between',
  },
  cardTopMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  levelBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
  },
  levelBadgeText: {
    fontSize: 12,
    fontWeight: '700',
  },
  stageBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
  },
  stageText: {
    color: TWINKLE_THEME.text.secondary,
    fontSize: 12,
    fontWeight: '600',
  },
  frontCenter: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 20,
  },
  mainWord: {
    color: TWINKLE_THEME.text.primary,
    fontSize: 34,
    fontWeight: '800',
    textAlign: 'center',
    letterSpacing: 0.5,
  },
  phonetic: {
    color: TWINKLE_THEME.accents.lavender,
    fontSize: 16,
    marginTop: 6,
  },
  audioCircle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 22,
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 20,
    backgroundColor: 'rgba(253, 224, 71, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(253, 224, 71, 0.35)',
  },
  audioLabel: {
    color: TWINKLE_THEME.accents.gold,
    fontSize: 13,
    fontWeight: '700',
  },
  tapFlipFooter: {
    color: TWINKLE_THEME.text.muted,
    fontSize: 12,
    textAlign: 'center',
  },
  backHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
    paddingBottom: 12,
    marginBottom: 12,
  },
  backWord: {
    color: TWINKLE_THEME.text.secondary,
    fontSize: 14,
    fontWeight: '700',
  },
  backMeaning: {
    color: TWINKLE_THEME.accents.mint,
    fontSize: 22,
    fontWeight: '800',
    marginTop: 3,
    maxWidth: 260,
  },
  miniSpeak: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(253, 224, 71, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cambridgeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 14,
    backgroundColor: 'rgba(56, 189, 248, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.35)',
  },
  cambridgeBadgeText: {
    color: TWINKLE_THEME.accents.cyan,
    fontSize: 11,
    fontWeight: '700',
  },
  examplesContainer: {
    gap: 10,
    flex: 1,
    justifyContent: 'center',
  },
  exampleItem: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 14,
    padding: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  exampleTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  exampleNum: {
    color: TWINKLE_THEME.accents.gold,
    fontSize: 11,
    fontWeight: '700',
  },
  exampleEn: {
    color: TWINKLE_THEME.text.primary,
    fontSize: 14,
    fontWeight: '600',
    lineHeight: 19,
  },
  exampleTr: {
    color: TWINKLE_THEME.text.muted,
    fontSize: 12,
    marginTop: 3,
    lineHeight: 17,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 10,
  },
  emptyCard: {
    padding: 28,
    alignItems: 'center',
    marginTop: 20,
  },
  emptyTitle: {
    color: TWINKLE_THEME.text.primary,
    fontSize: 17,
    fontWeight: '700',
    marginTop: 10,
  },
  emptySub: {
    color: TWINKLE_THEME.text.muted,
    fontSize: 13,
    textAlign: 'center',
    marginTop: 5,
  },
});
