import React from 'react';
import {
  Alert,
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
import { TWINKLE_THEME } from '../constants/theme';
import { ActiveTab, CEFRLevel } from '../types/vocab';
import { openCambridgeDictionary } from '../utils/cambridge';

interface SettingsModalProps {
  visible: boolean;
  userLevel: CEFRLevel;
  dailyGoal: number;
  onClose: () => void;
  onSelectLevel: (level: CEFRLevel) => void;
  onSelectDailyGoal: (goal: number) => void;
  onNavigate: (tab: ActiveTab) => void;
  onStartTenQuiz: () => void;
  onOpenAddWord: () => void;
  onResetDefaults: () => Promise<void>;
}

const LEVELS: CEFRLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
const DAILY_GOALS = [5, 10, 15, 20];

export const SettingsModal: React.FC<SettingsModalProps> = ({
  visible,
  userLevel,
  dailyGoal,
  onClose,
  onSelectLevel,
  onSelectDailyGoal,
  onNavigate,
  onStartTenQuiz,
  onOpenAddWord,
  onResetDefaults,
}) => {
  const insets = useSafeAreaInsets();

  const handleReset = () => {
    Alert.alert(
      'Bahçeyi Sıfırla',
      'Tüm eklediğiniz kelimeler ve ilerleme varsayılan başlangıç durumuna döndürülsün mü?',
      [
        { text: 'Vazgeç', style: 'cancel' },
        {
          text: 'Sıfırla',
          style: 'destructive',
          onPress: async () => {
            await onResetDefaults();
            onClose();
          },
        },
      ]
    );
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <TouchableOpacity
          style={StyleSheet.absoluteFill}
          activeOpacity={1}
          onPress={onClose}
        />

        <TwinkleCard
          style={[
            styles.card,
            { marginBottom: Math.max(insets.bottom, 12) },
          ]}
          borderRadius={26}
          borderColor="rgba(253, 224, 71, 0.35)"
          gradientColors={['rgba(22, 20, 56, 0.96)', 'rgba(10, 13, 34, 0.98)']}
        >
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.headerTitleWrap}>
              <Ionicons name="menu" size={20} color={TWINKLE_THEME.accents.gold} />
              <Text style={styles.headerTitle}>Menü & Ayarlar</Text>
            </View>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Ionicons name="close" size={20} color={TWINKLE_THEME.text.muted} />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            {/* Quick Navigation */}
            <Text style={styles.sectionLabel}>HIZLI GEZİNTİ</Text>
            <View style={styles.navGrid}>
              <TouchableOpacity
                onPress={() => {
                  onNavigate('garden');
                  onClose();
                }}
                style={styles.navItem}
              >
                <Ionicons name="leaf-outline" size={18} color={TWINKLE_THEME.accents.mint} />
                <Text style={styles.navText}>Bahçe</Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => {
                  onNavigate('flashcards');
                  onClose();
                }}
                style={styles.navItem}
              >
                <Ionicons name="albums-outline" size={18} color={TWINKLE_THEME.accents.lavender} />
                <Text style={styles.navText}>Kartlar</Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => {
                  onClose();
                  onStartTenQuiz();
                }}
                style={styles.navItem}
              >
                <Ionicons name="sparkles-outline" size={18} color={TWINKLE_THEME.accents.gold} />
                <Text style={styles.navText}>10 Soruluk Quiz</Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => {
                  onNavigate('lexicon');
                  onClose();
                }}
                style={styles.navItem}
              >
                <Ionicons name="book-outline" size={18} color={TWINKLE_THEME.accents.cyan} />
                <Text style={styles.navText}>Sözlük</Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              onPress={() => {
                onClose();
                onOpenAddWord();
              }}
              style={styles.addRowBtn}
            >
              <Ionicons name="add-circle-outline" size={18} color={TWINKLE_THEME.accents.mint} />
              <Text style={styles.addRowText}>Yeni Kelime Ekle (2 Örnek Cümleyle)</Text>
            </TouchableOpacity>

            {/* CEFR Level */}
            <Text style={styles.sectionLabel}>İNGİLİZCE SEVİYEM (CEFR)</Text>
            <View style={styles.pillRow}>
              {LEVELS.map((lvl) => {
                const active = userLevel === lvl;
                const info = TWINKLE_THEME.levels[lvl];
                return (
                  <TouchableOpacity
                    key={lvl}
                    onPress={() => onSelectLevel(lvl)}
                    style={[
                      styles.pill,
                      active && { borderColor: info.color, backgroundColor: info.bg },
                    ]}
                  >
                    <Text
                      style={[
                        styles.pillText,
                        active && { color: info.color, fontWeight: '800' },
                      ]}
                    >
                      {lvl}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Daily Goal */}
            <Text style={styles.sectionLabel}>GÜNLÜK PRATİK HEDEFİ</Text>
            <View style={styles.pillRow}>
              {DAILY_GOALS.map((goal) => {
                const active = dailyGoal === goal;
                return (
                  <TouchableOpacity
                    key={goal}
                    onPress={() => onSelectDailyGoal(goal)}
                    style={[
                      styles.pill,
                      active && {
                        borderColor: TWINKLE_THEME.accents.gold,
                        backgroundColor: 'rgba(253, 224, 71, 0.16)',
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.pillText,
                        active && { color: TWINKLE_THEME.accents.gold, fontWeight: '800' },
                      ]}
                    >
                      {goal} Kelime
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Cambridge Dictionary Reference */}
            <Text style={styles.sectionLabel}>REFERANS SÖZLÜK</Text>
            <TouchableOpacity
              onPress={() => openCambridgeDictionary('', 'english-turkish')}
              style={styles.refBtn}
            >
              <Ionicons name="book-outline" size={17} color={TWINKLE_THEME.accents.cyan} />
              <Text style={styles.refBtnText}>
                Cambridge English–Turkish Dictionary ↗
              </Text>
            </TouchableOpacity>

            {/* Reset option */}
            <TouchableOpacity onPress={handleReset} style={styles.resetBtn}>
              <Ionicons name="refresh-outline" size={16} color={TWINKLE_THEME.accents.rose} />
              <Text style={styles.resetText}>Bahçe Verilerini Sıfırla</Text>
            </TouchableOpacity>
          </ScrollView>
        </TwinkleCard>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(4, 5, 18, 0.78)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 18,
  },
  card: {
    width: '100%',
    maxWidth: 420,
    padding: 20,
    maxHeight: Platform.OS === 'ios' ? '82%' : '86%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
    marginBottom: 8,
  },
  headerTitleWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerTitle: {
    color: TWINKLE_THEME.text.primary,
    fontSize: 18,
    fontWeight: '800',
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionLabel: {
    color: TWINKLE_THEME.text.muted,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.8,
    marginTop: 14,
    marginBottom: 8,
  },
  navGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  navItem: {
    width: '48.5%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
  },
  navText: {
    color: TWINKLE_THEME.text.primary,
    fontSize: 13,
    fontWeight: '600',
  },
  addRowBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 14,
    backgroundColor: 'rgba(52, 211, 153, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(52, 211, 153, 0.35)',
  },
  addRowText: {
    color: TWINKLE_THEME.accents.mint,
    fontSize: 13,
    fontWeight: '700',
  },
  pillRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
  },
  pill: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.14)',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  pillText: {
    color: TWINKLE_THEME.text.secondary,
    fontSize: 12,
    fontWeight: '600',
  },
  refBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 11,
    borderRadius: 14,
    backgroundColor: 'rgba(56, 189, 248, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(56, 189, 248, 0.3)',
  },
  refBtnText: {
    color: TWINKLE_THEME.accents.cyan,
    fontSize: 13,
    fontWeight: '700',
  },
  resetBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 18,
    paddingVertical: 10,
    borderRadius: 14,
    backgroundColor: 'rgba(251, 113, 133, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(251, 113, 133, 0.28)',
  },
  resetText: {
    color: TWINKLE_THEME.accents.rose,
    fontSize: 12,
    fontWeight: '700',
  },
});
