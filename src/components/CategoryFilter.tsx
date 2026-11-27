import React from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { Category, StatusFilter } from '../types/task';
import { THEME } from '../constants/theme';

interface CategoryFilterProps {
  currentCategory: Category;
  onSelectCategory: (category: Category) => void;
  currentStatus: StatusFilter;
  onSelectStatus: (status: StatusFilter) => void;
}

const STATUS_TABS: { key: StatusFilter; label: string }[] = [
  { key: 'all', label: 'Tümü' },
  { key: 'active', label: 'Bekleyen' },
  { key: 'completed', label: 'Tamamlanan' },
];

export const CategoryFilter: React.FC<CategoryFilterProps> = ({
  currentCategory,
  onSelectCategory,
  currentStatus,
  onSelectStatus,
}) => {
  const handleCategoryPress = (cat: Category) => {
    Haptics.selectionAsync().catch(() => {});
    onSelectCategory(cat);
  };

  const handleStatusPress = (status: StatusFilter) => {
    Haptics.selectionAsync().catch(() => {});
    onSelectStatus(status);
  };

  return (
    <View style={styles.container}>
      {/* Status Segmented Control (Frosted Pill Container) */}
      <View style={styles.statusContainer}>
        {STATUS_TABS.map((tab) => {
          const isActive = currentStatus === tab.key;
          return (
            <TouchableOpacity
              key={tab.key}
              onPress={() => handleStatusPress(tab.key)}
              style={[
                styles.statusTab,
                isActive && styles.statusTabActive,
              ]}
              activeOpacity={0.75}
            >
              <Text
                style={[
                  styles.statusTabText,
                  isActive && styles.statusTabTextActive,
                ]}
              >
                {tab.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Horizontal Category Scroll Chips */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.categoryScroll}
      >
        {THEME.categories.map((cat) => {
          const isSelected = currentCategory === cat.key;
          return (
            <TouchableOpacity
              key={cat.key}
              onPress={() => handleCategoryPress(cat.key)}
              style={[
                styles.categoryChip,
                isSelected && {
                  borderColor: cat.color,
                  backgroundColor: 'rgba(255, 255, 255, 0.16)',
                },
              ]}
              activeOpacity={0.7}
            >
              <Ionicons
                name={cat.icon as any}
                size={14}
                color={isSelected ? cat.color : THEME.text.muted}
                style={styles.chipIcon}
              />
              <Text
                style={[
                  styles.chipText,
                  isSelected && { color: THEME.text.primary, fontWeight: '700' },
                ]}
              >
                {cat.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 6,
  },
  statusContainer: {
    flexDirection: 'row',
    marginHorizontal: 16,
    marginBottom: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    borderRadius: 16,
    padding: 4,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  statusTab: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 12,
  },
  statusTabActive: {
    backgroundColor: 'rgba(139, 92, 246, 0.35)',
    borderWidth: 1,
    borderColor: 'rgba(168, 85, 247, 0.6)',
  },
  statusTabText: {
    color: THEME.text.muted,
    fontSize: 13,
    fontWeight: '500',
  },
  statusTabTextActive: {
    color: THEME.text.primary,
    fontWeight: '700',
  },
  categoryScroll: {
    paddingHorizontal: 16,
    gap: 8,
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  chipIcon: {
    marginRight: 6,
  },
  chipText: {
    color: THEME.text.secondary,
    fontSize: 12,
    fontWeight: '500',
  },
});
