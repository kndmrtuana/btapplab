import React from 'react';
import {
  ActivityIndicator,
  StyleProp,
  StyleSheet,
  Text,
  TextStyle,
  TouchableOpacity,
  View,
  ViewStyle,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { TWINKLE_THEME } from '../../constants/theme';

interface TwinkleButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'gold' | 'lavender' | 'mint' | 'glass' | 'danger';
  size?: 'small' | 'medium' | 'large';
  icon?: React.ReactNode;
  loading?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
}

export const TwinkleButton: React.FC<TwinkleButtonProps> = ({
  title,
  onPress,
  variant = 'lavender',
  size = 'medium',
  icon,
  loading = false,
  disabled = false,
  style,
  textStyle,
}) => {
  const handlePress = () => {
    if (disabled || loading) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    onPress();
  };

  const gradientColors: readonly [string, string, ...string[]] = (() => {
    switch (variant) {
      case 'gold':
        return ['#F59E0B', '#D97706'];
      case 'mint':
        return ['#10B981', '#059669'];
      case 'lavender':
        return ['#8B5CF6', '#6366F1'];
      case 'danger':
        return ['rgba(239, 68, 68, 0.45)', 'rgba(185, 28, 28, 0.28)'];
      case 'glass':
      default:
        return ['rgba(255, 255, 255, 0.16)', 'rgba(255, 255, 255, 0.05)'];
    }
  })();

  const borderColor = (() => {
    switch (variant) {
      case 'gold':
        return 'rgba(253, 224, 71, 0.7)';
      case 'mint':
        return 'rgba(52, 211, 153, 0.7)';
      case 'lavender':
        return 'rgba(192, 132, 252, 0.65)';
      case 'danger':
        return 'rgba(251, 113, 133, 0.55)';
      default:
        return TWINKLE_THEME.glass.borderSoft;
    }
  })();

  const sizing = {
    small: { pv: 8, ph: 14, fs: 13, br: 14 },
    medium: { pv: 12, ph: 18, fs: 15, br: 16 },
    large: { pv: 15, ph: 24, fs: 16, br: 20 },
  }[size];

  return (
    <TouchableOpacity
      onPress={handlePress}
      disabled={disabled || loading}
      activeOpacity={0.82}
      style={[
        styles.base,
        {
          borderRadius: sizing.br,
          borderColor,
          opacity: disabled ? 0.5 : 1,
        },
        style,
      ]}
    >
      <LinearGradient
        colors={gradientColors}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[
          styles.gradient,
          {
            paddingVertical: sizing.pv,
            paddingHorizontal: sizing.ph,
            borderRadius: sizing.br,
          },
        ]}
      >
        {loading ? (
          <ActivityIndicator color="#fff" size="small" />
        ) : (
          <View style={styles.row}>
            {icon && <View style={styles.icon}>{icon}</View>}
            <Text style={[styles.text, { fontSize: sizing.fs }, textStyle]}>
              {title}
            </Text>
          </View>
        )}
      </LinearGradient>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  base: {
    borderWidth: 1,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  gradient: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    marginRight: 8,
  },
  text: {
    color: TWINKLE_THEME.text.primary,
    fontWeight: '700',
    letterSpacing: 0.25,
  },
});
