import React from 'react';
import {
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { TWINKLE_THEME } from '../constants/theme';
import { ActiveTab } from '../types/vocab';

interface TwinkleTabBarProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
}

const TABS: {
  key: ActiveTab;
  label: string;
  icon: string;
  activeIcon: string;
  color: string;
}[] = [
  {
    key: 'garden',
    label: 'Bahçe',
    icon: 'leaf-outline',
    activeIcon: 'leaf',
    color: TWINKLE_THEME.accents.mint,
  },
  {
    key: 'flashcards',
    label: 'Kartlar',
    icon: 'albums-outline',
    activeIcon: 'albums',
    color: TWINKLE_THEME.accents.lavender,
  },
  {
    key: 'quiz',
    label: 'Quiz',
    icon: 'sparkles-outline',
    activeIcon: 'sparkles',
    color: TWINKLE_THEME.accents.gold,
  },
  {
    key: 'lexicon',
    label: 'Sözlük',
    icon: 'book-outline',
    activeIcon: 'book',
    color: TWINKLE_THEME.accents.cyan,
  },
];

export const TwinkleTabBar: React.FC<TwinkleTabBarProps> = ({
  activeTab,
  onTabChange,
}) => {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.wrapper, { paddingBottom: insets.bottom }]}>
      {Platform.OS === 'ios' ? (
        <BlurView intensity={40} tint="dark" style={StyleSheet.absoluteFill} />
      ) : null}

      <View style={styles.bar}>
        {TABS.map((tab) => {
          const active = activeTab === tab.key;
          return (
            <TouchableOpacity
              key={tab.key}
              onPress={() => {
                if (tab.key !== activeTab) {
                  Haptics.selectionAsync().catch(() => {});
                  onTabChange(tab.key);
                }
              }}
              style={[
                styles.tab,
                active && {
                  borderTopColor: tab.color,
                  backgroundColor: 'rgba(255, 255, 255, 0.08)',
                },
              ]}
              activeOpacity={0.75}
            >
              <Ionicons
                name={(active ? tab.activeIcon : tab.icon) as any}
                size={17}
                color={active ? tab.color : TWINKLE_THEME.text.muted}
              />
              <Text
                numberOfLines={1}
                style={[
                  styles.label,
                  active && { color: tab.color, fontWeight: '800' },
                ]}
              >
                {tab.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
    backgroundColor: 'rgba(9, 11, 30, 0.92)',
    borderTopWidth: 1,
    borderTopColor: 'rgba(253, 224, 71, 0.22)',
  },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 48,
    paddingHorizontal: 6,
  },
  tab: {
    flex: 1,
    height: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    borderTopWidth: 2,
    borderTopColor: 'transparent',
  },
  label: {
    color: TWINKLE_THEME.text.muted,
    fontSize: 12,
    fontWeight: '600',
  },
});
