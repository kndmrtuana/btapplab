import React, { useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import {
  SafeAreaProvider,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';

import { TwinkleSky } from './src/components/twinkle/TwinkleSky';
import { GardenHomeView } from './src/components/GardenHomeView';
import { FlashcardView } from './src/components/FlashcardView';
import { QuizView } from './src/components/QuizView';
import { WordBankView } from './src/components/WordBankView';
import { AddWordModal } from './src/components/AddWordModal';
import { SettingsModal } from './src/components/SettingsModal';
import { AuthProvider } from './src/context/AuthContext';
import { useVocab } from './src/hooks/useVocab';
import { TWINKLE_THEME } from './src/constants/theme';
import { ActiveTab } from './src/types/vocab';
import * as Haptics from 'expo-haptics';

function VocabGardenContent() {
  const insets = useSafeAreaInsets();
  const {
    words,
    todayWords,
    userLevel,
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
  } = useVocab();

  const [activeTab, setActiveTab] = useState<ActiveTab>('garden');
  const [addModalVisible, setAddModalVisible] = useState(false);
  const [settingsModalVisible, setSettingsModalVisible] = useState(false);
  const [quizLaunchTrigger, setQuizLaunchTrigger] = useState(0);

  const handleStartTenQuizFromHome = () => {
    setActiveTab('quiz');
    setQuizLaunchTrigger((n) => n + 1);
  };

  const handleToggleFlashcards = () => {
    Haptics.selectionAsync().catch(() => {});
    setActiveTab((prev) => (prev === 'flashcards' ? 'garden' : 'flashcards'));
  };

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      <TwinkleSky />

      <View
        style={[
          styles.safeArea,
          {
            paddingTop: Math.max(insets.top, Platform.OS === 'android' ? 12 : 0),
            paddingBottom: insets.bottom,
          },
        ]}
      >
        {/* Top App Bar */}
        <View style={styles.appBar}>
          {activeTab !== 'garden' ? (
            <TouchableOpacity
              onPress={() => {
                Haptics.selectionAsync().catch(() => {});
                setActiveTab('garden');
              }}
              style={styles.backBtn}
              activeOpacity={0.75}
            >
              <Ionicons
                name="chevron-back"
                size={18}
                color={TWINKLE_THEME.text.primary}
              />
              <Text style={styles.backBtnText}>Bahçe</Text>
            </TouchableOpacity>
          ) : (
            <View>
              <Text style={styles.brandTag}>✨ TWINKLE VOCABULARY</Text>
              <Text style={styles.appTitle}>Vocab Garden</Text>
            </View>
          )}

          {/* Sağ Üst: Kartlar ve Üç Çizgi Ayarlar Butonu */}
          <View style={styles.topActions}>
            <TouchableOpacity
              onPress={handleToggleFlashcards}
              style={[
                styles.topNavBtn,
                activeTab === 'flashcards' && {
                  borderColor: TWINKLE_THEME.accents.lavender,
                  backgroundColor: 'rgba(109, 40, 217, 0.14)',
                },
              ]}
              activeOpacity={0.8}
            >
              <Ionicons
                name={activeTab === 'flashcards' ? 'albums' : 'albums-outline'}
                size={15}
                color={
                  activeTab === 'flashcards'
                    ? TWINKLE_THEME.accents.lavender
                    : TWINKLE_THEME.text.primary
                }
              />
              <Text
                style={[
                  styles.topNavText,
                  activeTab === 'flashcards' && {
                    color: TWINKLE_THEME.accents.lavender,
                  },
                ]}
              >
                Kartlar
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => {
                Haptics.selectionAsync().catch(() => {});
                setSettingsModalVisible(true);
              }}
              style={[
                styles.menuBtn,
                settingsModalVisible && {
                  borderColor: TWINKLE_THEME.accents.gold,
                  backgroundColor: 'rgba(180, 83, 9, 0.14)',
                },
              ]}
              activeOpacity={0.8}
              accessibilityLabel="Ayarlar"
            >
              <Ionicons
                name="menu"
                size={21}
                color={
                  settingsModalVisible
                    ? TWINKLE_THEME.accents.gold
                    : TWINKLE_THEME.text.primary
                }
              />
            </TouchableOpacity>
          </View>
        </View>

        {isLoading ? (
          <View style={styles.loadingWrap}>
            <ActivityIndicator size="large" color={TWINKLE_THEME.accents.gold} />
            <Text style={styles.loadingText}>Yıldızlı bahçen hazırlanıyor...</Text>
          </View>
        ) : (
          <View style={styles.content}>
            {activeTab === 'garden' && (
              <GardenHomeView
                stats={stats}
                userLevel={userLevel}
                todayWords={todayWords}
                totalWords={words.length}
                onSelectLevel={setUserLevel}
                onOpenAddWord={() => setAddModalVisible(true)}
                onStartTenQuiz={handleStartTenQuizFromHome}
                onGoToFlashcards={() => setActiveTab('flashcards')}
                onGoToLexicon={() => setActiveTab('lexicon')}
              />
            )}

            {activeTab === 'flashcards' && (
              <FlashcardView
                words={words}
                userLevel={userLevel}
                onReviewWord={reviewWord}
              />
            )}

            {activeTab === 'quiz' && (
              <QuizView
                words={words}
                userLevel={userLevel}
                knownCount={stats.knownCount}
                autoLaunchTrigger={quizLaunchTrigger}
                onSelectLevel={setUserLevel}
                onQuizComplete={recordQuizCompletion}
              />
            )}

            {activeTab === 'lexicon' && (
              <WordBankView
                words={words}
                userLevel={userLevel}
                onToggleKnown={toggleKnownWord}
                onDeleteWord={deleteWord}
                onOpenAddWord={() => setAddModalVisible(true)}
              />
            )}
          </View>
        )}

        <AddWordModal
          visible={addModalVisible}
          defaultLevel={userLevel}
          onClose={() => setAddModalVisible(false)}
          onAddWord={addWord}
        />

        <SettingsModal
          visible={settingsModalVisible}
          userLevel={userLevel}
          dailyGoal={stats.dailyGoal}
          onClose={() => setSettingsModalVisible(false)}
          onSelectLevel={setUserLevel}
          onSelectDailyGoal={setDailyGoal}
          onNavigate={setActiveTab}
          onStartTenQuiz={handleStartTenQuizFromHome}
          onOpenAddWord={() => setAddModalVisible(true)}
          onResetDefaults={resetToDefaults}
        />
      </View>
    </View>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <VocabGardenContent />
      </AuthProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: TWINKLE_THEME.sky.base,
  },
  safeArea: {
    flex: 1,
  },
  appBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingTop: 8,
    paddingBottom: 10,
  },
  brandTag: {
    color: TWINKLE_THEME.accents.gold,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.1,
  },
  appTitle: {
    color: TWINKLE_THEME.text.primary,
    fontSize: 25,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  topActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.85)',
    borderWidth: 1,
    borderColor: 'rgba(15, 23, 42, 0.15)',
  },
  backBtnText: {
    color: TWINKLE_THEME.text.primary,
    fontSize: 13,
    fontWeight: '700',
  },
  topNavBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.85)',
    borderWidth: 1,
    borderColor: 'rgba(15, 23, 42, 0.15)',
  },
  topNavText: {
    color: TWINKLE_THEME.text.primary,
    fontSize: 12,
    fontWeight: '700',
  },
  menuBtn: {
    width: 38,
    height: 36,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.85)',
    borderWidth: 1,
    borderColor: 'rgba(15, 23, 42, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flex: 1,
  },
  loadingWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  loadingText: {
    color: TWINKLE_THEME.text.secondary,
    fontSize: 14,
  },
});
