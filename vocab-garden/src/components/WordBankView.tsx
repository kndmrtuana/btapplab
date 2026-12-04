import React, { useMemo, useState } from 'react';
import {
  Alert,
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { TwinkleCard } from './twinkle/TwinkleCard';
import { TwinkleInput } from './twinkle/TwinkleInput';
import { getGrowthStage, TWINKLE_THEME } from '../constants/theme';
import { CEFRLevel, VocabWord } from '../types/vocab';
import { getTodayDateString, speakEnglish } from '../utils/vocabHelpers';
import { openCambridgeDictionary } from '../utils/cambridge';

interface WordBankViewProps {
  words: VocabWord[];
  userLevel: CEFRLevel;
  onToggleKnown: (wordId: string) => Promise<void>;
  onDeleteWord: (wordId: string) => Promise<void>;
  onOpenAddWord: () => void;
}

type BankFilter = 'all' | 'today' | 'known' | CEFRLevel;

export const WordBankView: React.FC<WordBankViewProps> = ({
  words,
  userLevel,
  onToggleKnown,
  onDeleteWord,
  onOpenAddWord,
}) => {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<BankFilter>('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const today = getTodayDateString();
    return words.filter((w) => {
      if (filter === 'today' && w.addedDate !== today) return false;
      if (filter === 'known' && !w.isKnown && !w.isCustom && w.streak === 0)
        return false;
      if (
        ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].includes(filter) &&
        w.level !== filter
      ) {
        return false;
      }

      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          w.word.toLowerCase().includes(q) ||
          w.meaningTr.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [words, filter, search]);

  const confirmDelete = (item: VocabWord) => {
    Alert.alert(
      'Kelimeyi Sil',
      `"${item.word}" kelimesini bahçenden silmek istiyor musun?`,
      [
        { text: 'Vazgeç', style: 'cancel' },
        {
          text: 'Sil',
          style: 'destructive',
          onPress: () => onDeleteWord(item.id),
        },
      ]
    );
  };

  const filterChips: { key: BankFilter; label: string }[] = [
    { key: 'all', label: `Tümü (${words.length})` },
    { key: 'today', label: 'Bugün Eklenenler' },
    { key: 'known', label: 'Bildiklerim' },
    { key: userLevel, label: `Seviyem (${userLevel})` },
    { key: 'A1', label: 'A1' },
    { key: 'A2', label: 'A2' },
    { key: 'B1', label: 'B1' },
    { key: 'B2', label: 'B2' },
    { key: 'C1', label: 'C1' },
    { key: 'C2', label: 'C2' },
  ];

  // Deduplicate chips if userLevel matches one of A1-C2
  const uniqueChips = filterChips.filter(
    (c, idx, arr) => arr.findIndex((x) => x.key === c.key) === idx
  );

  return (
    <View style={styles.root}>
      <View style={styles.topControls}>
        <TwinkleInput
          placeholder="Kelime veya Türkçe anlam ara..."
          value={search}
          onChangeText={setSearch}
          allowClear
          leftIcon={
            <Ionicons name="search" size={18} color={TWINKLE_THEME.accents.gold} />
          }
        />

        <View style={styles.refBanner}>
          <Ionicons name="book-outline" size={13} color={TWINKLE_THEME.accents.cyan} />
          <Text style={styles.refBannerText}>
            Referans Sözlük: Cambridge English–Turkish Dictionary
          </Text>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsScroll}
        >
          {uniqueChips.map((chip) => {
            const active = filter === chip.key;
            return (
              <TouchableOpacity
                key={chip.key}
                onPress={() => setFilter(chip.key)}
                style={[styles.chip, active && styles.chipActive]}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>
                  {chip.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <TwinkleCard style={styles.emptyCard} borderRadius={22}>
            <Ionicons
              name="book-outline"
              size={34}
              color={TWINKLE_THEME.accents.lavender}
            />
            <Text style={styles.emptyTitle}>Kelime bulunamadı</Text>
            <Text style={styles.emptySub}>
              Yeni bir kelime ekleyerek bahçeni büyütebilirsin.
            </Text>
            <TouchableOpacity onPress={onOpenAddWord} style={styles.emptyAddBtn}>
              <Text style={styles.emptyAddText}>+ Yeni Kelime Ekle</Text>
            </TouchableOpacity>
          </TwinkleCard>
        }
        renderItem={({ item }) => {
          const isExpanded = expandedId === item.id;
          const lvl = TWINKLE_THEME.levels[item.level];
          const stage = TWINKLE_THEME.stages[getGrowthStage(item.streak)];

          return (
            <TwinkleCard
              style={styles.wordCard}
              borderRadius={20}
              onPress={() => setExpandedId(isExpanded ? null : item.id)}
            >
              <View style={styles.cardHeader}>
                <View style={{ flex: 1 }}>
                  <View style={styles.wordRow}>
                    <Text style={styles.wordTitle}>{item.word}</Text>
                    <View style={[styles.lvlPill, { backgroundColor: lvl.bg }]}>
                      <Text style={[styles.lvlText, { color: lvl.color }]}>
                        {item.level}
                      </Text>
                    </View>
                    <Text style={styles.stageEmoji}>{stage.emoji}</Text>
                  </View>
                  <Text style={styles.meaning}>{item.meaningTr}</Text>
                </View>

                <View style={styles.actions}>
                  <TouchableOpacity
                    onPress={() => openCambridgeDictionary(item.word, 'english-turkish')}
                    style={styles.cambridgeChip}
                  >
                    <Text style={styles.cambridgeChipText}>Cambridge ↗</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    onPress={() => speakEnglish(item.word)}
                    style={styles.iconBtn}
                  >
                    <Ionicons
                      name="volume-high-outline"
                      size={17}
                      color={TWINKLE_THEME.accents.gold}
                    />
                  </TouchableOpacity>

                  <TouchableOpacity
                    onPress={() => onToggleKnown(item.id)}
                    style={[
                      styles.iconBtn,
                      item.isKnown && {
                        backgroundColor: 'rgba(52, 211, 153, 0.2)',
                        borderColor: TWINKLE_THEME.accents.mint,
                      },
                    ]}
                  >
                    <Ionicons
                      name={item.isKnown ? 'checkmark-circle' : 'checkmark-circle-outline'}
                      size={17}
                      color={
                        item.isKnown
                          ? TWINKLE_THEME.accents.mint
                          : TWINKLE_THEME.text.muted
                      }
                    />
                  </TouchableOpacity>

                  {item.isCustom && (
                    <TouchableOpacity
                      onPress={() => confirmDelete(item)}
                      style={styles.iconBtn}
                    >
                      <Ionicons
                        name="trash-outline"
                        size={16}
                        color={TWINKLE_THEME.accents.rose}
                      />
                    </TouchableOpacity>
                  )}
                </View>
              </View>

              {/* Two Example Sentences (always available; expand/collapse toggle) */}
              <View style={styles.examplesBox}>
                <Text style={styles.examplesLabel}>
                  2 Örnek Cümle {isExpanded ? '▲' : '▼'}
                </Text>
                {(isExpanded ? item.examples : item.examples.slice(0, 1)).map(
                  (ex, idx) => (
                    <View key={idx} style={styles.exampleItem}>
                      <View style={styles.exRow}>
                        <Text style={styles.exEn}>
                          {idx + 1}. {ex.en}
                        </Text>
                        <TouchableOpacity onPress={() => speakEnglish(ex.en)}>
                          <Ionicons
                            name="volume-medium-outline"
                            size={15}
                            color={TWINKLE_THEME.accents.cyan}
                          />
                        </TouchableOpacity>
                      </View>
                      <Text style={styles.exTr}>{ex.tr}</Text>
                    </View>
                  )
                )}
                {!isExpanded && (
                  <Text style={styles.moreHint}>
                    2. örnek cümleyi görmek için dokun...
                  </Text>
                )}
              </View>
            </TwinkleCard>
          );
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  topControls: {
    paddingHorizontal: 16,
    paddingTop: 6,
  },
  refBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 8,
    paddingHorizontal: 4,
  },
  refBannerText: {
    color: TWINKLE_THEME.accents.cyan,
    fontSize: 11,
    fontWeight: '600',
  },
  chipsScroll: {
    gap: 8,
    paddingVertical: 12,
  },
  chip: {
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.14)',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  chipActive: {
    borderColor: TWINKLE_THEME.accents.gold,
    backgroundColor: 'rgba(253, 224, 71, 0.16)',
  },
  chipText: {
    color: TWINKLE_THEME.text.secondary,
    fontSize: 12,
    fontWeight: '600',
  },
  chipTextActive: {
    color: TWINKLE_THEME.accents.gold,
    fontWeight: '700',
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  wordCard: {
    padding: 15,
    marginBottom: 10,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 8,
  },
  wordRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 7,
  },
  wordTitle: {
    color: TWINKLE_THEME.text.primary,
    fontSize: 18,
    fontWeight: '800',
  },
  lvlPill: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 7,
  },
  lvlText: {
    fontSize: 10,
    fontWeight: '800',
  },
  stageEmoji: {
    fontSize: 14,
  },
  meaning: {
    color: TWINKLE_THEME.accents.mint,
    fontSize: 14,
    fontWeight: '700',
    marginTop: 4,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  cambridgeChip: {
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.35)',
    backgroundColor: 'rgba(56, 189, 248, 0.12)',
  },
  cambridgeChipText: {
    color: TWINKLE_THEME.accents.cyan,
    fontSize: 10,
    fontWeight: '700',
  },
  iconBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  examplesBox: {
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.08)',
  },
  examplesLabel: {
    color: TWINKLE_THEME.accents.lavender,
    fontSize: 11,
    fontWeight: '700',
    marginBottom: 6,
  },
  exampleItem: {
    marginBottom: 6,
  },
  exRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 8,
  },
  exEn: {
    color: TWINKLE_THEME.text.primary,
    fontSize: 13,
    flex: 1,
    lineHeight: 18,
  },
  exTr: {
    color: TWINKLE_THEME.text.muted,
    fontSize: 12,
    marginTop: 2,
  },
  moreHint: {
    color: TWINKLE_THEME.text.subtle,
    fontSize: 11,
    fontStyle: 'italic',
  },
  emptyCard: {
    padding: 26,
    alignItems: 'center',
    marginTop: 12,
  },
  emptyTitle: {
    color: TWINKLE_THEME.text.primary,
    fontSize: 16,
    fontWeight: '700',
    marginTop: 10,
  },
  emptySub: {
    color: TWINKLE_THEME.text.muted,
    fontSize: 12,
    textAlign: 'center',
    marginTop: 4,
  },
  emptyAddBtn: {
    marginTop: 12,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 14,
    backgroundColor: 'rgba(52, 211, 153, 0.2)',
  },
  emptyAddText: {
    color: TWINKLE_THEME.accents.mint,
    fontSize: 13,
    fontWeight: '700',
  },
});
