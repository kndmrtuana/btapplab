import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  SafeAreaView,
  FlatList,
  TouchableOpacity,
  Platform,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

import { BackgroundAurora } from './src/components/BackgroundAurora';
import { TaskStats } from './src/components/TaskStats';
import { CategoryFilter } from './src/components/CategoryFilter';
import { TaskItem } from './src/components/TaskItem';
import { AddTaskModal } from './src/components/AddTaskModal';
import { AuthModal } from './src/components/AuthModal';
import { ProfileView } from './src/components/ProfileView';
import { GlassInput } from './src/components/glass/GlassInput';
import { GlassCard } from './src/components/glass/GlassCard';
import { AuthProvider, useAuth } from './src/context/AuthContext';
import { useTasks } from './src/hooks/useTasks';
import { THEME } from './src/constants/theme';
import { Task } from './src/types/task';

export type CurrentScreen = 'tasks' | 'profile';

function MainAppContent() {
  const { user, profile } = useAuth();
  const {
    tasks,
    allTasksCount,
    isLoading,
    statusFilter,
    setStatusFilter,
    categoryFilter,
    setCategoryFilter,
    searchQuery,
    setSearchQuery,
    addTask,
    toggleTask,
    deleteTask,
    clearCompleted,
    stats,
  } = useTasks();

  const [currentScreen, setCurrentScreen] = useState<CurrentScreen>('tasks');
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isAuthModalVisible, setIsAuthModalVisible] = useState(false);
  const [showSearch, setShowSearch] = useState(false);

  // Formatted Turkish Date
  const todayFormatted = new Intl.DateTimeFormat('tr-TR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(new Date());

  const displayName = profile?.full_name || user?.user_metadata?.full_name || 'Kullanıcı';
  const userInitials = displayName
    .split(' ')
    .map((w: string) => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2) || 'K';

  const handleClearCompletedPrompt = () => {
    if (stats.completed === 0) {
      Alert.alert('Bilgi', 'Tamamlanmış bir görev bulunmuyor.');
      return;
    }

    Alert.alert(
      'Tamamlananları Temizle',
      `${stats.completed} tamamlanmış görevi silmek istediğinize emin misiniz?`,
      [
        { text: 'Vazgeç', style: 'cancel' },
        {
          text: 'Temizle',
          style: 'destructive',
          onPress: clearCompleted,
        },
      ]
    );
  };

  const renderHeader = () => (
    <View style={styles.headerComponentWrapper}>
      {/* Search Input Bar (Expandable) */}
      {showSearch && (
        <View style={styles.searchBarWrapper}>
          <GlassInput
            placeholder="Görevlerde ara..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            allowClear
            autoFocus
            leftIcon={<Ionicons name="search" size={18} color={THEME.colors.secondary} />}
          />
        </View>
      )}

      {/* Progress & Statistics Glass Card */}
      <TaskStats stats={stats} />

      {/* Category and Status Filters */}
      <CategoryFilter
        currentCategory={categoryFilter}
        onSelectCategory={setCategoryFilter}
        currentStatus={statusFilter}
        onSelectStatus={setStatusFilter}
      />
    </View>
  );

  const renderEmptyState = () => {
    if (isLoading) {
      return (
        <View style={styles.emptyContainer}>
          <ActivityIndicator size="large" color={THEME.colors.primary} />
          <Text style={styles.emptySubtitle}>Görevler yükleniyor...</Text>
        </View>
      );
    }

    return (
      <View style={styles.emptyContainer}>
        <GlassCard style={styles.emptyCard} borderRadius={24}>
          <View style={styles.emptyIconBg}>
            <Ionicons
              name={searchQuery ? 'search-outline' : 'sparkles-outline'}
              size={36}
              color={THEME.colors.primary}
            />
          </View>
          <Text style={styles.emptyTitle}>
            {searchQuery ? 'Sonuç Bulunamadı' : 'Görev Bulunmuyor'}
          </Text>
          <Text style={styles.emptySubtitle}>
            {searchQuery
              ? `"${searchQuery}" ile eşleşen bir görev yok.`
              : 'Harika! Yapılacak tüm işleri bitirdiniz veya yeni bir görev ekleyin.'}
          </Text>
        </GlassCard>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar style="light" />

      {/* Ambient Aurora Gradient and Glow Background */}
      <BackgroundAurora />

      <SafeAreaView style={styles.safeArea}>
        {/* Top App Bar with Prominent Profile Button */}
        <View style={styles.appBar}>
          {currentScreen === 'profile' ? (
            <TouchableOpacity
              onPress={() => setCurrentScreen('tasks')}
              style={styles.backButton}
              activeOpacity={0.7}
            >
              <Ionicons name="chevron-back" size={20} color={THEME.text.primary} />
              <Text style={styles.backButtonText}>Görevler</Text>
            </TouchableOpacity>
          ) : (
            <View>
              <Text style={styles.appDate}>{todayFormatted}</Text>
              <Text style={styles.appTitle}>Görevlerim</Text>
            </View>
          )}

          <View style={styles.appBarActions}>
            {currentScreen === 'tasks' ? (
              <>
                <TouchableOpacity
                  onPress={() => setShowSearch(!showSearch)}
                  style={[styles.iconButton, showSearch && styles.iconButtonActive]}
                  activeOpacity={0.7}
                >
                  <Ionicons
                    name="search"
                    size={18}
                    color={showSearch ? THEME.colors.secondary : THEME.text.primary}
                  />
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={handleClearCompletedPrompt}
                  style={styles.iconButton}
                  activeOpacity={0.7}
                >
                  <Ionicons
                    name="trash-bin-outline"
                    size={18}
                    color={stats.completed > 0 ? THEME.colors.danger : THEME.text.muted}
                  />
                </TouchableOpacity>
              </>
            ) : null}

            {/* ⭐ Ekranın En Üstündeki Cam Profil Butonu */}
            <TouchableOpacity
              onPress={() => {
                if (currentScreen === 'tasks') {
                  setCurrentScreen('profile');
                } else {
                  setCurrentScreen('tasks');
                }
              }}
              style={[
                styles.profileButton,
                currentScreen === 'profile' && styles.profileButtonActive,
              ]}
              activeOpacity={0.8}
            >
              {user ? (
                <View style={styles.avatarInner}>
                  <Text style={styles.avatarLetter}>{userInitials}</Text>
                  <View style={styles.onlineDot} />
                </View>
              ) : (
                <View style={styles.guestInner}>
                  <Ionicons
                    name="person-outline"
                    size={18}
                    color={currentScreen === 'profile' ? '#c084fc' : THEME.text.primary}
                  />
                  <View style={styles.guestDot} />
                </View>
              )}
            </TouchableOpacity>
          </View>
        </View>

        {/* Content Area */}
        {currentScreen === 'tasks' ? (
          <>
            {/* Task List */}
            <FlatList
              data={tasks}
              keyExtractor={(item: Task) => item.id}
              renderItem={({ item }) => (
                <TaskItem
                  task={item}
                  onToggle={toggleTask}
                  onDelete={deleteTask}
                />
              )}
              ListHeaderComponent={renderHeader}
              ListEmptyComponent={renderEmptyState}
              contentContainerStyle={styles.listContent}
              showsVerticalScrollIndicator={false}
            />

            {/* Floating Action Button (Glass FAB) */}
            <TouchableOpacity
              onPress={() => setIsModalVisible(true)}
              style={styles.fab}
              activeOpacity={0.85}
            >
              <LinearGradient
                colors={['#a855f7', '#6366f1', '#06b6d4']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.fabGradient}
              >
                <Ionicons name="add" size={32} color="#ffffff" />
              </LinearGradient>
            </TouchableOpacity>
          </>
        ) : (
          <ProfileView stats={stats} />
        )}

        {/* Add Task Glass Modal */}
        <AddTaskModal
          visible={isModalVisible}
          onClose={() => setIsModalVisible(false)}
          onAddTask={addTask}
        />

        {/* Auth Glass Modal */}
        <AuthModal
          visible={isAuthModalVisible}
          onClose={() => setIsAuthModalVisible(false)}
        />
      </SafeAreaView>
    </View>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <MainAppContent />
    </AuthProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: THEME.background.base,
  },
  safeArea: {
    flex: 1,
    paddingTop: Platform.OS === 'android' ? 38 : 0,
  },
  appBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 10,
  },
  appDate: {
    color: THEME.text.muted,
    fontSize: 12,
    textTransform: 'capitalize',
    fontWeight: '500',
    letterSpacing: 0.4,
  },
  appTitle: {
    color: THEME.text.primary,
    fontSize: 26,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
    gap: 4,
  },
  backButtonText: {
    color: THEME.text.primary,
    fontSize: 15,
    fontWeight: '600',
  },
  appBarActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconButtonActive: {
    backgroundColor: 'rgba(6, 182, 212, 0.2)',
    borderColor: THEME.colors.secondary,
  },
  // Üst Profil Butonu Stili
  profileButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(255, 255, 255, 0.10)',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.25)',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 4,
  },
  profileButtonActive: {
    borderColor: '#c084fc',
    backgroundColor: 'rgba(192, 132, 252, 0.25)',
  },
  avatarInner: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  avatarLetter: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '800',
  },
  onlineDot: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 9,
    height: 9,
    borderRadius: 4.5,
    backgroundColor: THEME.colors.success,
    borderWidth: 1.5,
    borderColor: THEME.background.base,
  },
  guestInner: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  guestDot: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: THEME.colors.warning,
    borderWidth: 1.5,
    borderColor: THEME.background.base,
  },
  headerComponentWrapper: {
    marginBottom: 6,
  },
  searchBarWrapper: {
    marginHorizontal: 16,
    marginTop: 8,
    marginBottom: 4,
  },
  listContent: {
    paddingBottom: 90,
  },
  emptyContainer: {
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyCard: {
    padding: 28,
    alignItems: 'center',
    width: '100%',
  },
  emptyIconBg: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(168, 85, 247, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  emptyTitle: {
    color: THEME.text.primary,
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 6,
  },
  emptySubtitle: {
    color: THEME.text.muted,
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 18,
  },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 20,
    width: 58,
    height: 58,
    borderRadius: 29,
    shadowColor: '#8b5cf6',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.55,
    shadowRadius: 14,
    elevation: 8,
  },
  fabGradient: {
    width: 58,
    height: 58,
    borderRadius: 29,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.4)',
  },
});
