import React from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { GlassCard } from './glass/GlassCard';
import { THEME } from '../constants/theme';

export type ActiveTab = 'tasks' | 'profile';

interface BottomTabBarProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  tasksCount?: number;
}

export const BottomTabBar: React.FC<BottomTabBarProps> = ({
  activeTab,
  onTabChange,
  tasksCount = 0,
}) => {
  const handleTabPress = (tab: ActiveTab) => {
    if (tab !== activeTab) {
      Haptics.selectionAsync().catch(() => {});
      onTabChange(tab);
    }
  };

  return (
    <View style={styles.outerContainer}>
      <GlassCard
        style={styles.bar}
        borderRadius={30}
        gradientColors={['rgba(255, 255, 255, 0.16)', 'rgba(255, 255, 255, 0.05)']}
        borderColor="rgba(255, 255, 255, 0.25)"
      >
        {/* Tasks Tab */}
        <TouchableOpacity
          onPress={() => handleTabPress('tasks')}
          style={[styles.tab, activeTab === 'tasks' && styles.tabActive]}
          activeOpacity={0.75}
        >
          <Ionicons
            name={activeTab === 'tasks' ? 'checkbox' : 'checkbox-outline'}
            size={20}
            color={activeTab === 'tasks' ? THEME.colors.primary : THEME.text.muted}
          />
          <Text
            style={[
              styles.tabLabel,
              activeTab === 'tasks' && styles.tabLabelActive,
            ]}
          >
            Görevler
          </Text>
          {tasksCount > 0 && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{tasksCount}</Text>
            </View>
          )}
        </TouchableOpacity>

        {/* Profile Tab */}
        <TouchableOpacity
          onPress={() => handleTabPress('profile')}
          style={[styles.tab, activeTab === 'profile' && styles.tabActive]}
          activeOpacity={0.75}
        >
          <Ionicons
            name={activeTab === 'profile' ? 'person' : 'person-outline'}
            size={20}
            color={activeTab === 'profile' ? THEME.colors.secondary : THEME.text.muted}
          />
          <Text
            style={[
              styles.tabLabel,
              activeTab === 'profile' && styles.tabLabelActiveSecondary,
            ]}
          >
            Profil
          </Text>
        </TouchableOpacity>
      </GlassCard>
    </View>
  );
};

const styles = StyleSheet.create({
  outerContainer: {
    position: 'absolute',
    bottom: Platform.OS === 'ios' ? 24 : 16,
    left: 20,
    right: 20,
    alignItems: 'center',
  },
  bar: {
    flexDirection: 'row',
    width: '100%',
    maxWidth: 360,
    paddingVertical: 6,
    paddingHorizontal: 8,
    justifyContent: 'space-between',
    backgroundColor: 'rgba(15, 12, 36, 0.65)',
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 22,
    gap: 8,
  },
  tabActive: {
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  tabLabel: {
    color: THEME.text.muted,
    fontSize: 13,
    fontWeight: '600',
  },
  tabLabelActive: {
    color: '#c084fc',
    fontWeight: '700',
  },
  tabLabelActiveSecondary: {
    color: THEME.colors.secondary,
    fontWeight: '700',
  },
  badge: {
    backgroundColor: 'rgba(168, 85, 247, 0.4)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 10,
    borderWidth: 0.5,
    borderColor: 'rgba(168, 85, 247, 0.6)',
  },
  badgeText: {
    color: '#ffffff',
    fontSize: 10,
    fontWeight: '700',
  },
});
