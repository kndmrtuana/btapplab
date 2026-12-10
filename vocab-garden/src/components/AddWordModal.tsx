import React, { useEffect, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { TwinkleCard } from './twinkle/TwinkleCard';
import { TwinkleInput } from './twinkle/TwinkleInput';
import { TwinkleButton } from './twinkle/TwinkleButton';
import { TWINKLE_THEME } from '../constants/theme';
import { CEFRLevel, DeckCategory, ExampleSentence } from '../types/vocab';
import { generateTwoExampleSentences } from '../utils/vocabHelpers';
import { openCambridgeDictionary } from '../utils/cambridge';

interface AddWordModalProps {
  visible: boolean;
  defaultLevel: CEFRLevel;
  onClose: () => void;
  onAddWord: (payload: {
    word: string;
    phonetic?: string;
    partOfSpeech: string;
    meaningTr: string;
    level: CEFRLevel;
    category: DeckCategory;
    examples: [ExampleSentence, ExampleSentence];
    markAsKnown?: boolean;
  }) => Promise<unknown>;
}

const LEVELS: CEFRLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
const POS_OPTIONS = [
  { key: 'noun', label: 'İsim (noun)' },
  { key: 'verb', label: 'Fiil (verb)' },
  { key: 'adjective', label: 'Sıfat (adj)' },
  { key: 'adverb', label: 'Zarf (adv)' },
  { key: 'idiom', label: 'Deyim (idiom)' },
];

export const AddWordModal: React.FC<AddWordModalProps> = ({
  visible,
  defaultLevel,
  onClose,
  onAddWord,
}) => {
  const insets = useSafeAreaInsets();
  const [word, setWord] = useState('');
  const [meaningTr, setMeaningTr] = useState('');
  const [phonetic, setPhonetic] = useState('');
  const [partOfSpeech, setPartOfSpeech] = useState('noun');
  const [level, setLevel] = useState<CEFRLevel>(defaultLevel);
  const [category, setCategory] = useState<DeckCategory>('Custom');

  const [ex1En, setEx1En] = useState('');
  const [ex1Tr, setEx1Tr] = useState('');
  const [ex2En, setEx2En] = useState('');
  const [ex2Tr, setEx2Tr] = useState('');
  const [markAsKnown, setMarkAsKnown] = useState(true);

  useEffect(() => {
    if (visible) {
      setLevel(defaultLevel);
    }
  }, [visible, defaultLevel]);

  const handleAutoFillExamples = () => {
    if (!word.trim() || !meaningTr.trim()) {
      Alert.alert(
        'Önce Kelime ve Anlamı Girin',
        'Otomatik 2 örnek cümle üretebilmem için İngilizce kelimeyi ve Türkçe anlamını yazmalısın.'
      );
      return;
    }
    const [first, second] = generateTwoExampleSentences(
      word,
      meaningTr,
      partOfSpeech
    );
    setEx1En(first.en);
    setEx1Tr(first.tr);
    setEx2En(second.en);
    setEx2Tr(second.tr);
  };

  const resetForm = () => {
    setWord('');
    setMeaningTr('');
    setPhonetic('');
    setPartOfSpeech('noun');
    setCategory('Custom');
    setEx1En('');
    setEx1Tr('');
    setEx2En('');
    setEx2Tr('');
    setMarkAsKnown(true);
  };

  const handleSave = async () => {
    if (!word.trim()) {
      Alert.alert('Eksik Bilgi', 'Lütfen öğrendiğin İngilizce kelimeyi yaz.');
      return;
    }
    if (!meaningTr.trim()) {
      Alert.alert('Eksik Bilgi', 'Lütfen kelimenin Türkçe anlamını yaz.');
      return;
    }

    const fallback = generateTwoExampleSentences(word, meaningTr, partOfSpeech);

    const example1: ExampleSentence = {
      en: ex1En.trim() || fallback[0].en,
      tr: ex1Tr.trim() || fallback[0].tr,
    };
    const example2: ExampleSentence = {
      en: ex2En.trim() || fallback[1].en,
      tr: ex2Tr.trim() || fallback[1].tr,
    };

    await onAddWord({
      word,
      phonetic,
      partOfSpeech,
      meaningTr,
      level,
      category,
      examples: [example1, example2],
      markAsKnown,
    });

    resetForm();
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.overlay}
      >
        <TouchableOpacity
          style={StyleSheet.absoluteFill}
          activeOpacity={1}
          onPress={onClose}
        />

        <TwinkleCard
          style={styles.modalCard}
          borderRadius={28}
          borderColor="rgba(109, 40, 217, 0.25)"
          gradientColors={['rgba(255, 255, 255, 0.98)', 'rgba(248, 250, 252, 0.96)']}
        >
          {/* Header */}
          <View style={styles.header}>
            <View>
              <Text style={styles.title}>🌱 Yeni Kelime Dik</Text>
              <Text style={styles.subtitle}>
                Bugün öğrendiğin kelimeyi 2 örnek cümleyle bahçene ekle
              </Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Ionicons name="close" size={20} color={TWINKLE_THEME.text.muted} />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            <Text style={styles.label}>İNGİLİZCE KELİME *</Text>
            <TwinkleInput
              placeholder="Örn: serene, resilient, break a leg..."
              value={word}
              onChangeText={setWord}
              autoCapitalize="none"
              allowClear
              leftIcon={
                <Ionicons name="sparkles-outline" size={18} color={TWINKLE_THEME.accents.gold} />
              }
            />

            {/* Cambridge Dictionary Reference Lookup */}
            <View style={styles.cambridgeRow}>
              <TouchableOpacity
                onPress={() => openCambridgeDictionary(word, 'english-turkish')}
                style={styles.cambridgeBtn}
                activeOpacity={0.75}
              >
                <Ionicons name="book-outline" size={13} color={TWINKLE_THEME.accents.cyan} />
                <Text style={styles.cambridgeBtnText}>
                  Cambridge (EN–TR) ↗
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => openCambridgeDictionary(word, 'english')}
                style={styles.cambridgeBtn}
                activeOpacity={0.75}
              >
                <Ionicons name="globe-outline" size={13} color={TWINKLE_THEME.accents.lavender} />
                <Text style={[styles.cambridgeBtnText, { color: TWINKLE_THEME.accents.lavender }]}>
                  Cambridge (EN) ↗
                </Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.label}>TÜRKÇE ANLAMI *</Text>
            <TwinkleInput
              placeholder="Örn: sakin, dingin, huzurlu"
              value={meaningTr}
              onChangeText={setMeaningTr}
              allowClear
              leftIcon={
                <Ionicons name="language-outline" size={18} color={TWINKLE_THEME.accents.cyan} />
              }
            />

            <Text style={styles.label}>OKUNUŞ / FONETİK (OPSİYONEL)</Text>
            <TwinkleInput
              placeholder="Örn: /səˈriːn/"
              value={phonetic}
              onChangeText={setPhonetic}
              autoCapitalize="none"
              leftIcon={
                <Ionicons name="volume-medium-outline" size={18} color={TWINKLE_THEME.text.muted} />
              }
            />

            {/* CEFR Level */}
            <Text style={styles.label}>SEVİYE (CEFR)</Text>
            <View style={styles.pillRow}>
              {LEVELS.map((lvl) => {
                const active = level === lvl;
                const info = TWINKLE_THEME.levels[lvl];
                return (
                  <TouchableOpacity
                    key={lvl}
                    onPress={() => setLevel(lvl)}
                    style={[
                      styles.pill,
                      active && {
                        borderColor: info.color,
                        backgroundColor: info.bg,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.pillText,
                        active && { color: info.color, fontWeight: '700' },
                      ]}
                    >
                      {lvl}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Part of Speech */}
            <Text style={styles.label}>KELİME TÜRÜ</Text>
            <View style={styles.pillRow}>
              {POS_OPTIONS.map((p) => {
                const active = partOfSpeech === p.key;
                return (
                  <TouchableOpacity
                    key={p.key}
                    onPress={() => setPartOfSpeech(p.key)}
                    style={[
                      styles.pill,
                      active && {
                        borderColor: TWINKLE_THEME.accents.lavender,
                        backgroundColor: 'rgba(109, 40, 217, 0.14)',
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.pillText,
                        active && { color: TWINKLE_THEME.accents.lavender, fontWeight: '700' },
                      ]}
                    >
                      {p.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Category */}
            <Text style={styles.label}>BAHÇE KATEGORİSİ</Text>
            <View style={styles.pillRow}>
              {TWINKLE_THEME.categories.map((cat) => {
                const active = category === cat.key;
                return (
                  <TouchableOpacity
                    key={cat.key}
                    onPress={() => setCategory(cat.key)}
                    style={[
                      styles.pill,
                      active && {
                        borderColor: cat.color,
                        backgroundColor: 'rgba(15, 23, 42, 0.08)',
                      },
                    ]}
                  >
                    <Ionicons
                      name={cat.icon as any}
                      size={13}
                      color={active ? cat.color : TWINKLE_THEME.text.muted}
                      style={{ marginRight: 5 }}
                    />
                    <Text
                      style={[
                        styles.pillText,
                        active && { color: cat.color, fontWeight: '700' },
                      ]}
                    >
                      {cat.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* 2 Example Sentences Section */}
            <View style={styles.examplesHeader}>
              <Text style={[styles.label, { marginTop: 0, marginBottom: 0 }]}>
                2 ÖRNEK CÜMLE (BOŞSA OTOMATİK EKLENİR)
              </Text>
              <TouchableOpacity
                onPress={handleAutoFillExamples}
                style={styles.autoFillBtn}
                activeOpacity={0.75}
              >
                <Ionicons name="sparkles" size={13} color={TWINKLE_THEME.accents.gold} />
                <Text style={styles.autoFillText}>Otomatik Doldur</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.exampleBox}>
              <Text style={styles.exampleTag}>1. Örnek Cümle</Text>
              <TwinkleInput
                placeholder="İngilizce örnek cümle 1..."
                value={ex1En}
                onChangeText={setEx1En}
                containerStyle={styles.exInput}
              />
              <TwinkleInput
                placeholder="Türkçe çevirisi 1..."
                value={ex1Tr}
                onChangeText={setEx1Tr}
              />
            </View>

            <View style={styles.exampleBox}>
              <Text style={styles.exampleTag}>2. Örnek Cümle</Text>
              <TwinkleInput
                placeholder="İngilizce örnek cümle 2..."
                value={ex2En}
                onChangeText={setEx2En}
                containerStyle={styles.exInput}
              />
              <TwinkleInput
                placeholder="Türkçe çevirisi 2..."
                value={ex2Tr}
                onChangeText={setEx2Tr}
              />
            </View>

            {/* Mark as known toggle */}
            <TouchableOpacity
              onPress={() => setMarkAsKnown(!markAsKnown)}
              style={styles.knownToggle}
              activeOpacity={0.8}
            >
              <Ionicons
                name={markAsKnown ? 'checkmark-circle' : 'ellipse-outline'}
                size={22}
                color={
                  markAsKnown
                    ? TWINKLE_THEME.accents.mint
                    : TWINKLE_THEME.text.muted
                }
              />
              <View style={{ flex: 1 }}>
                <Text style={styles.knownTitle}>
                  Bildiğim / Öğrendiğim Kelime Olarak İşaretle
                </Text>
                <Text style={styles.knownSub}>
                  Quiz oluştururken bildiklerin arasında öncelikli çıksın
                </Text>
              </View>
            </TouchableOpacity>

            <View style={[styles.saveContainer, { paddingBottom: Math.max(insets.bottom, 12) }]}>
              <TwinkleButton
                title="Bahçeye Dik (+20 Çiy)"
                variant="gold"
                size="large"
                onPress={handleSave}
                icon={<Ionicons name="leaf" size={18} color="#fff" />}
              />
            </View>
          </ScrollView>
        </TwinkleCard>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    padding: 20,
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
    maxHeight: '90%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(15, 23, 42, 0.10)',
    marginBottom: 8,
  },
  title: {
    color: TWINKLE_THEME.text.primary,
    fontSize: 20,
    fontWeight: '800',
  },
  subtitle: {
    color: TWINKLE_THEME.text.muted,
    fontSize: 12,
    marginTop: 2,
    maxWidth: 280,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(15, 23, 42, 0.06)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    color: TWINKLE_THEME.text.muted,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.7,
    marginTop: 14,
    marginBottom: 7,
  },
  pillRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(15, 23, 42, 0.14)',
    backgroundColor: 'rgba(15, 23, 42, 0.04)',
  },
  pillText: {
    color: TWINKLE_THEME.text.secondary,
    fontSize: 12,
    fontWeight: '600',
  },
  examplesHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 18,
    marginBottom: 8,
  },
  autoFillBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    backgroundColor: 'rgba(245, 158, 11, 0.14)',
    borderWidth: 1,
    borderColor: 'rgba(180, 83, 9, 0.35)',
  },
  autoFillText: {
    color: TWINKLE_THEME.accents.gold,
    fontSize: 11,
    fontWeight: '700',
  },
  cambridgeRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
  },
  cambridgeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 11,
    backgroundColor: 'rgba(3, 105, 161, 0.10)',
    borderWidth: 1,
    borderColor: 'rgba(3, 105, 161, 0.28)',
  },
  cambridgeBtnText: {
    color: TWINKLE_THEME.accents.cyan,
    fontSize: 11,
    fontWeight: '700',
  },
  exampleBox: {
    backgroundColor: 'rgba(15, 23, 42, 0.04)',
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: 'rgba(15, 23, 42, 0.10)',
    marginBottom: 10,
  },
  exampleTag: {
    color: TWINKLE_THEME.accents.lavender,
    fontSize: 11,
    fontWeight: '700',
    marginBottom: 8,
  },
  exInput: {
    marginBottom: 8,
  },
  knownToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: 'rgba(4, 120, 87, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(4, 120, 87, 0.25)',
    borderRadius: 16,
    padding: 12,
    marginTop: 8,
  },
  knownTitle: {
    color: TWINKLE_THEME.text.primary,
    fontSize: 13,
    fontWeight: '600',
  },
  knownSub: {
    color: TWINKLE_THEME.text.muted,
    fontSize: 11,
    marginTop: 2,
  },
  saveContainer: {
    marginTop: 18,
    marginBottom: Platform.OS === 'ios' ? 24 : 12,
  },
});
