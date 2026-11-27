import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { GlassCard } from './glass/GlassCard';
import { TaskStatsData } from '../types/task';
import { THEME } from '../constants/theme';

interface TaskStatsProps {
  stats: TaskStatsData;
}

export const TaskStats: React.FC<TaskStatsProps> = ({ stats }) => {
  const getMotivation = () => {
    if (stats.total === 0) return { text: 'Görev Ekleyin 🎯', color: THEME.colors.secondary };
    if (stats.percentage === 100) return { text: 'Hepsi Bitti! 🏆', color: THEME.colors.success };
    if (stats.percentage >= 60) return { text: 'Harika Gidiyorsun! 🔥', color: THEME.colors.warning };
    if (stats.percentage > 0) return { text: 'Hızlı Başlangıç! ✨', color: THEME.colors.primary };
    return { text: 'Bugün Odaklan! 💪', color: THEME.text.secondary };
  };

  const motivation = getMotivation();

  return (
    <GlassCard
      gradientColors={THEME.glass.heroCardGradient}
      style={styles.container}
      borderRadius={24}
    >
      <View style={styles.topRow}>
        <View>
          <Text style={styles.title}>Günlük İlerleme</Text>
          <Text style={styles.subtitle}>{stats.completed} / {stats.total} görev tamamlandı</Text>
        </View>

        <View style={[styles.badge, { borderColor: motivation.color }]}>
          <Text style={[styles.badgeText, { color: motivation.color }]}>
            {motivation.text}
          </Text>
        </View>
      </View>

      {/* Progress Track */}
      <View style={styles.progressContainer}>
        <View style={styles.progressBarTrack}>
          <LinearGradient
            colors={['#8b5cf6', '#06b6d4']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={[
              styles.progressBarFill,
              { width: `${Math.max(5, stats.percentage)}%` },
            ]}
          />
        </View>
        <Text style={styles.percentageText}>%{stats.percentage}</Text>
      </View>

      {/* Mini Stats Footer */}
      <View style={styles.statsRow}>
        <View style={styles.statItem}>
          <View style={styles.statIconWrapper}>
            <Ionicons name="list-outline" size={16} color={THEME.text.muted} />
          </View>
          <View>
            <Text style={styles.statValue}>{stats.total}</Text>
            <Text style={styles.statLabel}>Toplam</Text>
          </View>
        </View>

        <View style={styles.statDivider} />

        <View style={styles.statItem}>
          <View style={[styles.statIconWrapper, { backgroundColor: 'rgba(245, 158, 11, 0.15)' }]}>
            <Ionicons name="time-outline" size={16} color={THEME.colors.warning} />
          </View>
          <View>
            <Text style={[styles.statValue, { color: THEME.colors.warning }]}>
              {stats.active}
            </Text>
            <Text style={styles.statLabel}>Bekleyen</Text>
          </View>
        </View>

        <View style={styles.statDivider} />

        <View style={styles.statItem}>
          <View style={[styles.statIconWrapper, { backgroundColor: 'rgba(16, 185, 129, 0.15)' }]}>
            <Ionicons name="checkmark-done-outline" size={16} color={THEME.colors.success} />
          </View>
          <View>
            <Text style={[styles.statValue, { color: THEME.colors.success }]}>
              {stats.completed}
            </Text>
            <Text style={styles.statLabel}>Tamamlanan</Text>
          </View>
        </View>
      </View>
    </GlassCard>
  );
};

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 16,
    marginVertical: 10,
    padding: 18,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 14,
  },
  title: {
    color: THEME.text.primary,
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  subtitle: {
    color: THEME.text.muted,
    fontSize: 13,
    marginTop: 3,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    borderWidth: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '600',
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 18,
  },
  progressBarTrack: {
    flex: 1,
    height: 10,
    borderRadius: 5,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    overflow: 'hidden',
    marginRight: 12,
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 5,
  },
  percentageText: {
    color: THEME.text.primary,
    fontSize: 14,
    fontWeight: '700',
    minWidth: 42,
    textAlign: 'right',
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.08)',
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statIconWrapper: {
    width: 30,
    height: 30,
    borderRadius: 9,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  statValue: {
    color: THEME.text.primary,
    fontSize: 15,
    fontWeight: '700',
  },
  statLabel: {
    color: THEME.text.muted,
    fontSize: 11,
  },
  statDivider: {
    width: 1,
    height: 24,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
});
