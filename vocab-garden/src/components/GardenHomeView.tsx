import React from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { TwinkleCard } from './twinkle/TwinkleCard';
import { TwinkleButton } from './twinkle/TwinkleButton';
import { getGrowthStage, TWINKLE_THEME } from '../constants/theme';
import { CEFRLevel, GardenStats, VocabWord } from '../types/vocab';
import { speakEnglish } from '../utils/vocabHelpers';
import { openCambridgeDictionary } from '../utils/cambridge';

interface GardenHomeViewProps {
  stats: GardenStats;
  userLevel: CEFRLevel;
  todayWords: VocabWord[];
  totalWords: number;
  onSelectLevel: (level: CEFRLevel) => void;
  onOpenAddWord: () => void;
  onStartTenQuiz: () => void;
  onGoToFlashcards: () => void;
  onGoToLexicon: () => void;
}

const LEVELS: CEFRLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

export const GardenHomeView: React.FC<GardenHomeViewProps> = ({
  stats,
  userLevel,
  todayWords,
  totalWords,
  onSelectLevel,
  onOpenAddWord,
  onStartTenQuiz,
  onGoToFlashcards,
  onGoToLexicon,
}) => {
  const goalPct = Math.min(
    100,
    Math.round((stats.dailyReviewedCount / Math.max(1, stats.dailyGoal)) * 100)
  );

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >
      {/* Twinkle Hero Garden Card */}
      <TwinkleCard
        gradientColors={TWINKLE_THEME.glass.heroGradient}
        borderColor="rgba(253, 224, 71, 0.35)"
        borderRadius={26}
        style={styles.heroCard}
      >
        <View style={styles.heroTop}>
          <View>
            <Text style={styles.heroEyebrow}>✨ YILDIZLI KELİME BAHÇEN</Text>
            <Text style={styles.heroTitle}>Bugünkü Büyüme</Text>
          </View>
          <View style={styles.dewBadge}>
            <Ionicons name="water" size={14} color={TWINKLE_THEME.accents.cyan} />
            <Text style={styles.dewText}>{stats.dewdrops} Çiy</Text>
          </View>
        </View>

        {/* Daily Goal Progress */}
        <View style={styles.progressHeader}>
          <Text style={styles.progressLabel}>
            Günlük Pratik: {stats.dailyReviewedCount} / {stats.dailyGoal} kelime
          </Text>
          <Text style={styles.progressPct}>%{goalPct}</Text>
        </View>
        <View style={styles.progressTrack}>
          <LinearGradient
            colors={['#FDE047', '#34D399', '#38BDF8']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={[styles.progressFill, { width: `${Math.max(6, goalPct)}%` }]}
          />
        </View>

        {/* Quick Metrics Row */}
        <View style={styles.metricsRow}>
          <View style={styles.metricItem}>
            <Text style={styles.metricValue}>{stats.dailyAddedCount}</Text>
            <Text style={styles.metricLabel}>Bugün Eklenen</Text>
          </View>
          <View style={styles.metricDivider} />
          <View style={styles.metricItem}>
            <Text style={[styles.metricValue, { color: TWINKLE_THEME.accents.mint }]}>
              {stats.knownCount}
            </Text>
            <Text style={styles.metricLabel}>Bildiğim Kelime</Text>
          </View>
          <View style={styles.metricDivider} />
          <View style={styles.metricItem}>
            <Text style={[styles.metricValue, { color: TWINKLE_THEME.accents.gold }]}>
              {stats.dayStreak} Gün
            </Text>
            <Text style={styles.metricLabel}>Seri</Text>
          </View>
        </View>
      </TwinkleCard>

      {/* Primary Action Buttons */}
      <View style={styles.ctaRow}>
        <TwinkleButton
          title="Sözlük"
          variant="lavender"
          size="medium"
          onPress={onGoToLexicon}
          style={{ flex: 1 }}
          icon={<Ionicons name="book-outline" size={18} color="#fff" />}
        />
        <TwinkleButton
          title="10 Soruluk Quiz"
          variant="gold"
          size="medium"
          onPress={onStartTenQuiz}
          style={{ flex: 1 }}
          icon={<Ionicons name="sparkles" size={17} color="#fff" />}
        />
      </View>

      {/* User CEFR Level Selector */}
      <Text style={styles.sectionTitle}>İNGİLİZCE SEVİYEM (QUIZ HEDEFİ)</Text>
      <TwinkleCard style={styles.levelCard} borderRadius={22}>
        <Text style={styles.levelHint}>
          Seçili seviyene ({userLevel}) ve bildiğin {stats.knownCount} kelimeye göre sana özel 10 soruluk quizler hazırlanır.
        </Text>
        <View style={styles.levelRow}>
          {LEVELS.map((lvl) => {
            const active = userLevel === lvl;
            const info = TWINKLE_THEME.levels[lvl];
            return (
              <TouchableOpacity
                key={lvl}
                onPress={() => onSelectLevel(lvl)}
                style={[
                  styles.levelPill,
                  active && {
                    borderColor: info.color,
                    backgroundColor: info.bg,
                  },
                ]}
                activeOpacity={0.75}
              >
                <Text
                  style={[
                    styles.levelPillText,
                    active && { color: info.color, fontWeight: '800' },
                  ]}
                >
                  {lvl}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </TwinkleCard>

      {/* Garden Growth Stage Breakdown */}
      <Text style={styles.sectionTitle}>BAHÇEDEKİ BİTKİ AŞAMALARI ({totalWords} KELİME)</Text>
      <View style={styles.stageGrid}>
        {(['seed', 'sprout', 'bloom', 'starlight'] as const).map((stage) => {
          const info = TWINKLE_THEME.stages[stage];
          const count = stats.stageCounts[stage];
          return (
            <TwinkleCard
              key={stage}
              style={styles.stageCard}
              borderRadius={18}
              borderColor={count > 0 ? `${info.color}55` : TWINKLE_THEME.glass.borderSoft}
              onPress={onGoToFlashcards}
            >
              <Text style={styles.stageEmoji}>{info.emoji}</Text>
              <Text style={[styles.stageCount, { color: info.color }]}>{count}</Text>
              <Text style={styles.stageLabel}>{info.label}</Text>
            </TwinkleCard>
          );
        })}
      </View>

      {/* Words Added Today */}
      <View style={styles.todayHeader}>
        <Text style={[styles.sectionTitle, { marginTop: 0, marginBottom: 0 }]}>
          BUGÜN ÖĞRENDİĞİM KELİMELER ({todayWords.length})
        </Text>
        <TouchableOpacity onPress={onOpenAddWord}>
          <Text style={styles.addMoreLink}>+ Ekle</Text>
        </TouchableOpacity>
      </View>

      {todayWords.length === 0 ? (
        <TwinkleCard style={styles.emptyTodayCard} borderRadius={20}>
          <Ionicons name="moon-outline" size={28} color={TWINKLE_THEME.accents.gold} />
          <Text style={styles.emptyTodayTitle}>Bugün henüz yeni kelime dikmedin</Text>
          <Text style={styles.emptyTodaySub}>
            Her gün öğrendiğin kelimeleri anlamı ve 2 örnek cümlesiyle eklemek için yukarıdaki "+ Ekle" butonunu kullanabilirsin.
          </Text>
        </TwinkleCard>
      ) : (
        todayWords.map((item) => {
          const stageInfo = TWINKLE_THEME.stages[getGrowthStage(item.streak)];
          const lvlInfo = TWINKLE_THEME.levels[item.level];
          return (
            <TwinkleCard key={item.id} style={styles.todayWordCard} borderRadius={20}>
              <View style={styles.wordTopRow}>
                <View style={styles.wordTitleWrap}>
                  <Text style={styles.wordText}>{item.word}</Text>
                  <View style={[styles.miniBadge, { backgroundColor: lvlInfo.bg }]}>
                    <Text style={[styles.miniBadgeText, { color: lvlInfo.color }]}>
                      {item.level}
                    </Text>
                  </View>
                  <Text style={styles.stageMini}>{stageInfo.emoji}</Text>
                </View>

                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <TouchableOpacity
                    onPress={() => openCambridgeDictionary(item.word, 'english-turkish')}
                    style={styles.cambridgeMiniBtn}
                  >
                    <Text style={styles.cambridgeMiniText}>Cambridge ↗</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => speakEnglish(item.word)}
                    style={styles.speakBtn}
                  >
                    <Ionicons name="volume-high" size={16} color={TWINKLE_THEME.accents.gold} />
                  </TouchableOpacity>
                </View>
              </View>

              <Text style={styles.meaningText}>{item.meaningTr}</Text>

              <View style={styles.examplesPreview}>
                {item.examples.map((ex, idx) => (
                  <View key={idx} style={styles.exampleLine}>
                    <Text style={styles.exampleEn}>
                      {idx + 1}. {ex.en}
                    </Text>
                    <Text style={styles.exampleTr}>{ex.tr}</Text>
                  </View>
                ))}
              </View>
            </TwinkleCard>
          );
        })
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
  heroCard: {
    padding: 18,
    marginBottom: 14,
  },
  heroTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 14,
  },
  heroEyebrow: {
    color: TWINKLE_THEME.accents.gold,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.9,
  },
  heroTitle: {
    color: TWINKLE_THEME.text.primary,
    fontSize: 20,
    fontWeight: '800',
    marginTop: 2,
  },
  dewBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 14,
    backgroundColor: 'rgba(56, 189, 248, 0.16)',
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.45)',
  },
  dewText: {
    color: TWINKLE_THEME.accents.cyan,
    fontSize: 12,
    fontWeight: '700',
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  progressLabel: {
    color: TWINKLE_THEME.text.secondary,
    fontSize: 12,
    fontWeight: '600',
  },
  progressPct: {
    color: TWINKLE_THEME.accents.gold,
    fontSize: 12,
    fontWeight: '800',
  },
  progressTrack: {
    height: 9,
    borderRadius: 5,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    overflow: 'hidden',
    marginBottom: 16,
  },
  progressFill: {
    height: '100%',
    borderRadius: 5,
  },
  metricsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.08)',
  },
  metricItem: {
    alignItems: 'center',
  },
  metricValue: {
    color: TWINKLE_THEME.text.primary,
    fontSize: 17,
    fontWeight: '800',
  },
  metricLabel: {
    color: TWINKLE_THEME.text.muted,
    fontSize: 11,
    marginTop: 2,
  },
  metricDivider: {
    width: 1,
    height: 26,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  ctaRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 18,
  },
  sectionTitle: {
    color: TWINKLE_THEME.text.muted,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.8,
    marginBottom: 10,
    marginLeft: 2,
  },
  levelCard: {
    padding: 14,
    marginBottom: 18,
  },
  levelHint: {
    color: TWINKLE_THEME.text.secondary,
    fontSize: 12,
    lineHeight: 17,
    marginBottom: 12,
  },
  levelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 6,
  },
  levelPill: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.14)',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    alignItems: 'center',
  },
  levelPillText: {
    color: TWINKLE_THEME.text.secondary,
    fontSize: 13,
    fontWeight: '600',
  },
  stageGrid: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 20,
  },
  stageCard: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 6,
    alignItems: 'center',
  },
  stageEmoji: {
    fontSize: 20,
    marginBottom: 4,
  },
  stageCount: {
    fontSize: 17,
    fontWeight: '800',
  },
  stageLabel: {
    color: TWINKLE_THEME.text.muted,
    fontSize: 10,
    fontWeight: '600',
    marginTop: 2,
    textAlign: 'center',
  },
  todayHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  addMoreLink: {
    color: TWINKLE_THEME.accents.mint,
    fontSize: 13,
    fontWeight: '700',
  },
  emptyTodayCard: {
    padding: 22,
    alignItems: 'center',
  },
  emptyTodayTitle: {
    color: TWINKLE_THEME.text.primary,
    fontSize: 15,
    fontWeight: '700',
    marginTop: 10,
  },
  emptyTodaySub: {
    color: TWINKLE_THEME.text.muted,
    fontSize: 12,
    textAlign: 'center',
    marginTop: 4,
    lineHeight: 17,
  },
  todayWordCard: {
    padding: 15,
    marginBottom: 10,
  },
  wordTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  wordTitleWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  wordText: {
    color: TWINKLE_THEME.text.primary,
    fontSize: 18,
    fontWeight: '800',
  },
  miniBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  miniBadgeText: {
    fontSize: 11,
    fontWeight: '800',
  },
  stageMini: {
    fontSize: 15,
  },
  speakBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(253, 224, 71, 0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cambridgeMiniBtn: {
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 10,
    backgroundColor: 'rgba(56, 189, 248, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.35)',
  },
  cambridgeMiniText: {
    color: TWINKLE_THEME.accents.cyan,
    fontSize: 10,
    fontWeight: '700',
  },
  meaningText: {
    color: TWINKLE_THEME.accents.mint,
    fontSize: 14,
    fontWeight: '700',
    marginTop: 4,
    marginBottom: 10,
  },
  examplesPreview: {
    gap: 8,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.08)',
    paddingTop: 10,
  },
  exampleLine: {
    gap: 2,
  },
  exampleEn: {
    color: TWINKLE_THEME.text.primary,
    fontSize: 13,
    fontWeight: '500',
  },
  exampleTr: {
    color: TWINKLE_THEME.text.muted,
    fontSize: 12,
  },
});
